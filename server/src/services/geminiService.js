import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { env, hasRealGeminiKey } from '../config/env.js';
import {
  buildMockFlashRecap,
  buildMockOptimization,
  buildSeedRecommendations,
} from '../data/mockData.js';
import { slugifyTitle } from '../utils/validators.js';

let cachedClient = null;

function getClient() {
  if (!hasRealGeminiKey()) return null;
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return cachedClient;
}

const recommendationsOutputZod = z.object({
  recommendations: z
    .array(
      z.object({
        title: z.string(),
        slug: z.string(),
        url: z.string(),
        difficulty: z.enum(['Easy', 'Medium', 'Hard']),
        targetPattern: z.string(),
        topics: z.array(z.string()),
        whyItMatters: z.string(),
        estimatedMinutes: z.number(),
      })
    )
    .min(1),
});

const RECOMMENDATIONS_JSON_SCHEMA = {
  type: 'object',
  properties: {
    recommendations: {
      type: 'array',
      description: '5 to 8 tailored LeetCode practice questions targeting the user topic gaps.',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Exact LeetCode problem title.' },
          slug: { type: 'string', description: 'URL slug, e.g. course-schedule-ii.' },
          url: { type: 'string', description: 'Full URL https://leetcode.com/problems/<slug>/' },
          difficulty: { type: 'string', enum: ['Easy', 'Medium', 'Hard'] },
          targetPattern: { type: 'string', description: 'Core algorithmic pattern being trained.' },
          topics: { type: 'array', items: { type: 'string' }, description: '1-3 DSA topic tags.' },
          whyItMatters: { type: 'string', description: 'Concise rationale tied to the user profile gaps.' },
          estimatedMinutes: { type: 'integer', description: 'Estimated solve time between 15 and 60.' },
        },
        required: [
          'title',
          'slug',
          'url',
          'difficulty',
          'targetPattern',
          'topics',
          'whyItMatters',
          'estimatedMinutes',
        ],
        additionalProperties: false,
      },
    },
  },
  required: ['recommendations'],
  additionalProperties: false,
};

const optimizationOutputZod = z.object({
  problemTitle: z.string(),
  targetPattern: z.string(),
  originalComplexity: z.object({
    time: z.string(),
    space: z.string(),
    explanation: z.string(),
  }),
  optimizedComplexity: z.object({
    time: z.string(),
    space: z.string(),
    explanation: z.string(),
  }),
  bottlenecks: z.array(z.string()),
  optimizedCode: z.string(),
  dryRunCases: z.array(
    z.object({
      input: z.string(),
      expected: z.string(),
      walkthrough: z.string(),
    })
  ),
  tradeoffs: z.array(z.string()),
});

const OPTIMIZATION_JSON_SCHEMA = {
  type: 'object',
  properties: {
    problemTitle: { type: 'string' },
    targetPattern: { type: 'string' },
    originalComplexity: {
      type: 'object',
      properties: {
        time: { type: 'string' },
        space: { type: 'string' },
        explanation: { type: 'string' },
      },
      required: ['time', 'space', 'explanation'],
      additionalProperties: false,
    },
    optimizedComplexity: {
      type: 'object',
      properties: {
        time: { type: 'string' },
        space: { type: 'string' },
        explanation: { type: 'string' },
      },
      required: ['time', 'space', 'explanation'],
      additionalProperties: false,
    },
    bottlenecks: {
      type: 'array',
      items: { type: 'string' },
      description: 'Specific performance, memory, or correctness bottlenecks in the user code.',
    },
    optimizedCode: {
      type: 'string',
      description: 'Clean, complete, idiomatic optimized solution in the requested language.',
    },
    dryRunCases: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          input: { type: 'string' },
          expected: { type: 'string' },
          walkthrough: { type: 'string' },
        },
        required: ['input', 'expected', 'walkthrough'],
        additionalProperties: false,
      },
    },
    tradeoffs: {
      type: 'array',
      items: { type: 'string' },
      description: 'Key time/space/implementation trade-offs and interview follow-ups.',
    },
  },
  required: [
    'problemTitle',
    'targetPattern',
    'originalComplexity',
    'optimizedComplexity',
    'bottlenecks',
    'optimizedCode',
    'dryRunCases',
    'tradeoffs',
  ],
  additionalProperties: false,
};

