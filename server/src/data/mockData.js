const TOPIC_BENCHMARKS = [
  { topic: 'Arrays & Hashing', slug: 'array', tier: 'fundamental', benchmark: 60 },
  { topic: 'Two Pointers', slug: 'two-pointers', tier: 'fundamental', benchmark: 25 },
  { topic: 'Sliding Window', slug: 'sliding-window', tier: 'intermediate', benchmark: 18 },
  { topic: 'Stack', slug: 'stack', tier: 'fundamental', benchmark: 22 },
  { topic: 'Binary Search', slug: 'binary-search', tier: 'intermediate', benchmark: 25 },
  { topic: 'Linked List', slug: 'linked-list', tier: 'fundamental', benchmark: 20 },
  { topic: 'Trees', slug: 'tree', tier: 'intermediate', benchmark: 35 },
  { topic: 'Heap / Priority Queue', slug: 'heap-priority-queue', tier: 'intermediate', benchmark: 16 },
  { topic: 'Backtracking', slug: 'backtracking', tier: 'intermediate', benchmark: 18 },
  { topic: 'Graphs', slug: 'graph', tier: 'advanced', benchmark: 24 },
  { topic: 'Dynamic Programming', slug: 'dynamic-programming', tier: 'advanced', benchmark: 38 },
  { topic: 'Greedy', slug: 'greedy', tier: 'intermediate', benchmark: 26 },
  { topic: 'Intervals', slug: 'intervals', tier: 'intermediate', benchmark: 12 },
  { topic: 'Bit Manipulation', slug: 'bit-manipulation', tier: 'fundamental', benchmark: 16 },
  { topic: 'Trie', slug: 'trie', tier: 'advanced', benchmark: 10 },
  { topic: 'Union Find', slug: 'union-find', tier: 'advanced', benchmark: 12 },
];

export { TOPIC_BENCHMARKS };

export function computeTopicMetrics(rawCountsBySlug) {
  const breakdown = TOPIC_BENCHMARKS.map((entry) => {
    const solved = Number(rawCountsBySlug[entry.slug] || 0);
    const ratio = solved / entry.benchmark;
    const masteryScore = Math.min(100, Math.round(ratio * 100));
    let status = 'developing';
    if (masteryScore < 45) status = 'weak';
    else if (masteryScore >= 78) status = 'strong';

    return {
      topic: entry.topic,
      slug: entry.slug,
      tier: entry.tier,
      solved,
      benchmark: entry.benchmark,
      masteryScore,
      status,
    };
  });

  // Sort weakest first to surface actionable gaps
  const weakTopics = [...breakdown]
    .sort((a, b) => a.masteryScore - b.masteryScore || a.solved - b.solved)
    .slice(0, 6);

  return { topicBreakdown: breakdown, weakTopics };
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return Math.abs(h >>> 0);
}

