import { motion } from 'framer-motion';
import { BookOpen, Pencil, Trash2 } from 'lucide-react';

export default function SubjectCard({ subject, onEdit, onDelete, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="card group relative overflow-hidden p-5"
    >
      <span
        className="absolute left-0 top-0 h-full w-1.5"
        style={{ backgroundColor: subject.color }}
      />
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">
            {subject.name}
          </h3>
          {subject.description && (
            <p className="mt-1 line-clamp-2 text-sm text-slate-500">{subject.description}</p>
          )}
        </div>
        <div className="flex gap-1 opacity-0 transition group-hover:opacity-100">
          <button onClick={() => onEdit(subject)} className="btn-ghost p-1.5" aria-label="Edit">
            <Pencil size={15} />
          </button>
          <button
            onClick={() => onDelete(subject)}
            className="btn-ghost p-1.5 text-danger"
            aria-label="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-1.5 text-sm text-slate-400">
        <BookOpen size={15} />
        {subject.topic_count} {subject.topic_count === 1 ? 'topic' : 'topics'}
      </div>
    </motion.div>
  );
}