const flashRecapOutputZod = z.object({
  bullets: z.array(z.string()).length(3),
  trickEdgeCase: z.string(),
  recallQuestion: z.string(),
  recallHint: z.string(),
});

const FLASH_RECAP_JSON_SCHEMA = {
  type: 'object',
  properties: {
    bullets: {
      type: 'array',
      items: { type: 'string' },
      minItems: 3,
      maxItems: 3,
      description: 'Exactly 3 concise intuition bullets without pasting code blocks.',
    },
    trickEdgeCase: {
      type: 'string',
      description: 'The single trickiest edge case or bug trap candidates hit on this problem.',
    },
    recallQuestion: {
      type: 'string',
      description: 'A sharp active-recall question that checks understanding without spoiling the full solution.',
    },
    recallHint: {
      type: 'string',
      description: 'A subtle nudge toward the answer.',
    },
  },
  required: ['bullets', 'trickEdgeCase', 'recallQuestion', 'recallHint'],
  additionalProperties: false,
};

/**
 * Invokes Gemini with primary model (gemini-helium) and automatically falls back
 * to the configured fast/low-cost fallback model (gemini-3.5-flash-lite).
 */
async function generateStructuredJson({ prompt, systemInstruction, jsonSchema, zodSchema }) {
  const ai = getClient();
  if (!ai) {
    return null;
  }

  const candidateModels = [env.geminiModel, env.geminiFallbackModel].filter(
    (m, idx, arr) => Boolean(m) && arr.indexOf(m) === idx
  );

  let lastError = null;
  for (const model of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseJsonSchema: jsonSchema,
          temperature: 0.3,
        },
      });

      const rawText = response.text;
      if (!rawText) {
        throw new Error(`Model ${model} returned an empty response.`);
      }

      const parsed = JSON.parse(rawText);
      const validated = zodSchema.parse(parsed);
      return {
        data: validated,
        modelUsed: model,
        aiSource: 'gemini',
      };
    } catch (err) {
      lastError = err;
      console.warn(`[gemini] Model "${model}" failed: ${err.message}`);
    }
  }

  throw lastError || new Error('All configured Gemini models failed.');
}

export async function generatePracticeRecommendations({
  profileData,
  count = 6,
  focusTopic = '',
  difficulty = 'All',
}) {
  const weakList = (profileData.weakTopics || [])
    .map((t) => `${t.topic} (${t.solved}/${t.benchmark} solved, mastery ${t.masteryScore}%)`)
    .join('; ');

  const recentList = (profileData.recentSubmissions || [])
    .slice(0, 12)
    .map((s) => `${s.title} [${s.statusDisplay}, ${s.lang}]`)
    .join('; ');

  const prompt = [
    `Analyze this LeetCode user and recommend exactly ${count} real, well-known LeetCode problems tailored to their weak DSA areas and recent struggles.`,
    `User: ${profileData.username} | Total Solved: ${profileData.difficultyStats?.totalSolved || 0} (E:${profileData.difficultyStats?.easy?.solved || 0} M:${profileData.difficultyStats?.medium?.solved || 0} H:${profileData.difficultyStats?.hard?.solved || 0}) | Contest Rating: ${profileData.contestRating?.rating || 'N/A'}`,
    `Weak/Under-practiced Topics: ${weakList || 'General interview prep'}`,
    `Recent Submissions: ${recentList || 'None available'}`,
    focusTopic ? `Prioritize topic focus: ${focusTopic}` : 'Balance across their top 3-4 weakest topics.',
    difficulty !== 'All'
      ? `Only recommend ${difficulty} difficulty problems.`
      : 'Mix difficulties appropriately for their solved count (mostly Medium with 1-2 targeted Easy or Hard).',
    'Avoid duplicates and keep whyItMatters crisp (1-2 sentences tying directly to the data above).',
  ].join('\n');

  const result = await generateStructuredJson({
    prompt,
    systemInstruction:
      'You are an expert competitive programming and technical interview coach. Return only accurate, real LeetCode problems with valid URL slugs.',
    jsonSchema: RECOMMENDATIONS_JSON_SCHEMA,
    zodSchema: recommendationsOutputZod,
  });

  if (!result) {
    const fallbackItems = buildSeedRecommendations(profileData.username)
      .filter((item) => difficulty === 'All' || item.difficulty === difficulty)
      .filter(
        (item) =>
          !focusTopic ||
          item.topics.some((t) => t.toLowerCase().includes(focusTopic.toLowerCase()))
      )
      .slice(0, count);

    return {
      recommendations: fallbackItems.length
        ? fallbackItems
        : buildSeedRecommendations(profileData.username).slice(0, count),
      aiSource: 'mock',
      modelUsed: 'demo-fallback',
    };
  }

  return {
    recommendations: result.data.recommendations.map((item) => {
      const cleanSlug = item.slug || slugifyTitle(item.title);
      return {
        ...item,
        slug: cleanSlug,
        url: item.url?.startsWith('http')
          ? item.url
          : `https://leetcode.com/problems/${cleanSlug}/`,
        estimatedMinutes: Math.min(90, Math.max(15, Math.round(item.estimatedMinutes))),
      };
    }),
    aiSource: result.aiSource,
    modelUsed: result.modelUsed,
  };
}

