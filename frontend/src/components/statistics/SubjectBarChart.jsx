import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const tick = { fill: '#94A3B8', fontSize: 12 };

export default function SubjectBarChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
        <XAxis type="number" allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
        <YAxis
          type="category"
          dataKey="subject"
          tick={tick}
          axisLine={false}
          tickLine={false}
          width={90}
        />
        <Tooltip
          cursor={{ fill: 'rgba(148,163,184,0.1)' }}
          contentStyle={{
            borderRadius: 12,
            border: 'none',
            boxShadow: '0 8px 24px -12px rgba(0,0,0,0.2)',
            fontSize: 13,
          }}
        />
        <Bar dataKey="count" name="Topics" radius={[0, 6, 6, 0]} barSize={18}>
          {data.map((d) => (
            <Cell key={d.subject} fill={d.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