export function buildMockProfile(username, fallbackReason = null) {
  const normalized = username.toLowerCase();
  const isVaibhav = normalized === 'vaibhavvvv7';
  const seed = hashSeed(normalized);
  const scale = isVaibhav ? 1 : 0.65 + (seed % 60) / 100;

  const easySolved = isVaibhav ? 148 : Math.round(115 * scale);
  const mediumSolved = isVaibhav ? 196 : Math.round(145 * scale);
  const hardSolved = isVaibhav ? 38 : Math.round(28 * scale);
  const totalSolved = easySolved + mediumSolved + hardSolved;

  const countsBySlug = isVaibhav
    ? {
        array: 92,
        'two-pointers': 24,
        'sliding-window': 12,
        stack: 21,
        'binary-search': 22,
        'linked-list': 19,
        tree: 29,
        'heap-priority-queue': 6,
        backtracking: 7,
        graph: 8,
        'dynamic-programming': 13,
        greedy: 23,
        intervals: 5,
        'bit-manipulation': 14,
        trie: 2,
        'union-find': 3,
      }
    : {
        array: Math.round(70 * scale),
        'two-pointers': Math.round(19 * scale),
        'sliding-window': Math.round(8 * scale),
        stack: Math.round(15 * scale),
        'binary-search': Math.round(18 * scale),
        'linked-list': Math.round(14 * scale),
        tree: Math.round(20 * scale),
        'heap-priority-queue': Math.round(5 * scale),
        backtracking: Math.round(5 * scale),
        graph: Math.round(6 * scale),
        'dynamic-programming': Math.round(9 * scale),
        greedy: Math.round(16 * scale),
        intervals: Math.round(4 * scale),
        'bit-manipulation': Math.round(11 * scale),
        trie: Math.round(2 * scale),
        'union-find': Math.round(2 * scale),
      };

  const { topicBreakdown, weakTopics } = computeTopicMetrics(countsBySlug);

  const nowSec = Math.floor(Date.now() / 1000);
  const submissionSeeds = [
    { id: '14901', title: 'Course Schedule II', slug: 'course-schedule-ii', status: 'Accepted', lang: 'cpp', hoursAgo: 4 },
    { id: '14898', title: 'Course Schedule II', slug: 'course-schedule-ii', status: 'Time Limit Exceeded', lang: 'cpp', hoursAgo: 5 },
    { id: '14887', title: 'Subarray Sum Equals K', slug: 'subarray-sum-equals-k', status: 'Accepted', lang: 'cpp', hoursAgo: 18 },
    { id: '14872', title: 'Coin Change', slug: 'coin-change', status: 'Wrong Answer', lang: 'cpp', hoursAgo: 26 },
    { id: '14866', title: 'Longest Substring Without Repeating Characters', slug: 'longest-substring-without-repeating-characters', status: 'Accepted', lang: 'cpp', hoursAgo: 31 },
    { id: '14850', title: 'Koko Eating Bananas', slug: 'koko-eating-bananas', status: 'Accepted', lang: 'cpp', hoursAgo: 46 },
    { id: '14842', title: 'Merge Intervals', slug: 'merge-intervals', status: 'Accepted', lang: 'cpp', hoursAgo: 54 },
    { id: '14830', title: 'Top K Frequent Elements', slug: 'top-k-frequent-elements', status: 'Accepted', lang: 'cpp', hoursAgo: 69 },
    { id: '14818', title: 'Number of Islands', slug: 'number-of-islands', status: 'Accepted', lang: 'cpp', hoursAgo: 80 },
    { id: '14802', title: 'House Robber II', slug: 'house-robber-ii', status: 'Runtime Error', lang: 'python3', hoursAgo: 98 },
    { id: '14794', title: 'Valid Parentheses', slug: 'valid-parentheses', status: 'Accepted', lang: 'cpp', hoursAgo: 112 },
    { id: '14780', title: 'Binary Tree Level Order Traversal', slug: 'binary-tree-level-order-traversal', status: 'Accepted', lang: 'cpp', hoursAgo: 129 },
    { id: '14764', title: 'Rotting Oranges', slug: 'rotting-oranges', status: 'Wrong Answer', lang: 'cpp', hoursAgo: 144 },
    { id: '14748', title: 'Search in Rotated Sorted Array', slug: 'search-in-rotated-sorted-array', status: 'Accepted', lang: 'cpp', hoursAgo: 162 },
    { id: '14732', title: 'Lowest Common Ancestor of a Binary Tree', slug: 'lowest-common-ancestor-of-a-binary-tree', status: 'Accepted', lang: 'cpp', hoursAgo: 185 },
    { id: '14710', title: 'Longest Increasing Subsequence', slug: 'longest-increasing-subsequence', status: 'Time Limit Exceeded', lang: 'cpp', hoursAgo: 210 },
    { id: '14699', title: 'Implement Trie (Prefix Tree)', slug: 'implement-trie-prefix-tree', status: 'Accepted', lang: 'cpp', hoursAgo: 238 },
    { id: '14681', title: 'Task Scheduler', slug: 'task-scheduler', status: 'Accepted', lang: 'cpp', hoursAgo: 266 },
  ];

  const recentSubmissions = submissionSeeds.map((item) => ({
    id: `${seed}-${item.id}`,
    title: item.title,
    titleSlug: item.slug,
    url: `https://leetcode.com/problems/${item.slug}/`,
    timestamp: String(nowSec - item.hoursAgo * 3600),
    statusDisplay: item.status,
    lang: item.lang,
  }));

  return {
    username: normalized,
    source: 'mock',
    fallbackReason,
    profile: {
      realName: isVaibhav ? 'Vaibhav' : username,
      avatar: '',
      ranking: isVaibhav ? 184220 : Math.round(250000 + (seed % 180000)),
      reputation: isVaibhav ? 42 : seed % 30,
      countryName: isVaibhav ? 'India' : 'Global',
      aboutMe: 'Preparing for SDE & competitive programming interviews.',
      streak: isVaibhav ? 24 : 5 + (seed % 21),
      totalActiveDays: isVaibhav ? 142 : Math.round(90 * scale),
      acceptanceRate: isVaibhav ? 61.4 : Number((54 + (seed % 16)).toFixed(1)),
    },
    difficultyStats: {
      easy: { solved: easySolved, total: 850 },
      medium: { solved: mediumSolved, total: 1800 },
      hard: { solved: hardSolved, total: 800 },
      totalSolved,
      totalAvailable: 3450,
    },
    contestRating: {
      rating: isVaibhav ? 1742 : Math.round(1480 + (seed % 380)),
      globalRanking: isVaibhav ? 38410 : Math.round(60000 + (seed % 70000)),
      attendedContestsCount: isVaibhav ? 19 : 6 + (seed % 16),
      topPercentage: isVaibhav ? 11.8 : Number((12 + (seed % 24)).toFixed(1)),
    },
    topicBreakdown,
    weakTopics,
    recentSubmissions,
    publicApiNote:
      'LeetCode public GraphQL exposes up to ~20 recent submission metadata entries without source code. Paste your solution in the Code Optimizer for AI analysis.',
    fetchedAt: new Date(),
  };
}

