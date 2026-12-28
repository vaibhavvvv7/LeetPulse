export default function DifficultyBadge({ difficulty }) {
  const map = {
    Easy: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25',
    Medium: 'bg-amber-500/15 text-amber-400 border border-amber-500/25',
    Hard: 'bg-rose-500/15 text-rose-400 border border-rose-500/25',
  };

  return (
    <span className={`badge ${map[difficulty] || 'bg-slate-700/40 text-slate-300'}`}>
      {difficulty}
    </span>
  );
}
