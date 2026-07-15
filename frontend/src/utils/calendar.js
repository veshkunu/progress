// Event color rules per spec: study=blue, completed=green, pending=orange, missed=red.
export const CAL_COLORS = {
  study: '#3B82F6',
  completed: '#10B981',
  pending: '#F59E0B',
  missed: '#EF4444',
  skipped: '#94A3B8',
};

export function eventColor(ev) {
  if (ev.type === 'study') return CAL_COLORS.study;
  return CAL_COLORS[ev.status] || CAL_COLORS.pending;
}

export const LEGEND = [
  { label: 'Study session', color: CAL_COLORS.study },
  { label: 'Completed', color: CAL_COLORS.completed },
  { label: 'Pending', color: CAL_COLORS.pending },
  { label: 'Missed', color: CAL_COLORS.missed },
];

/**
 * Map a backend calendar event into a FullCalendar event object.
 */
export function toFcEvent(ev) {
  const color = eventColor(ev);
  const prefix = ev.type === 'study' ? '📘' : `R${ev.revision_number}`;
  return {
    id: ev.key,
    title: `${prefix} ${ev.topic_name}`,
    start: ev.date,
    allDay: true,
    backgroundColor: color,
    borderColor: color,
    extendedProps: ev,
  };
}