export function buildSeedRecommendations(username = 'vaibhavvvv7') {
  const normalized = username.toLowerCase();
  const batchId = `seed-${Date.now()}`;
  return [
    {
      username: normalized,
      batchId,
      title: 'Accounts Merge',
      slug: 'accounts-merge',
      url: 'https://leetcode.com/problems/accounts-merge/',
      difficulty: 'Medium',
      targetPattern: 'Disjoint Set Union (Union-Find) + Hash Map',
      topics: ['Union Find', 'Graphs', 'Strings'],
      whyItMatters:
        'Your Union Find mastery is very low; this classic problem teaches mapping arbitrary strings to DSU integer nodes cleanly.',
      estimatedMinutes: 35,
      practiced: false,
      aiSource: 'mock',
      modelUsed: 'seed-fallback',
    },
    {
      username: normalized,
      batchId,
      title: 'Word Search II',
      slug: 'word-search-ii',
      url: 'https://leetcode.com/problems/word-search-ii/',
      difficulty: 'Hard',
      targetPattern: 'Trie Pruning + Grid Backtracking',
      topics: ['Trie', 'Backtracking', 'Graphs'],
      whyItMatters:
        'Combines two under-practiced high-leverage areas (Trie and Backtracking) with crucial branch-pruning optimizations.',
      estimatedMinutes: 45,
      practiced: false,
      aiSource: 'mock',
      modelUsed: 'seed-fallback',
    },
    {
      username: normalized,
      batchId,
      title: 'Non-overlapping Intervals',
      slug: 'non-overlapping-intervals',
      url: 'https://leetcode.com/problems/non-overlapping-intervals/',
      difficulty: 'Medium',
      targetPattern: 'Greedy Interval Scheduling by End Time',
      topics: ['Intervals', 'Greedy'],
      whyItMatters:
        'Closes your Intervals gap by contrasting start-time vs end-time sorting invariants in interview settings.',
      estimatedMinutes: 25,
      practiced: false,
      aiSource: 'mock',
      modelUsed: 'seed-fallback',
    },
    {
      username: normalized,
      batchId,
      title: 'Reorganize String',
      slug: 'reorganize-string',
      url: 'https://leetcode.com/problems/reorganize-string/',
      difficulty: 'Medium',
      targetPattern: 'Max-Heap Greedy Placement',
      topics: ['Heap / Priority Queue', 'Greedy'],
      whyItMatters:
        'Builds fluency with cooldown-style priority queues, a frequent FAANG follow-up to Task Scheduler.',
      estimatedMinutes: 30,
      practiced: false,
      aiSource: 'mock',
      modelUsed: 'seed-fallback',
    },
    {
      username: normalized,
      batchId,
      title: 'Rotting Oranges',
      slug: 'rotting-oranges',
      url: 'https://leetcode.com/problems/rotting-oranges/',
      difficulty: 'Medium',
      targetPattern: 'Multi-Source BFS Level Expansion',
      topics: ['Graphs', 'BFS'],
      whyItMatters:
        'Directly addresses your recent Wrong Answer on multi-source grid BFS timing and isolated-cell edge cases.',
      estimatedMinutes: 25,
      practiced: false,
      aiSource: 'mock',
      modelUsed: 'seed-fallback',
    },
    {
      username: normalized,
      batchId,
      title: 'Coin Change II',
      slug: 'coin-change-ii',
      url: 'https://leetcode.com/problems/coin-change-ii/',
      difficulty: 'Medium',
      targetPattern: 'Unbounded Knapsack 1D DP (Loop Ordering)',
      topics: ['Dynamic Programming'],
      whyItMatters:
        'Pairs with your recent Coin Change attempt to lock in combination vs permutation DP loop-order intuition.',
      estimatedMinutes: 30,
      practiced: false,
      aiSource: 'mock',
      modelUsed: 'seed-fallback',
    },
    {
      username: normalized,
      batchId,
      title: 'Minimum Window Substring',
      slug: 'minimum-window-substring',
      url: 'https://leetcode.com/problems/minimum-window-substring/',
      difficulty: 'Hard',
      targetPattern: 'Variable Sliding Window + Need Counter',
      topics: ['Sliding Window', 'Hash Table'],
      whyItMatters:
        'Elevates your Sliding Window technique to hard interview fluency using O(1) validity counter tracking.',
      estimatedMinutes: 40,
      practiced: true,
      practicedAt: new Date(Date.now() - 36 * 3600 * 1000),
      aiSource: 'mock',
      modelUsed: 'seed-fallback',
    },
  ];
}

