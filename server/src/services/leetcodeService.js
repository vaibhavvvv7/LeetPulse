import { env } from '../config/env.js';
import {
  buildMockProfile,
  computeTopicMetrics,
} from '../data/mockData.js';
import { dataStore } from './dataStore.js';

const LEETCODE_GRAPHQL_URL = 'https://leetcode.com/graphql';

const LEETCODE_PROFILE_QUERY = `
  query getUserPulse($username: String!, $limit: Int!) {
    allQuestionsCount {
      difficulty
      count
    }
    matchedUser(username: $username) {
      username
      profile {
        realName
        userAvatar
        ranking
        reputation
        countryName
        aboutMe
      }
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
          submissions
        }
        totalSubmissionNum {
          difficulty
          count
          submissions
        }
      }
      tagProblemCounts {
        advanced {
          tagName
          tagSlug
          problemsSolved
        }
        intermediate {
          tagName
          tagSlug
          problemsSolved
        }
        fundamental {
          tagName
          tagSlug
          problemsSolved
        }
      }
      userCalendar {
        streak
        totalActiveDays
      }
    }
    userContestRanking(username: $username) {
      rating
      globalRanking
      attendedContestsCount
      topPercentage
    }
    recentSubmissionList(username: $username, limit: $limit) {
      id
      title
      titleSlug
      timestamp
      statusDisplay
      lang
    }
  }
`;

async function queryLeetCodeGraphQL(username) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), env.leetcodeTimeoutMs);

  try {
    const response = await fetch(LEETCODE_GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Referer: `https://leetcode.com/${encodeURIComponent(username)}/`,
        Origin: 'https://leetcode.com',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      },
      body: JSON.stringify({
        query: LEETCODE_PROFILE_QUERY,
        variables: { username, limit: 20 },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`LeetCode GraphQL returned HTTP ${response.status}`);
    }

    const payload = await response.json();
    if (payload.errors?.length) {
      throw new Error(payload.errors[0].message || 'LeetCode GraphQL error');
    }

    if (!payload.data?.matchedUser) {
      throw new Error(`LeetCode user "${username}" was not found or profile is private.`);
    }

    return payload.data;
  } finally {
    clearTimeout(timeoutId);
  }
}

function normalizeLiveProfile(username, data) {
  const user = data.matchedUser;
  const allCounts = Array.isArray(data.allQuestionsCount) ? data.allQuestionsCount : [];
  const acCounts = user.submitStatsGlobal?.acSubmissionNum || [];
  const totalCounts = user.submitStatsGlobal?.totalSubmissionNum || [];

  const getCount = (list, diff, field = 'count') =>
    list.find((item) => item.difficulty === diff)?.[field] || 0;

  const easySolved = getCount(acCounts, 'Easy');
  const mediumSolved = getCount(acCounts, 'Medium');
  const hardSolved = getCount(acCounts, 'Hard');
  const totalSolved = getCount(acCounts, 'All') || easySolved + mediumSolved + hardSolved;

  const acSubs = getCount(acCounts, 'All', 'submissions');
  const totalSubs = getCount(totalCounts, 'All', 'submissions');
  const acceptanceRate =
    totalSubs > 0 ? Number(((acSubs / totalSubs) * 100).toFixed(1)) : 0;

  const rawBySlug = {};
  const tagGroups = user.tagProblemCounts || {};
  for (const tier of ['fundamental', 'intermediate', 'advanced']) {
    for (const tag of tagGroups[tier] || []) {
      rawBySlug[tag.tagSlug] = (rawBySlug[tag.tagSlug] || 0) + (tag.problemsSolved || 0);
    }
  }

  const { topicBreakdown, weakTopics } = computeTopicMetrics(rawBySlug);

  const recentSubmissions = (data.recentSubmissionList || []).slice(0, 20).map((sub) => ({
    id: String(sub.id),
    title: sub.title,
    titleSlug: sub.titleSlug,
    url: `https://leetcode.com/problems/${sub.titleSlug}/`,
    timestamp: String(sub.timestamp),
    statusDisplay: sub.statusDisplay,
    lang: sub.lang || 'unknown',
  }));

  const contest = data.userContestRanking;

  return {
    username: username.toLowerCase(),
    source: 'live',
    fallbackReason: null,
    profile: {
      realName: user.profile?.realName || user.username || username,
      avatar: user.profile?.userAvatar || '',
      ranking: user.profile?.ranking ?? null,
      reputation: user.profile?.reputation ?? 0,
      countryName: user.profile?.countryName || '',
      aboutMe: user.profile?.aboutMe || '',
      streak: user.userCalendar?.streak ?? 0,
      totalActiveDays: user.userCalendar?.totalActiveDays ?? 0,
      acceptanceRate,
    },
    difficultyStats: {
      easy: { solved: easySolved, total: getCount(allCounts, 'Easy') || 850 },
      medium: { solved: mediumSolved, total: getCount(allCounts, 'Medium') || 1800 },
      hard: { solved: hardSolved, total: getCount(allCounts, 'Hard') || 800 },
      totalSolved,
      totalAvailable: getCount(allCounts, 'All') || 3450,
    },
    contestRating: {
      rating: contest?.rating ? Math.round(contest.rating) : null,
      globalRanking: contest?.globalRanking ?? null,
      attendedContestsCount: contest?.attendedContestsCount ?? 0,
      topPercentage: contest?.topPercentage ? Number(contest.topPercentage.toFixed(1)) : null,
    },
    topicBreakdown,
    weakTopics,
    recentSubmissions,
    publicApiNote:
      'LeetCode public GraphQL exposes up to ~20 recent submission metadata entries without source code. Paste your solution in the Code Optimizer for AI analysis.',
    fetchedAt: new Date(),
  };
}

export async function getUserDiagnostics(username, { forceRefresh = false, forceMock = false } = {}) {
  const normalized = username.toLowerCase();

  if (!forceRefresh && !forceMock) {
    const cached = await dataStore.getCachedProfile(normalized);
    if (cached && new Date(cached.expiresAt) > new Date()) {
      return { ...cached, cacheHit: true };
    }
  }

  let profileDoc;
  if (forceMock || normalized === 'demo-cp') {
    profileDoc = buildMockProfile(
      normalized,
      forceMock
        ? 'Mock demo mode requested explicitly.'
        : 'Using curated demo profile for "demo-cp".'
    );
  } else {
    try {
      const liveData = await queryLeetCodeGraphQL(username);
      profileDoc = normalizeLiveProfile(username, liveData);
    } catch (err) {
      const reason =
        err.name === 'AbortError'
          ? 'LeetCode request timed out; showing realistic fallback data.'
          : `Live LeetCode fetch unavailable (${err.message}); showing realistic fallback data.`;
      profileDoc = buildMockProfile(normalized, reason);
    }
  }

  const expiresAt = new Date(Date.now() + env.leetcodeCacheTtlMs);
  const saved = await dataStore.saveCachedProfile({
    ...profileDoc,
    expiresAt,
  });

  return { ...saved, cacheHit: false };
}
