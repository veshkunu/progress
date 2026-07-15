import { Check, Clock, SkipForward, X, GraduationCap } from 'lucide-react';
import { prettyDate, ordinal, statusStyles } from '@/utils/format';

const ICONS = {
  completed: Check,
  pending: Clock,
  skipped: SkipForward,
  missed: X,
};
const RING = {
  completed: 'bg-accent text-white',
  pending: 'bg-warning/15 text-warning',
  skipped: 'bg-slate-200 text-slate-400 dark:bg-slate-700',
  missed: 'bg-danger text-white',
};

export default function RevisionTimeline({ studyDate, revisions, onComplete, onSkip }) {
  return (
    <ol className="relative space-y-6">
      {/* vertical line */}
      <span className="absolute left-[15px] top-2 h-[calc(100%-1rem)] w-px bg-slate-200 dark:bg-slate-700" />

      {/* Study node */}
      <li className="relative flex items-start gap-4">
        <span className="z-10 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white">
          <GraduationCap size={16} />
        </span>
        <div className="pt-1">
          <p className="font-semibold text-slate-900 dark:text-white">Studied</p>
          <p className="text-sm text-slate-500">{prettyDate(studyDate)}</p>
        </div>
      </li>

      {revisions.map((rev) => {
        const Icon = ICONS[rev.status] || Clock;
        const style = statusStyles[rev.status];
        const actionable = rev.status === 'pending' || rev.status === 'missed';
        return (
          <li key={rev.id} className="relative flex items-start gap-4">
            <span className={`z-10 flex h-8 w-8 items-center justify-center rounded-full ${RING[rev.status]}`}>
              <Icon size={16} />
            </span>
            <div className="flex flex-1 flex-wrap items-center justify-between gap-2 pt-1">
              <div>
                <p className="font-medium text-slate-900 dark:text-white">
                  {ordinal(rev.revision_number)} revision
                  <span className={`ml-2 rounded-full px-2 py-0.5 text-xs font-medium ${style.chip}`}>
                    {style.label}
                  </span>
                </p>
                <p className="text-sm text-slate-500">{prettyDate(rev.revision_date)}</p>
              </div>
              {actionable && (
                <div className="flex gap-2">
                  <button onClick={() => onComplete(rev.id)} className="btn-primary px-3 py-1.5 text-xs">
                    <Check size={14} /> Complete
                  </button>
                  <button onClick={() => onSkip(rev.id)} className="btn-ghost px-3 py-1.5 text-xs">
                    Skip
                  </button>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
