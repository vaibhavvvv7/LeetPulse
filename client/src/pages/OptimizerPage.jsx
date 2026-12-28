import Editor from '@monaco-editor/react';
import {
  AlertCircle,
  ArrowRight,
  BookmarkPlus,
  CheckCircle2,
  Code2,
  Gauge,
  Loader2,
  Scale,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import CodeBlock from '../components/CodeBlock';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

const SAMPLE_SNIPPETS = {
  cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        int n = nums.size();
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (nums[i] + nums[j] == target) {
                    return {i, j};
                }
            }
        }
        return {};
    }
};`,
  python: `class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        for i in range(len(nums)):
            for j in range(i + 1, len(nums)):
                if nums[i] + nums[j] == target:
                    return [i, j]
        return []`,
  javascript: `function twoSum(nums, target) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) {
        return [i, j];
      }
    }
  }
  return [];
}`,
  typescript: `function twoSum(nums: number[], target: number): number[] {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) {
        return [i, j];
      }
    }
  }
  return [];
}`,
};

const LANGUAGES = [
  { id: 'cpp', label: 'C++20' },
  { id: 'python', label: 'Python 3' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'typescript', label: 'TypeScript' },
];

export default function OptimizerPage() {
  const { profile, optimizerDraft, setOptimizerDraft, saveToRevisionQueue, showToast } = useApp();

  const [problemTitle, setProblemTitle] = useState('Two Sum');
  const [problemSlug, setProblemSlug] = useState('two-sum');
  const [language, setLanguage] = useState('cpp');
  const [code, setCode] = useState(SAMPLE_SNIPPETS.cpp);
  const [constraints, setConstraints] = useState('2 <= nums.length <= 10^4');
  const [minimalStyle, setMinimalStyle] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!optimizerDraft) return;
    const draftLang = optimizerDraft.language || 'cpp';
    setProblemTitle(optimizerDraft.problemTitle || 'Custom Problem');
    setProblemSlug(optimizerDraft.problemSlug || '');
    setLanguage(draftLang);
    setCode(optimizerDraft.code || SAMPLE_SNIPPETS[draftLang] || '');
    setResult(null);
    setOptimizerDraft(null);
  }, [optimizerDraft, setOptimizerDraft]);

  const handleLanguageChange = (nextLang) => {
    setLanguage(nextLang);
    // Only swap template if current code matches one of the starter samples
    const isStarter = Object.values(SAMPLE_SNIPPETS).some((s) => s.trim() === code.trim());
    if (!code.trim() || isStarter) {
      setCode(SAMPLE_SNIPPETS[nextLang]);
    }
  };

  const handlePickRecent = (title) => {
    if (!title) return;
    const match = (profile?.recentSubmissions || []).find((s) => s.title === title);
    setProblemTitle(title);
    setProblemSlug(match?.titleSlug || '');
  };

  const handleAnalyze = async () => {
    if (!problemTitle.trim() || code.trim().length < 10) {
      showToast('Provide a problem title and at least a short code snippet.', 'error');
      return;
    }

    setAnalyzing(true);
    try {
      const res = await api.analyzeCode({
        problemTitle: problemTitle.trim(),
        problemSlug: problemSlug || undefined,
        language,
        code,
        minimalStyle,
        constraints: constraints.trim() || undefined,
      });
      setResult(res.data);
      showToast(`Optimization complete via ${res.data.modelUsed}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveToQueue = async () => {
    if (!result) return;
    setSaving(true);
    try {
      await saveToRevisionQueue({
        title: result.problemTitle || problemTitle,
        slug:
          problemSlug ||
          problemTitle
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-'),
        difficulty: 'Medium',
        language,
        targetPattern: result.targetPattern,
        userCode: code,
        optimizedCode: result.optimizedCode,
        timeComplexity: result.optimizedComplexity?.time || '',
        spaceComplexity: result.optimizedComplexity?.space || '',
        notes: (result.bottlenecks || []).slice(0, 2).join(' '),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-pulse-bright">
            <Code2 className="h-3.5 w-3.5" />
            Code Optimizer &amp; Complexity Analyzer
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Diagnose bottlenecks &amp; ship optimal code.
          </h1>
          <p className="text-sm text-slate-400">
            Paste any solution (C++ default, Python, JS, or TS) for Gemini Big-O analysis, edge cases, and minimal interview-ready code.
          </p>
        </div>

        <button onClick={handleAnalyze} disabled={analyzing} className="btn-primary shrink-0">
          {analyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing with Gemini...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Analyze &amp; Optimize
            </>
          )}
        </button>
      </div>

      {/* Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Editor Pane */}
        <section className="card p-4 xl:col-span-6 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                Problem Title
              </label>
              <input
                value={problemTitle}
                onChange={(e) => {
                  setProblemTitle(e.target.value);
                  setProblemSlug('');
                }}
                placeholder="e.g. Course Schedule II"
                className="input-field !py-1.5"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                Or Pick Recent Submission
              </label>
              <select
                value=""
                onChange={(e) => handlePickRecent(e.target.value)}
                className="input-field !py-1.5 text-slate-300"
              >
                <option value="">Select from profile...</option>
                {(profile?.recentSubmissions || []).map((s) => (
                  <option key={s.id} value={s.title}>
                    {s.title} ({s.statusDisplay})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex rounded-lg border border-borderline bg-canvas p-0.5 text-xs">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => handleLanguageChange(lang.id)}
                  className={`rounded-md px-2.5 py-1 font-mono font-medium transition ${
                    language === lang.id
                      ? 'bg-pulse/20 text-pulse-bright'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer text-xs text-slate-300 select-none">
              <input
                type="checkbox"
                checked={minimalStyle}
                onChange={(e) => setMinimalStyle(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-borderline bg-canvas accent-emerald-500"
              />
              No comments / minimal style
            </label>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">
              Constraints (optional)
            </label>
            <input
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
              placeholder="e.g. 1 <= n <= 10^5, -10^9 <= nums[i] <= 10^9"
              className="input-field !py-1.5 !text-xs font-mono"
            />
          </div>

          <div className="overflow-hidden rounded-xl border border-borderline bg-[#0b1018]">
            <div className="flex items-center justify-between border-b border-borderline bg-elevated/70 px-3 py-1.5 text-[11px] font-mono text-slate-400">
              <span>Your Solution ({language.toUpperCase()})</span>
              <span>{code.split('\n').length} lines</span>
            </div>
            <Editor
              height="420px"
              language={language === 'cpp' ? 'cpp' : language}
              theme="vs-dark"
              value={code}
              onChange={(val) => setCode(val ?? '')}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                fontFamily: 'JetBrains Mono, monospace',
                lineNumbersMinChars: 3,
                scrollBeyondLastLine: false,
                padding: { top: 12, bottom: 12 },
                automaticLayout: true,
              }}
            />
          </div>
        </section>

        {/* Right Analysis Output Pane */}
        <section className="xl:col-span-6 space-y-4">
          {!result && !analyzing ? (
            <div className="card p-10 text-center space-y-3 border-dashed">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-pulse/10 border border-pulse/25 text-pulse-bright">
                <Zap className="h-6 w-6" />
              </div>
              <h2 className="text-base font-semibold text-white">Ready to analyze</h2>
              <p className="text-sm text-slate-400 max-w-sm mx-auto">
                Click <span className="text-slate-200 font-medium">Analyze &amp; Optimize</span> to get Big-O comparisons, bottleneck diagnostics, optimal code, dry-run edge cases, and trade-offs.
              </p>
            </div>
          ) : null}

          {analyzing ? (
            <div className="card p-10 text-center space-y-3">
              <Loader2 className="h-8 w-8 animate-spin text-pulse-bright mx-auto" />
              <p className="text-sm font-medium text-white">
                Running complexity analysis and generating optimized solution...
              </p>
              <p className="text-xs font-mono text-slate-500">
                Strict JSON Schema via Gemini SDK
              </p>
            </div>
          ) : null}

          {result && !analyzing ? (
            <>
              {/* Header & Save */}
              <div className="card p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-mono text-pulse-bright">{result.targetPattern}</p>
                  <p className="text-[11px] font-mono text-slate-500 mt-0.5">
                    Model: {result.modelUsed} ({result.aiSource})
                  </p>
                </div>
                <button
                  onClick={handleSaveToQueue}
                  disabled={saving}
                  className="btn-secondary !py-1.5 !text-xs border-amber-500/35 text-amber-200 hover:border-amber-400"
                >
                  <BookmarkPlus className="h-3.5 w-3.5 text-amber-300" />
                  {saving ? 'Saving...' : 'Save to Revision Queue'}
                </button>
              </div>

              {/* Complexity Comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="card p-4 border-rose-500/20">
                  <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-rose-300">
                    <Gauge className="h-3.5 w-3.5" />
                    Before
                  </div>
                  <div className="mt-2 flex items-center gap-3 font-mono text-sm">
                    <span className="rounded bg-elevated px-2 py-0.5 text-white">
                      Time {result.originalComplexity.time}
                    </span>
                    <span className="rounded bg-elevated px-2 py-0.5 text-slate-300">
                      Space {result.originalComplexity.space}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                    {result.originalComplexity.explanation}
                  </p>
                </div>

                <div className="card p-4 border-emerald-500/30 bg-emerald-950/15">
                  <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-emerald-300">
                    <ArrowRight className="h-3.5 w-3.5" />
                    After (Optimal)
                  </div>
                  <div className="mt-2 flex items-center gap-3 font-mono text-sm">
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-emerald-200">
                      Time {result.optimizedComplexity.time}
                    </span>
                    <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                      Space {result.optimizedComplexity.space}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                    {result.optimizedComplexity.explanation}
                  </p>
                </div>
              </div>

              {/* Optimized Code */}
              <CodeBlock
                code={result.optimizedCode}
                language={result.language || language}
                title="Optimized Solution"
                badge={minimalStyle ? 'Minimal / No Comments' : 'Annotated'}
              />

              {/* Bottlenecks */}
              <div className="card p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-400" />
                  Bottleneck Diagnosis
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-300">
                  {(result.bottlenecks || []).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Dry-Run Edge Cases */}
              <div className="card p-4 space-y-3">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-pulse-bright" />
                  Dry-Run Edge Cases
                </h3>
                <div className="space-y-2.5">
                  {(result.dryRunCases || []).map((c, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-borderline bg-canvas/70 p-3 space-y-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                        <span className="text-sky-300">{c.input}</span>
                        <span className="text-emerald-300">→ {c.expected}</span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{c.walkthrough}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Trade-offs */}
              <div className="card p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Scale className="h-4 w-4 text-sky-400" />
                  Trade-offs &amp; Follow-ups
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-300">
                  {(result.tradeoffs || []).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-sky-400 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : null}
        </section>
      </div>
    </div>
  );
}
