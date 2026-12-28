import {
  Brain,
  CalendarClock,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  Plus,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import CodeBlock from '../components/CodeBlock';
import DifficultyBadge from '../components/DifficultyBadge';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

const LEITNER_DAYS = [1, 3, 7, 14, 30];

function formatDueLabel(nextReviewAt, status) {
  if (status === 'mastered') return 'Mastered';
  const diffMs = new Date(nextReviewAt).getTime() - Date.now();
  if (diffMs <= 0) return 'Due now';
  const hours = Math.ceil(diffMs / (1000 * 60 * 60));
  if (hours < 24) return `In ${hours}h`;
  return `In ${Math.ceil(hours / 24)}d`;
}

export default function RevisionsPage() {
  const { username, refreshDueCount, showToast, saveToRevisionQueue } = useApp();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('due'); // 'due' | 'all' | 'mastered'

  // Flash revision modal state
  const [activeFlash, setActiveFlash] = useState(null);
  const [flashLoading, setFlashLoading] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [ratingBusy, setRatingBusy] = useState(false);

  // Quick-add form
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPattern, setNewPattern] = useState('');
  const [newDifficulty, setNewDifficulty] = useState('Medium');
  const [newNotes, setNewNotes] = useState('');

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getRevisions(username);
      setItems(res.data || []);
      await refreshDueCount(username);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [username, refreshDueCount, showToast]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const counts = useMemo(() => {
    const now = Date.now();
    const due = items.filter(
      (i) => i.status === 'active' && new Date(i.nextReviewAt).getTime() <= now
    ).length;
    const mastered = items.filter((i) => i.status === 'mastered').length;
    return { total: items.length, due, mastered };
  }, [items]);

  const filtered = useMemo(() => {
    const now = Date.now();
    if (tab === 'due') {
      return items.filter(
        (i) => i.status === 'active' && new Date(i.nextReviewAt).getTime() <= now
      );
    }
    if (tab === 'mastered') {
      return items.filter((i) => i.status === 'mastered');
    }
    return items;
  }, [items, tab]);

  const openFlashRevision = async (item, forceRefresh = false) => {
    setActiveFlash(item);
    setShowHint(false);
    setShowCode(false);
    if (item.flashRecap?.bullets?.length === 3 && !forceRefresh) return;

    setFlashLoading(true);
    try {
      const res = await api.generateFlashRecap(item.id, forceRefresh);
      setActiveFlash(res.data);
      setItems((prev) => prev.map((row) => (row.id === res.data.id ? res.data : row)));
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setFlashLoading(false);
    }
  };

  const handleRate = async (rating) => {
    if (!activeFlash) return;
    setRatingBusy(true);
    try {
      const res = await api.reviewRevision(activeFlash.id, rating);
      setItems((prev) => prev.map((row) => (row.id === res.data.id ? res.data : row)));
      await refreshDueCount(username);
      showToast(
        `Scheduled "${res.data.title}" in ${res.data.intervalDays}d (Box ${res.data.box})`
      );
      setActiveFlash(null);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setRatingBusy(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteRevision(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      await refreshDueCount(username);
      showToast('Deleted revision card', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await saveToRevisionQueue({
      title: newTitle.trim(),
      difficulty: newDifficulty,
      targetPattern: newPattern.trim() || 'Core Pattern',
      notes: newNotes.trim(),
    });
    setNewTitle('');
    setNewPattern('');
    setNewNotes('');
    setShowAdd(false);
    await loadItems();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-pulse-bright">
            <Brain className="h-3.5 w-3.5" />
            Spaced-Repetition Revision Engine
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Lock in patterns with SM-2 &amp; Leitner intervals.
          </h1>
          <p className="text-sm text-slate-400">
            Active-recall flashcards generated by Gemini without spoiling code until you click reveal.
          </p>
        </div>

        <button onClick={() => setShowAdd((v) => !v)} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" />
          Add Problem Manually
        </button>
      </section>

      {/* Quick Add Drawer */}
      {showAdd ? (
        <form onSubmit={handleQuickAdd} className="card p-5 space-y-3 border-pulse/30">
          <h2 className="text-sm font-semibold text-white">Add Revision Card</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Problem title (e.g. LRU Cache)"
              className="input-field"
              required
            />
            <input
              value={newPattern}
              onChange={(e) => setNewPattern(e.target.value)}
              placeholder="Target pattern (e.g. HashMap + Doubly Linked List)"
              className="input-field"
            />
            <select
              value={newDifficulty}
              onChange={(e) => setNewDifficulty(e.target.value)}
              className="input-field"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
          <textarea
            value={newNotes}
            onChange={(e) => setNewNotes(e.target.value)}
            placeholder="Optional key takeaway or edge-case reminder..."
            rows={2}
            className="input-field"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Card
            </button>
          </div>
        </form>
      ) : null}

      {/* Summary + Leitner Interval Legend */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="card p-4 md:col-span-2">
          <p className="text-xs text-slate-400">Due Now</p>
          <p className="mt-1 font-mono text-2xl font-bold text-amber-300">{counts.due}</p>
        </div>
        <div className="card p-4 md:col-span-2">
          <p className="text-xs text-slate-400">Total Queue</p>
          <p className="mt-1 font-mono text-2xl font-bold text-white">{counts.total}</p>
        </div>
        <div className="card p-4 md:col-span-2">
          <p className="text-xs text-slate-400">Mastered</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-400">{counts.mastered}</p>
        </div>
        <div className="card p-4 md:col-span-6 flex flex-col justify-center gap-2">
          <span className="text-xs text-slate-400">Leitner Interval Ladder</span>
          <div className="flex items-center gap-2 flex-wrap">
            {LEITNER_DAYS.map((days, idx) => (
              <span
                key={days}
                className="rounded-lg border border-borderline bg-elevated px-2.5 py-1 font-mono text-xs text-slate-200"
              >
                Box {idx + 1}: <span className="text-pulse-bright">{days}d</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-borderline">
        {[
          { id: 'due', label: `Due Now (${counts.due})` },
          { id: 'all', label: `All Items (${counts.total})` },
          { id: 'mastered', label: `Mastered (${counts.mastered})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition ${
              tab === t.id
                ? 'border-pulse text-pulse-bright'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Revision Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card h-44 animate-pulse bg-elevated/40" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center space-y-2">
          <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto" />
          <p className="text-base font-semibold text-white">
            {tab === 'due' ? 'You are all caught up!' : 'No cards in this view yet.'}
          </p>
          <p className="text-sm text-slate-400">
            Save problems from Practice Plan or Code Optimizer to build your spaced-repetition queue.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const isDue =
              item.status === 'active' && new Date(item.nextReviewAt).getTime() <= Date.now();
            return (
              <article
                key={item.id}
                className={`card p-5 flex flex-col gap-3 transition hover:border-pulse/40 ${
                  isDue ? 'border-amber-500/35' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-semibold text-white truncate">{item.title}</h3>
                      <DifficultyBadge difficulty={item.difficulty} />
                    </div>
                    <p className="text-xs font-mono text-pulse-bright truncate">
                      {item.targetPattern}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="rounded-md p-1 text-slate-500 hover:bg-elevated hover:text-rose-400 transition shrink-0"
                    title="Delete card"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {item.notes ? (
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{item.notes}</p>
                ) : null}

                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="h-3.5 w-3.5" />
                    <span className={isDue ? 'text-amber-300 font-semibold' : ''}>
                      {formatDueLabel(item.nextReviewAt, item.status)}
                    </span>
                  </span>
                  <span>
                    Box {item.box} · {item.intervalDays}d · EF {item.easeFactor}
                  </span>
                </div>

                <div className="mt-auto pt-3 border-t border-borderline/70 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-slate-500 uppercase">
                    {item.timeComplexity || item.language}
                  </span>
                  <button
                    onClick={() => openFlashRevision(item)}
                    className="btn-primary !py-1.5 !px-3 !text-xs"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Flash Revision
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Flash Revision Modal */}
      {activeFlash ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="card w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden border-pulse/40 shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-borderline bg-elevated/70">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg font-bold text-white">{activeFlash.title}</h2>
                  <DifficultyBadge difficulty={activeFlash.difficulty} />
                  <span className="badge bg-pulse/15 text-pulse-bright border border-pulse/25 font-mono">
                    Box {activeFlash.box} · {activeFlash.intervalDays}d
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-400 mt-0.5">
                  {activeFlash.targetPattern}
                  {activeFlash.timeComplexity ? ` · Time ${activeFlash.timeComplexity}` : ''}
                  {activeFlash.spaceComplexity ? ` · Space ${activeFlash.spaceComplexity}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openFlashRevision(activeFlash, true)}
                  disabled={flashLoading}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-canvas hover:text-white transition"
                  title="Regenerate Gemini flash card"
                >
                  <RefreshCw className={`h-4 w-4 ${flashLoading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  onClick={() => setActiveFlash(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-canvas hover:text-white transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto p-5 space-y-5">
              {flashLoading ? (
                <div className="py-12 text-center space-y-3">
                  <Loader2 className="h-7 w-7 animate-spin text-pulse-bright mx-auto" />
                  <p className="text-sm text-slate-300">
                    Generating active-recall intuition recap (no code spoilers)...
                  </p>
                </div>
              ) : activeFlash.flashRecap ? (
                <>
                  {/* 3-Bullet Intuition Recap */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-pulse-bright">
                      3-Bullet Intuition Recap
                    </h3>
                    <ul className="space-y-2">
                      {activeFlash.flashRecap.bullets.map((bullet, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 rounded-lg border border-borderline bg-canvas/70 p-3 text-sm text-slate-200 leading-relaxed"
                        >
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-pulse/15 font-mono text-[11px] font-bold text-pulse-bright">
                            {idx + 1}
                          </span>
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Trick / Edge Case Prompt */}
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-1.5">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Trick / Edge-Case Trap
                    </h3>
                    <p className="text-sm text-amber-100/95 leading-relaxed">
                      {activeFlash.flashRecap.trickEdgeCase}
                    </p>
                  </div>

                  {/* Active Recall Check */}
                  <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-4 space-y-2.5">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                      <HelpCircle className="h-3.5 w-3.5" />
                      Recall Check
                    </h3>
                    <p className="text-sm font-medium text-white leading-relaxed">
                      {activeFlash.flashRecap.recallQuestion}
                    </p>
                    {showHint ? (
                      <p className="text-xs text-sky-200 border-t border-sky-500/20 pt-2">
                        Hint: {activeFlash.flashRecap.recallHint}
                      </p>
                    ) : (
                      <button
                        onClick={() => setShowHint(true)}
                        className="text-xs font-medium text-sky-300 hover:underline"
                      >
                        Show subtle hint
                      </button>
                    )}
                  </div>
                </>
              ) : null}

              {/* Hidden Code Spoiler Gate */}
              <div className="space-y-2.5">
                <button
                  onClick={() => setShowCode((v) => !v)}
                  className="btn-secondary w-full !justify-between"
                >
                  <span className="flex items-center gap-2">
                    {showCode ? (
                      <EyeOff className="h-4 w-4 text-slate-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-pulse-bright" />
                    )}
                    {showCode ? 'Hide Full Solution Code' : 'Reveal Full Solution Code'}
                  </span>
                  <span className="font-mono text-[11px] uppercase text-slate-500">
                    {activeFlash.language}
                  </span>
                </button>

                {showCode ? (
                  <CodeBlock
                    code={activeFlash.optimizedCode || activeFlash.userCode || '// No code snippet saved for this card yet.'}
                    language={activeFlash.language || 'cpp'}
                    title="Saved Solution"
                    maxHeight="280px"
                  />
                ) : null}
              </div>
            </div>

            {/* SM-2 / Leitner Rating Bar */}
            <div className="border-t border-borderline bg-elevated/70 px-5 py-4 space-y-2">
              <p className="text-xs text-slate-400 text-center">
                How well did you recall the core intuition and edge cases?
              </p>
              <div className="grid grid-cols-4 gap-2">
                <button
                  disabled={ratingBusy}
                  onClick={() => handleRate('again')}
                  className="rounded-lg border border-rose-500/35 bg-rose-500/15 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/25"
                >
                  Again <span className="block font-mono text-[10px] opacity-80">1d reset</span>
                </button>
                <button
                  disabled={ratingBusy}
                  onClick={() => handleRate('hard')}
                  className="rounded-lg border border-amber-500/35 bg-amber-500/15 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/25"
                >
                  Hard <span className="block font-mono text-[10px] opacity-80">Step back</span>
                </button>
                <button
                  disabled={ratingBusy}
                  onClick={() => handleRate('good')}
                  className="rounded-lg border border-emerald-500/35 bg-emerald-500/15 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                >
                  Good <span className="block font-mono text-[10px] opacity-80">Next box</span>
                </button>
                <button
                  disabled={ratingBusy}
                  onClick={() => handleRate('easy')}
                  className="rounded-lg border border-sky-500/35 bg-sky-500/15 py-2 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/25"
                >
                  Easy <span className="block font-mono text-[10px] opacity-80">+2 boxes</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
