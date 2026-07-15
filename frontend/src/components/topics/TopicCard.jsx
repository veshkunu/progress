import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Pin, Star, Pencil, Trash2, CalendarClock } from 'lucide-react';
import ProgressBar from '@/components/common/ProgressBar';
import { difficultyStyles, relativeDay } from '@/utils/format';

export default function TopicCard({ topic, index = 0, onEdit, onDelete, onTogglePin, onToggleFav }) {
  const navigate = useNavigate();
  const { progress } = topic;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className="card group flex cursor-pointer flex-col p-5"
      onClick={() => navigate(`/app/topics/${topic.id}`)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            {topic.subject && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
                style={{ backgroundColor: `${topic.subject.color}1A`, color: topic.subject.color }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: topic.subject.color }} />
                {topic.subject.name}
              </span>
            )}
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${difficultyStyles[topic.difficulty]}`}>
              {topic.difficulty}
            </span>
          </div>
          <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">
            {topic.name}
          </h3>
        </div>

        <div className="flex shrink-0 gap-0.5" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => onToggleFav(topic)}
            className={`btn-ghost p-1.5 ${topic.is_favorite ? 'text-warning' : 'text-slate-300'}`}
            aria-label="Favorite"
          >
            <Star size={15} fill={topic.is_favorite ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={() => onTogglePin(topic)}
            className={`btn-ghost p-1.5 ${topic.is_pinned ? 'text-primary' : 'text-slate-300'}`}
            aria-label="Pin"
          >
            <Pin size={15} fill={topic.is_pinned ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
          <span>
            {progress.completed}/{progress.total} revisions
          </span>
          <span className="font-semibold text-accent">{progress.percent}%</span>
        </div>
        <ProgressBar percent={progress.percent} />
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs text-slate-400">
          <CalendarClock size={14} />
          {topic.next_revision_date ? `Next: ${relativeDay(topic.next_revision_date)}` : 'All done'}
        </span>
        <div className="flex gap-0.5 opacity-0 transition group-hover:opacity-100" onClick={(e) => e.stopPropagation()}>
          <button onClick={() => onEdit(topic)} className="btn-ghost p-1.5" aria-label="Edit">
            <Pencil size={14} />
          </button>
          <button onClick={() => onDelete(topic)} className="btn-ghost p-1.5 text-danger" aria-label="Delete">
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
