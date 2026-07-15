import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, SkipForward, Play } from 'lucide-react';
import { difficultyStyles, ordinal } from '@/utils/format';

/**
 * A single "revise this today" card with Start / Complete / Skip actions.
 */
export default function TodayRevisionCard({ item, onComplete, onSkip, onStart, index = 0 }) {
  const [busy, setBusy] = useState(false);
  const done = item.status === 'completed';
  const skipped = item.status === 'skipped';

  const run = async (fn) => {
    setBusy(true);
    try {
      await fn(item.id);
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className={`card p-5 ${done ? 'opacity-70' : ''}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            {item.subject_name && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
                style={{
                  backgroundColor: `${item.subject_color}1A`,
                  color: item.subject_color || '#4F46E5',
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: item.subject_color || '#4F46E5' }}
                />
                {item.subject_name}
              </span>
            )}
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${difficultyStyles[item.difficulty]}`}
            >
              {item.difficulty}
            </span>
          </div>
          <h3 className="truncate text-lg font-semibold text-slate-900 dark:text-white">
            {item.topic_name}
          </h3>
          <p className="mt-0.5 text-sm text-slate-500">
            {ordinal(item.revision_number)} revision · due today
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {done ? (
          <span className="btn bg-accent/10 text-accent">
            <Check size={16} /> Completed
          </span>
        ) : skipped ? (
          <span className="btn bg-slate-100 text-slate-500 dark:bg-slate-800">Skipped</span>
        ) : (
          <>
            <button
              disabled={busy}
              onClick={() => run(onComplete)}
              className="btn-primary flex-1 sm:flex-none"
            >
              <Check size={16} /> Mark complete
            </button>
            {onStart && (
              <button disabled={busy} onClick={() => onStart(item)} className="btn-ghost">
                <Play size={16} /> Start
              </button>
            )}
            <button disabled={busy} onClick={() => run(onSkip)} className="btn-ghost text-slate-400">
              <SkipForward size={16} /> Skip
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
}
