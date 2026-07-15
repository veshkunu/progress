import { useMemo } from 'react';
import { addDays, format, startOfWeek, eachDayOfInterval, subDays } from 'date-fns';

const DAYS = 182;

// Count -> color bucket (GitHub style, using the accent green).
function levelColor(count) {
  if (!count) return 'bg-slate-100 dark:bg-slate-800';
  if (count === 1) return 'bg-accent/30';
  if (count === 2) return 'bg-accent/50';
  if (count === 3) return 'bg-accent/70';
  return 'bg-accent';
}

export default function Heatmap({ data }) {
  const counts = useMemo(() => {
    const map = {};
    data.forEach((d) => (map[d.date] = d.count));
    return map;
  }, [data]);

  const { weeks, monthLabels } = useMemo(() => {
    const today = new Date();
    const start = startOfWeek(subDays(today, DAYS), { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start, end: today });

    // group into columns of 7 (weeks)
    const cols = [];
    for (let i = 0; i < days.length; i += 7) {
      cols.push(days.slice(i, i + 7));
    }

    // month labels per column (first week of a new month)
    const labels = cols.map((col, i) => {
      const first = col[0];
      const prev = cols[i - 1]?.[0];
      if (!prev || first.getMonth() !== prev.getMonth()) return format(first, 'MMM');
      return '';
    });

    return { weeks: cols, monthLabels: labels };
  }, []);

  return (
    <div className="overflow-x-auto">
      <div className="inline-block min-w-full">
        {/* month labels */}
        <div className="mb-1 flex gap-1 pl-1 text-[10px] text-slate-400">
          {monthLabels.map((m, i) => (
            <div key={i} className="w-3">
              {m}
            </div>
          ))}
        </div>
        <div className="flex gap-1">
          {weeks.map((week, i) => (
            <div key={i} className="flex flex-col gap-1">
              {week.map((day) => {
                const key = format(day, 'yyyy-MM-dd');
                const count = counts[key] || 0;
                return (
                  <div
                    key={key}
                    title={`${count} on ${format(day, 'MMM d, yyyy')}`}
                    className={`h-3 w-3 rounded-sm ${levelColor(count)}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
        {/* legend */}
        <div className="mt-3 flex items-center justify-end gap-1 text-[10px] text-slate-400">
          Less
          <span className="h-3 w-3 rounded-sm bg-slate-100 dark:bg-slate-800" />
          <span className="h-3 w-3 rounded-sm bg-accent/30" />
          <span className="h-3 w-3 rounded-sm bg-accent/50" />
          <span className="h-3 w-3 rounded-sm bg-accent/70" />
          <span className="h-3 w-3 rounded-sm bg-accent" />
          More
        </div>
      </div>
    </div>
  );
}
