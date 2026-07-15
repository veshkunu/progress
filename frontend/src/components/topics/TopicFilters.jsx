import { Search, X } from 'lucide-react';

export default function TopicFilters({ filters, subjects, onChange, onClear }) {
  const set = (patch) => onChange({ ...filters, ...patch });
  const hasFilters =
    filters.q || filters.subject_id || filters.difficulty || filters.status;

  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <div className="relative min-w-[200px] flex-1">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={filters.q}
          onChange={(e) => set({ q: e.target.value })}
          placeholder="Search topics…"
          className="input pl-9"
        />
      </div>

      <select
        value={filters.subject_id}
        onChange={(e) => set({ subject_id: e.target.value })}
        className="input w-auto"
      >
        <option value="">All subjects</option>
        {subjects.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>

      <select
        value={filters.difficulty}
        onChange={(e) => set({ difficulty: e.target.value })}
        className="input w-auto"
      >
        <option value="">Any difficulty</option>
        <option value="easy">Easy</option>
        <option value="medium">Medium</option>
        <option value="hard">Hard</option>
      </select>

      <select
        value={filters.status}
        onChange={(e) => set({ status: e.target.value })}
        className="input w-auto"
      >
        <option value="">Any status</option>
        <option value="pending">Has pending</option>
        <option value="completed">Fully completed</option>
        <option value="missed">Has missed</option>
      </select>

      {hasFilters && (
        <button onClick={onClear} className="btn-ghost text-slate-400">
          <X size={16} /> Clear
        </button>
      )}
    </div>
  );
}
