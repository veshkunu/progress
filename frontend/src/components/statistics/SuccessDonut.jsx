import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = {
  Completed: '#10B981',
  Missed: '#EF4444',
  Skipped: '#94A3B8',
  Pending: '#F59E0B',
};

export default function SuccessDonut({ success }) {
  const data = [
    { name: 'Completed', value: success.completed },
    { name: 'Missed', value: success.missed },
    { name: 'Skipped', value: success.skipped },
    { name: 'Pending', value: success.pending },
  ].filter((d) => d.value > 0);

  const total = data.reduce((s, d) => s + d.value, 0);

  if (total === 0) {
    return <p className="py-16 text-center text-sm text-slate-400">No revisions yet.</p>;
  }

  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={62}
            outerRadius={90}
            paddingAngle={2}
            stroke="none"
          >
            {data.map((d) => (
              <Cell key={d.name} fill={COLORS[d.name]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ borderRadius: 12, border: 'none', fontSize: 13 }}
          />
        </PieChart>
      </ResponsiveContainer>
      {/* Center label */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-slate-900 dark:text-white">{success.rate}%</span>
        <span className="text-xs text-slate-400">success</span>
      </div>
      {/* Legend */}
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {data.map((d) => (
          <span key={d.name} className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[d.name] }} />
            {d.name} ({d.value})
          </span>
        ))}
      </div>
    </div>
  );
}
