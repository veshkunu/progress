import { CalendarDays } from 'lucide-react';
import { relativeDay, ordinal } from '@/utils/format';

export default function UpcomingList({ items }) {
  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center gap-2">
        <CalendarDays size={18} className="text-primary" />
        <h3 className="font-semibold text-slate-900 dark:text-white">Upcoming</h3>
      </div>
      {items.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">Nothing scheduled this week.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((it) => (
            <li
              key={it.id}
              className="flex items-center justify-between rounded-xl px-3 py-2.5 transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                  {it.topic_name}
                </p>
                <p className="text-xs text-slate-400">
                  {it.subject_name || 'No subject'} · {ordinal(it.revision_number)} revision
                </p>
              </div>
              <span className="ml-3 shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                {relativeDay(it.revision_date)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