export async function analyzeAndOptimizeCode({
  problemTitle,
  language = 'cpp',
  code,
  minimalStyle = false,
  constraints = '',
}) {
  const languageLabels = {
    cpp: 'C++20',
    python: 'Python 3',
    javascript: 'JavaScript (ES2023)',
    typescript: 'TypeScript',
  };

  const styleDirective = minimalStyle
    ? 'STYLE REQUIREMENT: Write clean, minimal, interview-ready code with NO inline comments or docstrings.'
    : 'STYLE REQUIREMENT: Write clean, idiomatic code with concise comments explaining only the key invariants.';

  const prompt = [
    `Problem: ${problemTitle}`,
    `Language: ${languageLabels[language] || language}`,
    constraints ? `Constraints: ${constraints}` : '',
    styleDirective,
    'User submitted code:',
    '```' + language,
    code,
    '```',
    'Diagnose complexity, exact bottlenecks/bugs, provide the optimal solution, 3 concrete dry-run edge cases, and key trade-offs.',
  ]
    .filter(Boolean)
    .join('\n');

  const result = await generateStructuredJson({
    prompt,
    systemInstruction:
      'You are a staff algorithms engineer reviewing a LeetCode submission. Give exact Big-O analysis, concrete edge cases, and clean optimal code in the requested language.',
    jsonSchema: OPTIMIZATION_JSON_SCHEMA,
    zodSchema: optimizationOutputZod,
  });

  if (!result) {
    return buildMockOptimization({ problemTitle, language, code, minimalStyle });
  }

  return {
    ...result.data,
    language,
    aiSource: result.aiSource,
    modelUsed: result.modelUsed,
  };
}

export async function generateFlashRevisionRecap(revisionItem) {
  const prompt = [
    `Create a Flash Revision card for active recall on this problem WITHOUT spoiling the full code:`,
    `Title: ${revisionItem.title} (${revisionItem.difficulty})`,
    `Pattern: ${revisionItem.targetPattern}`,
    `Complexity: Time ${revisionItem.timeComplexity || 'N/A'}, Space ${revisionItem.spaceComplexity || 'N/A'}`,
    revisionItem.notes ? `User notes: ${revisionItem.notes}` : '',
    revisionItem.optimizedCode
      ? `Reference solution (do NOT quote verbatim in bullets or question):\n${revisionItem.optimizedCode.slice(0, 1800)}`
      : '',
    'Return exactly 3 sharp intuition bullets, 1 trick/edge-case warning, 1 active-recall question, and 1 brief hint.',
  ]
    .filter(Boolean)
    .join('\n');

  const result = await generateStructuredJson({
    prompt,
    systemInstruction:
      'You are a spaced-repetition DSA tutor. Foster active recall: never reveal full code or give away the entire implementation inside the bullets or question.',
    jsonSchema: FLASH_RECAP_JSON_SCHEMA,
    zodSchema: flashRecapOutputZod,
  });

  if (!result) {
    return buildMockFlashRecap(revisionItem);
  }

  return {
    ...result.data,
    generatedAt: new Date(),
    modelUsed: result.modelUsed,
    aiSource: result.aiSource,
  };
}

export function getAiStatus() {
  return {
    configured: hasRealGeminiKey(),
    primaryModel: env.geminiModel,
    fallbackModel: env.geminiFallbackModel,
    mode: hasRealGeminiKey() ? 'live' : 'mock-fallback',
  };
}
