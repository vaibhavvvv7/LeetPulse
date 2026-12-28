import {
  BookmarkPlus,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Compass,
  ExternalLink,
  Filter,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DifficultyBadge from '../components/DifficultyBadge';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

export default function PracticePage() {
  const { username, profile, showToast, saveToRevisionQueue, setOptimizerDraft } = useApp();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [topicFilter, setTopicFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchText, setSearchText] = useState('');

  const [genCount, setGenCount] = useState(6);
  const [genDifficulty, setGenDifficulty] = useState('All');
  const [genFocusTopic, setGenFocusTopic] = useState('');
  const [lastMeta, setLastMeta] = useState(null);

  const loadRecommendations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getRecommendations(username);
      setItems(res.data || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [username, showToast]);

  useEffect(() => {
    loadRecommendations();
  }, [loadRecommendations]);

  const topicOptions = useMemo(() => {
    const set = new Set();
    items.forEach((item) => (item.topics || []).forEach((t) => set.add(t)));
    return ['All', ...Array.from(set).sort()];
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (difficultyFilter !== 'All' && item.difficulty !== difficultyFilter) return false;
      if (topicFilter !== 'All' && !(item.topics || []).includes(topicFilter)) return false;
      if (statusFilter === 'practiced' && !item.practiced) return false;
      if (statusFilter === 'pending' && item.practiced) return false;
      if (searchText.trim()) {
        const needle = searchText.toLowerCase();
        const hit =
          item.title.toLowerCase().includes(needle) ||
          item.targetPattern.toLowerCase().includes(needle) ||
          item.whyItMatters.toLowerCase().includes(needle);
        if (!hit) return false;
      }
      return true;
    });
  }, [items, difficultyFilter, topicFilter, statusFilter, searchText]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await api.generateRecommendations({
        username,
        count: Number(genCount),
        difficulty: genDifficulty,
        focusTopic: genFocusTopic.trim() || undefined,
      });
      setLastMeta(res.meta);
      await loadRecommendations();
      showToast(
        `Generated ${res.meta?.generatedCount || 0} tailored questions (${res.meta?.modelUsed || 'AI'})`
      );
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleTogglePracticed = async (item) => {
    const next = !item.practiced;
    // Optimistic update
    setItems((prev) =>
      prev.map((row) => (row.id === item.id ? { ...row, practiced: next } : row))
    );
    try {
      await api.togglePracticed(item.id, next);
      showToast(next ? `Marked "${item.title}" as practiced` : `Moved "${item.title}" back to queue`);
    } catch (err) {
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, practiced: !next } : row))
      );
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteRecommendation(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      showToast('Removed recommendation', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const practicedCount = items.filter((i) => i.practiced).length;

  return (
    <div className="space-y-6">
      {/* Header & Gemini Generator */}
      <section className="card p-5 lg:p-6">
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-pulse-bright">
              <Compass className="h-3.5 w-3.5" />
              Targeted Practice Recommender
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Gemini-curated drills for{' '}
              <span className="font-mono text-pulse-bright">{username}</span>
            </h1>
            <p className="text-sm text-slate-400">
              Tailored strictly to your weakest DSA topics and recent submissions.{' '}
              {items.length > 0 ? (
                <span className="font-mono text-slate-300">
                  {practicedCount}/{items.length} practiced.
                </span>
              ) : null}
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-2.5">
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Focus Topic</label>
              <select
                value={genFocusTopic}
                onChange={(e) => setGenFocusTopic(e.target.value)}
                className="input-field !py-1.5 !text-xs min-w-[160px]"
              >
                <option value="">Auto (Weakest Gaps)</option>
                {(profile?.weakTopics || []).map((t) => (
                  <option key={t.slug} value={t.topic}>
                    {t.topic} ({t.masteryScore}%)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Difficulty</label>
              <select
                value={genDifficulty}
                onChange={(e) => setGenDifficulty(e.target.value)}
                className="input-field !py-1.5 !text-xs"
              >
                <option value="All">Mixed</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Count</label>
              <select
                value={genCount}
                onChange={(e) => setGenCount(e.target.value)}
                className="input-field !py-1.5 !text-xs"
              >
                {[5, 6, 7, 8].map((n) => (
                  <option key={n} value={n}>
                    {n} problems
                  </option>
                ))}
              </select>
            </div>
            <button onClick={handleGenerate} disabled={generating} className="btn-primary !py-2">
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Plan
                </>
              )}
            </button>
          </div>
        </div>

        {lastMeta ? (
          <div className="mt-4 text-xs font-mono text-slate-400 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-pulse-bright" />
            Last batch generated via <span className="text-slate-200">{lastMeta.modelUsed}</span> (
            {lastMeta.aiSource === 'gemini' ? 'live Gemini structured output' : 'demo fallback'})
          </div>
        ) : null}
      </section>

      {/* Filter Bar */}
      <section className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <Filter className="h-3.5 w-3.5" />
          Filter:
        </div>

        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search title, pattern, rationale..."
          className="input-field !w-60 !py-1.5 !text-xs"
        />

        <div className="flex rounded-lg border border-borderline bg-surface p-0.5 text-xs">
          {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
            <button
              key={diff}
              onClick={() => setDifficultyFilter(diff)}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                difficultyFilter === diff
                  ? 'bg-elevated text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {diff}
            </button>
          ))}
        </div>

        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="input-field !w-auto !py-1.5 !text-xs"
        >
          {topicOptions.map((topic) => (
            <option key={topic} value={topic}>
              {topic === 'All' ? 'All Topics' : topic}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field !w-auto !py-1.5 !text-xs"
        >
          <option value="all">All Statuses</option>
          <option value="pending">To Practice</option>
          <option value="practiced">Practiced</option>
        </select>
      </section>

      {/* Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card h-48 animate-pulse bg-elevated/40" />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="card p-12 text-center space-y-3">
          <p className="text-base font-semibold text-white">No practice problems match.</p>
          <p className="text-sm text-slate-400">
            Adjust your filters or generate a fresh Gemini-tailored practice plan above.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className={`card p-5 flex flex-col gap-3.5 transition hover:border-pulse/40 ${
                item.practiced ? 'opacity-75 border-emerald-500/25 bg-emerald-950/10' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-base font-semibold text-white hover:text-pulse-bright transition inline-flex items-center gap-1.5"
                    >
                      {item.title}
                      <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
                    </a>
                    <DifficultyBadge difficulty={item.difficulty} />
                  </div>
                  <p className="text-xs font-mono text-pulse-bright">{item.targetPattern}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="inline-flex items-center gap-1 rounded-md bg-elevated px-2 py-1 font-mono text-[11px] text-slate-300">
                    <Clock className="h-3 w-3 text-slate-400" />
                    {item.estimatedMinutes}m
                  </span>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="rounded-md p-1.5 text-slate-500 hover:bg-elevated hover:text-rose-400 transition"
                    title="Remove recommendation"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">{item.whyItMatters}</p>

              <div className="flex flex-wrap gap-1.5">
                {(item.topics || []).map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-borderline bg-canvas px-2 py-0.5 text-[11px] text-slate-400"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-auto pt-3 border-t border-borderline/70 flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={() => handleTogglePracticed(item)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    item.practiced
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-borderline bg-elevated text-slate-200 hover:border-pulse/50 hover:text-white'
                  }`}
                >
                  {item.practiced ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Practiced
                    </>
                  ) : (
                    <>
                      <Circle className="h-3.5 w-3.5" />
                      Mark as Practiced
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setOptimizerDraft({
                        problemTitle: item.title,
                        problemSlug: item.slug,
                        language: 'cpp',
                        code: '',
                      });
                      navigate('/optimizer');
                    }}
                    className="btn-secondary !py-1.5 !px-2.5 !text-xs"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    Optimize
                  </button>
                  <button
                    onClick={() =>
                      saveToRevisionQueue({
                        title: item.title,
                        slug: item.slug,
                        url: item.url,
                        difficulty: item.difficulty,
                        targetPattern: item.targetPattern,
                        topics: item.topics,
                        notes: item.whyItMatters,
                      })
                    }
                    className="btn-secondary !py-1.5 !px-2.5 !text-xs"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5 text-amber-300" />
                    Save to Queue
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