export function buildSeedRevisions(username = 'vaibhavvvv7') {
  const normalized = username.toLowerCase();
  const now = Date.now();
  return [
    {
      username: normalized,
      title: 'Course Schedule II',
      slug: 'course-schedule-ii',
      url: 'https://leetcode.com/problems/course-schedule-ii/',
      difficulty: 'Medium',
      language: 'cpp',
      targetPattern: "Kahn's Topological Sort (BFS + Indegree)",
      topics: ['Graphs', 'Topological Sort'],
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V + E)',
      notes: 'Remember: cycle exists iff output size < numCourses.',
      userCode: `class Solution {
public:
    vector<int> findOrder(int numCourses, vector<vector<int>>& prerequisites) {
        vector<vector<int>> adj(numCourses);
        for (auto& p : prerequisites) adj[p[1]].push_back(p[0]);
        vector<int> state(numCourses, 0), order;
        function<bool(int)> dfs = [&](int u) {
            state[u] = 1;
            for (int v : adj[u]) {
                if (state[v] == 1) return false;
                if (state[v] == 0 && !dfs(v)) return false;
            }
            state[u] = 2;
            order.push_back(u);
            return true;
        };
        for (int i = 0; i < numCourses; i++)
            if (state[i] == 0 && !dfs(i)) return {};
        reverse(order.begin(), order.end());
        return order;
    }
};`,
      optimizedCode: `class Solution {
public:
    vector<int> findOrder(int n, vector<vector<int>>& prereq) {
        vector<vector<int>> adj(n);
        vector<int> indeg(n, 0), order;
        order.reserve(n);
        for (const auto& p : prereq) {
            adj[p[1]].push_back(p[0]);
            indeg[p[0]]++;
        }
        queue<int> q;
        for (int i = 0; i < n; i++) {
            if (indeg[i] == 0) q.push(i);
        }
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            order.push_back(u);
            for (int v : adj[u]) {
                if (--indeg[v] == 0) q.push(v);
            }
        }
        return static_cast<int>(order.size()) == n ? order : vector<int>{};
    }
};`,
      box: 1,
      intervalDays: 1,
      easeFactor: 2.5,
      repetitions: 1,
      status: 'active',
      nextReviewAt: new Date(now - 2 * 3600 * 1000), // Due now
      lastReviewedAt: new Date(now - 26 * 3600 * 1000),
      flashRecap: {
        bullets: [
          'Model prerequisites as directed edges (b -> a) and count incoming edges (indegree) for every course.',
          'Seed a BFS queue with all nodes having indegree 0; each popped node unlocks its neighbors by decrementing their indegree.',
          'If a cycle exists, nodes in the cycle never reach indegree 0, so order.size() < n cleanly signals impossibility.',
        ],
        trickEdgeCase: 'Disconnected courses with zero prerequisites must still appear in the output — seeding all indegree-0 nodes handles them automatically.',
        recallQuestion: 'How does Kahn’s BFS detect a cycle without keeping a separate 3-color visited array?',
        recallHint: 'Compare the number of courses emitted into the result vector against n.',
        generatedAt: new Date(now - 12 * 3600 * 1000),
        modelUsed: 'seed-fallback',
        aiSource: 'mock',
      },
    },
    {
      username: normalized,
      title: 'Coin Change',
      slug: 'coin-change',
      url: 'https://leetcode.com/problems/coin-change/',
      difficulty: 'Medium',
      language: 'cpp',
      targetPattern: 'Bottom-Up Unbounded Knapsack DP',
      topics: ['Dynamic Programming'],
      timeComplexity: 'O(amount * coins)',
      spaceComplexity: 'O(amount)',
      notes: 'Initialize dp sentinel to amount + 1 instead of INT_MAX to avoid overflow on dp[i - c] + 1.',
      userCode: '',
      optimizedCode: `class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        const int INF = amount + 1;
        vector<int> dp(amount + 1, INF);
        dp[0] = 0;
        for (int a = 1; a <= amount; a++) {
            for (int c : coins) {
                if (c <= a) {
                    dp[a] = min(dp[a], dp[a - c] + 1);
                }
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }
};`,
      box: 2,
      intervalDays: 3,
      easeFactor: 2.36,
      repetitions: 2,
      status: 'active',
      nextReviewAt: new Date(now - 30 * 60 * 1000), // Due now
      lastReviewedAt: new Date(now - 3 * 24 * 3600 * 1000),
      flashRecap: null,
    },
    {
      username: normalized,
      title: 'Subarray Sum Equals K',
      slug: 'subarray-sum-equals-k',
      url: 'https://leetcode.com/problems/subarray-sum-equals-k/',
      difficulty: 'Medium',
      language: 'cpp',
      targetPattern: 'Prefix Sum + Frequency Hash Map',
      topics: ['Arrays & Hashing', 'Prefix Sum'],
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      notes: 'Seed freq[0] = 1 before looping so subarrays starting at index 0 are counted.',
      userCode: '',
      optimizedCode: `class Solution {
public:
    int subarraySum(vector<int>& nums, int k) {
        unordered_map<int, int> freq;
        freq[0] = 1;
        int prefix = 0, count = 0;
        for (int x : nums) {
            prefix += x;
            if (auto it = freq.find(prefix - k); it != freq.end()) {
                count += it->second;
            }
            freq[prefix]++;
        }
        return count;
    }
};`,
      box: 4,
      intervalDays: 14,
      easeFactor: 2.65,
      repetitions: 4,
      status: 'active',
      nextReviewAt: new Date(now + 6 * 24 * 3600 * 1000),
      lastReviewedAt: new Date(now - 8 * 24 * 3600 * 1000),
      flashRecap: null,
    },
  ];
}

