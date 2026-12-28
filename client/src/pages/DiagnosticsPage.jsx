import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  Flame,
  Info,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';

const QUICK_USERS = ['vaibhavvvv7', 'neetcode', 'demo-cp'];

function formatRelativeTime(unixSec) {
  const diffSec = Math.max(0, Math.floor(Date.now() / 1000) - Number(unixSec));
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

function StatusPill({ status }) {
  const isAc = status === 'Accepted';
  const isTle = status.toLowerCase().includes('time limit');
  if (isAc) {
    return (
      <span className="badge bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
        <CheckCircle2 className="h-3 w-3" />
        Accepted
      </span>
    );
  }
  if (isTle) {
    return (
      <span className="badge bg-amber-500/15 text-amber-300 border border-amber-500/25">
        <Clock className="h-3 w-3" />
        TLE
      </span>
    );
  }
  return (
    <span className="badge bg-rose-500/15 text-rose-400 border border-rose-500/25">
      <XCircle className="h-3 w-3" />
      {status}
    </span>
  );
}

export default function DiagnosticsPage() {
  const { username, profile, profileLoading, loadProfile, setOptimizerDraft } = useApp();
  const [inputUser, setInputUser] = useState(username);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputUser.trim()) return;
    loadProfile(inputUser.trim());
  };

  const difficultyData = useMemo(() => {
    if (!profile) return [];
    const { easy, medium, hard } = profile.difficultyStats;
    return [
      { name: 'Easy', value: easy.solved, total: easy.total, color: '#22c55e' },
      { name: 'Medium', value: medium.solved, total: medium.total, color: '#f59e0b' },
      { name: 'Hard', value: hard.solved, total: hard.total, color: '#ef4444' },
    ];
  }, [profile]);

  const topicChartData = useMemo(() => {
    if (!profile) return [];
    return [...profile.topicBreakdown]
      .sort((a, b) => a.masteryScore - b.masteryScore)
      .slice(0, 12);
  }, [profile]);

  const handleOpenInOptimizer = (submission) => {
    const langMap = {
      cpp: 'cpp',
      python3: 'python',
      python: 'python',
      javascript: 'javascript',
      typescript: 'typescript',
    };
    setOptimizerDraft({
      problemTitle: submission.title,
      problemSlug: submission.titleSlug,
      language: langMap[submission.lang?.toLowerCase()] || 'cpp',
      code: '',
    });
    navigate('/optimizer');
  };

  const weakestTopic = profile?.weakTopics?.[0];

  return (
    <div className="space-y-6">
      {/* Hero Username Ingestion Bar */}
      <section className="card p-5 lg:p-6 bg-gradient-to-br from-surface via-surface to-emerald-950/20">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5 max-w-xl">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-pulse-bright">
              <Sparkles className="h-3.5 w-3.5" />
              Profile Ingestion &amp; Diagnostics
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-white">
              Analyze your LeetCode pulse.
            </h1>
            <p className="text-sm text-slate-400">
              Pull public stats, surface under-practiced DSA topics, and turn recent submissions into targeted practice and spaced-repetition mastery.
            </p>
          </div>

          <div className="w-full lg:w-[440px] space-y-2.5">
            <form onSubmit={handleSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  value={inputUser}
                  onChange={(e) => setInputUser(e.target.value)}
                  placeholder="Enter LeetCode username (e.g. vaibhavvvv7)"
                  className="input-field pl-10 font-mono"
                />
              </div>
              <button type="submit" disabled={profileLoading} className="btn-primary shrink-0">
                {profileLoading ? 'Scanning...' : 'Analyze'}
              </button>
            </form>
            <div className="flex items-center flex-wrap gap-2 text-xs">
              <span className="text-slate-500">Try:</span>
              {QUICK_USERS.map((u) => (
                <button
                  key={u}
                  onClick={() => {
                    setInputUser(u);
                    loadProfile(u);
                  }}
                  className={`rounded-md border px-2 py-0.5 font-mono transition ${
                    username === u
                      ? 'border-pulse/40 bg-pulse/15 text-pulse-bright'
                      : 'border-borderline bg-elevated text-slate-400 hover:text-white'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Fallback or live notice */}
        {profile?.source === 'mock' && profile?.fallbackReason ? (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
            <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Fallback mock dataset active:</span>{' '}
              {profile.fallbackReason}
            </div>
          </div>
        ) : null}
      </section>

      {profileLoading && !profile ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card h-28 animate-pulse bg-elevated/40" />
          ))}
        </div>
      ) : null}

      {profile ? (
        <>
          {/* KPI Strip */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="card p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Total Solved</span>
                <Trophy className="h-4 w-4 text-pulse-bright" />
              </div>
              <p className="mt-2 font-mono text-3xl font-bold text-white">
                {profile.difficultyStats.totalSolved}
                <span className="text-sm font-normal text-slate-500">
                  {' '}
                  / {profile.difficultyStats.totalAvailable}
                </span>
              </p>
              <div className="mt-2 flex items-center gap-3 text-xs font-mono">
                <span className="text-diff-easy">E {profile.difficultyStats.easy.solved}</span>
                <span className="text-diff-medium">M {profile.difficultyStats.medium.solved}</span>
                <span className="text-diff-hard">H {profile.difficultyStats.hard.solved}</span>
              </div>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Contest Rating</span>
                <Award className="h-4 w-4 text-amber-400" />
              </div>
              <p className="mt-2 font-mono text-3xl font-bold text-white">
                {profile.contestRating?.rating ?? 'Unrated'}
              </p>
              <p className="mt-2 text-xs text-slate-400 font-mono">
                {profile.contestRating?.attendedContestsCount
                  ? `${profile.contestRating.attendedContestsCount} contests${
                      profile.contestRating.topPercentage
                        ? ` · Top ${profile.contestRating.topPercentage}%`
                        : ''
                    }`
                  : 'No public contest history'}
              </p>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Streak &amp; Consistency</span>
                <Flame className="h-4 w-4 text-orange-400" />
              </div>
              <p className="mt-2 font-mono text-3xl font-bold text-white">
                {profile.profile.streak}
                <span className="text-sm font-normal text-slate-400"> days</span>
              </p>
              <p className="mt-2 text-xs text-slate-400 font-mono">
                {profile.profile.totalActiveDays} active days · {profile.profile.acceptanceRate}% AC
              </p>
            </div>

            <div className="card p-5 border-rose-500/25 bg-gradient-to-br from-surface to-rose-950/15">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Biggest Topic Gap</span>
                <Target className="h-4 w-4 text-rose-400" />
              </div>
              <p className="mt-2 text-xl font-bold text-white truncate">
                {weakestTopic?.topic || 'Balanced'}
              </p>
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="font-mono text-rose-300">
                  {weakestTopic
                    ? `${weakestTopic.solved}/${weakestTopic.benchmark} (${weakestTopic.masteryScore}%)`
                    : '—'}
                </span>
                <button
                  onClick={() => navigate('/practice')}
                  className="inline-flex items-center gap-1 font-medium text-pulse-bright hover:underline"
                >
                  Fix gap <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </section>

          {/* Charts Row */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Difficulty Donut */}
            <div className="card p-5 xl:col-span-4 flex flex-col">
              <div className="mb-3">
                <h2 className="text-base font-semibold text-white">Difficulty Breakdown</h2>
                <p className="text-xs text-slate-400">Accepted problems by tier</p>
              </div>

              <div className="h-56 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={difficultyData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={88}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {difficultyData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#10151f',
                        border: '1px solid #232c3e',
                        borderRadius: '10px',
                        color: '#f1f5f9',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-2xl font-bold text-white">
                    {profile.difficultyStats.totalSolved}
                  </span>
                  <span className="text-[11px] uppercase tracking-wider text-slate-400">
                    Solved
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {difficultyData.map((d) => {
                  const pct = Math.round((d.value / Math.max(1, d.total)) * 100);
                  return (
                    <div key={d.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-300 flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: d.color }}
                          />
                          {d.name}
                        </span>
                        <span className="font-mono text-slate-400">
                          {d.value} / {d.total} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-elevated overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, pct)}%`, backgroundColor: d.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Topic Mastery Gap Bar Chart */}
            <div className="card p-5 xl:col-span-8 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Topic Mastery vs Interview Benchmark
                  </h2>
                  <p className="text-xs text-slate-400">
                    Sorted weakest-first so you know exactly what to drill next
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-rose-500" /> Weak (&lt;45%)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-amber-500" /> Developing
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" /> Strong (78%+)
                  </span>
                </div>
              </div>

              <div className="h-[340px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topicChartData}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                    <XAxis
                      type="number"
                      domain={[0, 100]}
                      tickFormatter={(v) => `${v}%`}
                      stroke="#64748b"
                      fontSize={11}
                    />
                    <YAxis
                      type="category"
                      dataKey="topic"
                      width={145}
                      stroke="#94a3b8"
                      fontSize={11}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(148, 163, 184, 0.06)' }}
                      contentStyle={{
                        backgroundColor: '#10151f',
                        border: '1px solid #232c3e',
                        borderRadius: '10px',
                        color: '#f1f5f9',
                        fontSize: '12px',
                      }}
                      formatter={(val, _name, props) => [
                        `${val}% (${props.payload.solved}/${props.payload.benchmark} solved)`,
                        'Mastery',
                      ]}
                    />
                    <Bar dataKey="masteryScore" radius={[0, 6, 6, 0]} barSize={16}>
                      {topicChartData.map((entry) => {
                        const color =
                          entry.status === 'weak'
                            ? '#ef4444'
                            : entry.status === 'strong'
                              ? '#10b981'
                              : '#f59e0b';
                        return <Cell key={entry.slug} fill={color} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* Weak Topics Quick Action Strip */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-pulse-bright" />
                Priority Weak Topics
              </h2>
              <button
                onClick={() => navigate('/practice')}
                className="text-xs font-medium text-pulse-bright hover:underline flex items-center gap-1"
              >
                Generate Gemini Practice Plan <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {profile.weakTopics.slice(0, 6).map((topic) => (
                <div
                  key={topic.slug}
                  className="card p-4 flex items-center justify-between gap-3 hover:border-pulse/40 transition"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{topic.topic}</p>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">
                      {topic.solved} / {topic.benchmark} target · {topic.tier}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`font-mono text-sm font-bold ${
                        topic.status === 'weak'
                          ? 'text-rose-400'
                          : topic.status === 'strong'
                            ? 'text-emerald-400'
                            : 'text-amber-400'
                      }`}
                    >
                      {topic.masteryScore}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Submissions List */}
          <section className="card overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-4 border-b border-borderline">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Recent Submissions ({profile.recentSubmissions.length})
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Click any problem to paste your code in the AI Code Optimizer.
                </p>
              </div>
              <div className="flex items-start gap-2 rounded-lg border border-sky-500/25 bg-sky-500/10 px-3 py-2 text-[11px] text-sky-200 max-w-md">
                <Info className="h-3.5 w-3.5 text-sky-400 shrink-0 mt-0.5" />
                <span>{profile.publicApiNote}</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-elevated/60 text-xs font-mono uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-3 font-medium">Problem</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Lang</th>
                    <th className="px-4 py-3 font-medium">When</th>
                    <th className="px-5 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderline/70">
                  {profile.recentSubmissions.map((sub) => (
                    <tr
                      key={sub.id}
                      className="hover:bg-elevated/40 transition-colors"
                    >
                      <td className="px-5 py-3">
                        <a
                          href={sub.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 font-medium text-slate-100 hover:text-pulse-bright transition"
                        >
                          {sub.title}
                          <ExternalLink className="h-3 w-3 text-slate-500" />
                        </a>
                      </td>
                      <td className="px-4 py-3">
                        <StatusPill status={sub.statusDisplay} />
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-400">
                        {sub.lang}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-400">
                        {formatRelativeTime(sub.timestamp)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => handleOpenInOptimizer(sub)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-borderline bg-elevated px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-pulse/50 hover:text-pulse-bright"
                        >
                          <Code2 className="h-3.5 w-3.5" />
                          Paste &amp; Optimize
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
