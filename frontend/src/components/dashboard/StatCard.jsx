import { motion } from 'framer-motion';

/**
 * Compact metric tile. `tone` picks the accent color of the icon badge.
 */
const tones = {
  primary: 'bg-primary/10 text-primary',
  accent: 'bg-accent/10 text-accent',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger',
};

export default function StatCard({ icon: Icon, label, value, suffix, tone = 'primary', index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="card flex items-center gap-4 p-5"
    >
      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon size={22} />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-white">
          {value}
          {suffix && <span className="ml-0.5 text-base font-semibold text-slate-400">{suffix}</span>}
        </p>
      </div>
    </motion.div>
  );
}
