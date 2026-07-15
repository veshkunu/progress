import { format, formatDistanceToNow, isToday, isTomorrow, parseISO } from 'date-fns';

export function greetingByHour(d = new Date()) {
  const h = d.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export function prettyDate(value) {
  const d = typeof value === 'string' ? parseISO(value) : value;
  return format(d, 'EEEE, MMMM d');
}

export function shortDate(value) {
  const d = typeof value === 'string' ? parseISO(value) : value;
  return format(d, 'MMM d');
}

export function relativeDay(value) {
  const d = typeof value === 'string' ? parseISO(value) : value;
  if (isToday(d)) return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  return format(d, 'EEE, MMM d');
}

export function fromNow(value) {
  if (!value) return '';
  const d = typeof value === 'string' ? parseISO(value) : value;
  return formatDistanceToNow(d, { addSuffix: true });
}

// Difficulty -> tailwind chip classes
export const difficultyStyles = {
  easy: 'bg-accent/10 text-accent',
  medium: 'bg-warning/10 text-warning',
  hard: 'bg-danger/10 text-danger',
};

// Revision status -> chip classes + label
export const statusStyles = {
  pending: { chip: 'bg-warning/10 text-warning', label: 'Pending' },
  completed: { chip: 'bg-accent/10 text-accent', label: 'Completed' },
  skipped: { chip: 'bg-slate-200 text-slate-500', label: 'Skipped' },
  missed: { chip: 'bg-danger/10 text-danger', label: 'Missed' },
};

export const ordinal = (n) => {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};
