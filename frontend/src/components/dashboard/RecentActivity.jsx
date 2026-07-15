import { Activity, Check, SkipForward } from 'lucide-react';
import { fromNow, ordinal } from '@/utils/format';

export default function RecentActivity({ items }) {
  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center gap-2">
        <Activity size={18} className="text-primary" />
        <h3 className="font-semibold text-slate-900 dark:text-white">Recent activity</h3>
      </div>
      {items.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">No activity yet.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((it, i) => {
            const done = it.status === 'completed';
            return (
              <li key={i} className="flex items-center gap-3">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    done ? 'bg-accent/10 text-accent' : 'bg-slate-100 text-slate-400 dark:bg-slate-800'
                  }`}
                >
                  {done ? <Check size={15} /> : <SkipForward size={15} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-slate-700 dark:text-slate-200">
                    <span className="font-medium">{it.topic_name}</span> ·{' '}
                    {ordinal(it.revision_number)} revision {done ? 'completed' : 'skipped'}
                  </p>
                  <p className="text-xs text-slate-400">{fromNow(it.at)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