export function buildMockOptimization({ problemTitle, language, code, minimalStyle }) {
  const templates = {
    cpp: minimalStyle
      ? `class Solution {\npublic:\n    int solve(vector<int>& nums) {\n        unordered_map<int, int> seen;\n        int best = 0;\n        for (int i = 0; i < (int)nums.size(); i++) {\n            if (seen.count(nums[i])) {\n                best = max(best, i - seen[nums[i]]);\n            }\n            seen[nums[i]] = i;\n        }\n        return best;\n    }\n};`
      : `class Solution {\npublic:\n    // Optimized single-pass O(n) lookup instead of nested scan\n    int solve(vector<int>& nums) {\n        unordered_map<int, int> lastSeen;\n        lastSeen.reserve(nums.size());\n        int best = 0;\n        for (int i = 0; i < static_cast<int>(nums.size()); ++i) {\n            // Check prior occurrence in amortized O(1)\n            if (auto it = lastSeen.find(nums[i]); it != lastSeen.end()) {\n                best = max(best, i - it->second);\n            }\n            lastSeen[nums[i]] = i;\n        }\n        return best;\n    }\n};`,
    python: minimalStyle
      ? `class Solution:\n    def solve(self, nums: list[int]) -> int:\n        seen = {}\n        best = 0\n        for i, x in enumerate(nums):\n            if x in seen:\n                best = max(best, i - seen[x])\n            seen[x] = i\n        return best`
      : `class Solution:\n    def solve(self, nums: list[int]) -> int:\n        # Track last seen index for O(1) amortized lookups\n        last_seen: dict[int, int] = {}\n        best = 0\n        for i, value in enumerate(nums):\n            if value in last_seen:\n                best = max(best, i - last_seen[value])\n            last_seen[value] = i\n        return best`,
    javascript: minimalStyle
      ? `function solve(nums) {\n  const seen = new Map();\n  let best = 0;\n  for (let i = 0; i < nums.length; i++) {\n    if (seen.has(nums[i])) {\n      best = Math.max(best, i - seen.get(nums[i]));\n    }\n    seen.set(nums[i], i);\n  }\n  return best;\n}`
      : `function solve(nums) {\n  // Single-pass hash map eliminates redundant inner loop\n  const lastSeen = new Map();\n  let best = 0;\n  for (let i = 0; i < nums.length; i += 1) {\n    if (lastSeen.has(nums[i])) {\n      best = Math.max(best, i - lastSeen.get(nums[i]));\n    }\n    lastSeen.set(nums[i], i);\n  }\n  return best;\n}`,
    typescript: minimalStyle
      ? `function solve(nums: number[]): number {\n  const seen = new Map<number, number>();\n  let best = 0;\n  for (let i = 0; i < nums.length; i++) {\n    const prev = seen.get(nums[i]);\n    if (prev !== undefined) {\n      best = Math.max(best, i - prev);\n    }\n    seen.set(nums[i], i);\n  }\n  return best;\n}`
      : `function solve(nums: number[]): number {\n  // Map stores index of latest occurrence for O(1) lookups\n  const lastSeen = new Map<number, number>();\n  let best = 0;\n  for (let i = 0; i < nums.length; i += 1) {\n    const prev = lastSeen.get(nums[i]);\n    if (prev !== undefined) {\n      best = Math.max(best, i - prev);\n    }\n    lastSeen.set(nums[i], i);\n  }\n  return best;\n}`,
  };

  const looksNested = /for[\s\S]*for|while[\s\S]*while/.test(code);
  return {
    problemTitle,
    language,
    targetPattern: 'Single-Pass Hash State / Auxiliary Index',
    originalComplexity: {
      time: looksNested ? 'O(n^2)' : 'O(n log n)',
      space: 'O(1)',
      explanation: looksNested
        ? 'Nested iteration detected — inner scan repeats work already performed on earlier elements.'
        : 'Estimated from submission structure; configure GEMINI_API_KEY on the server for exact AST-aware AI analysis.',
    },
    optimizedComplexity: {
      time: 'O(n)',
      space: 'O(n)',
      explanation: 'Pre-reserving hash storage cuts redundant passes down to a single linear sweep.',
    },
    bottlenecks: [
      'Repeated recomputation across overlapping subranges increases asymptotic runtime on large constraints (n >= 10^5).',
      'Missing early reserve/capacity hints can trigger hash-table rehashing spikes in C++ unordered_map.',
      'Demo mode active: add GEMINI_API_KEY in .env to run Gemini (`gemini-helium`) directly on your exact code.',
    ],
    optimizedCode: templates[language] || templates.cpp,
    dryRunCases: [
      {
        input: 'nums = [] (empty input)',
        expected: '0',
        walkthrough: 'Loop executes zero times and returns baseline sentinel cleanly without out-of-bounds access.',
      },
      {
        input: 'nums = [4, 4, 4, 4] (all duplicates)',
        expected: '1',
        walkthrough: 'Consecutive matches update best continuously without overwriting prior optimal gap incorrectly.',
      },
      {
        input: 'nums = [1, 2, 3, 4] (strictly unique)',
        expected: '0',
        walkthrough: 'Each element misses the map once and stores its index; zero false positives.',
      },
    ],
    tradeoffs: [
      'Trades O(n) heap memory for eliminating O(n^2) CPU scans — ideal when n <= 2e5.',
      'If values lie in a small bounded range, replace the hash map with a flat array for better cache locality.',
      'Note: running deterministic mock fallback because GEMINI_API_KEY is not configured yet.',
    ],
    aiSource: 'mock',
    modelUsed: 'demo-fallback',
  };
}

export function buildMockFlashRecap({ title, targetPattern, timeComplexity, spaceComplexity }) {
  return {
    bullets: [
      `Core invariant for ${title}: lock in the ${targetPattern || 'primary state transition'} before writing loops.`,
      `Keep state transitions monotonic or memoized so each subproblem is evaluated once (${timeComplexity || 'O(n)'} time).`,
      `Verify auxiliary memory footprint (${spaceComplexity || 'O(n)'} space) and clean up boundary initializations (empty, single element, duplicates).`,
    ],
    trickEdgeCase:
      'Watch out for duplicate values, disconnected components, or integer overflow on sentinel constants (prefer amount + 1 or long long over INT_MAX + 1).',
    recallQuestion: `Without looking at the code, what is the exact invariant or base case that makes ${title} correct on the first pass?`,
    recallHint: `Think about what your data structure guarantees right before you update the answer (${targetPattern || 'key pattern'}).`,
    generatedAt: new Date(),
    modelUsed: 'demo-fallback',
    aiSource: 'mock',
  };
}
