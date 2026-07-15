import { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCheck,
  XCircle,
  Flame,
  Trophy,
  Gauge,
  BarChart3,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '@/components/common/PageHeader';
import Skeleton from '@/components/common/Skeleton';
import EmptyState from '@/components/common/EmptyState';
import StatCard from '@/components/dashboard/StatCard';
import ChartCard from '@/components/statistics/ChartCard';
import SubjectBarChart from '@/components/statistics/SubjectBarChart';
import SuccessDonut from '@/components/statistics/SuccessDonut';
import MonthlyChart from '@/components/statistics/MonthlyChart';
import WeeklyChart from '@/components/statistics/WeeklyChart';
import Heatmap from '@/components/statistics/Heatmap';
import { statisticsApi } from '@/api/statistics';

export default function Statistics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    statisticsApi
      .get()
      .then(setData)
      .catch(() => {
        setError(true);
        toast.error('Failed to load statistics');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <PageHeader title="Statistics" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-72" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <>
        <PageHeader title="Statistics" />
        <EmptyState icon={BarChart3} title="Couldn’t load statistics" description="Please try again later." />
      </>
    );
  }

  const { summary, topics_per_subject, success, monthly, heatmap, weekly_study } = data;

  return (
    <div>
      <PageHeader title="Statistics" subtitle="Your revision performance at a glance." />

      {/* Summary tiles */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={BookOpen} label="Topics studied" value={summary.topics_studied} tone="primary" index={0} />
        <StatCard icon={CheckCheck} label="Revisions done" value={summary.revisions_completed} tone="accent" index={1} />
        <StatCard icon={XCircle} label="Missed" value={summary.revisions_missed} tone="danger" index={2} />
        <StatCard icon={Gauge} label="Completion rate" value={summary.avg_completion_rate} suffix="%" tone="primary" index={3} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard icon={Flame} label="Current streak" value={summary.current_streak} suffix="d" tone="warning" index={0} />
        <StatCard icon={Trophy} label="Longest streak" value={summary.longest_streak} suffix="d" tone="accent" index={1} />
        <StatCard icon={BarChart3} label="Avg topics / week" value={summary.avg_topics_per_week} tone="primary" index={2} />
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Revision success rate" subtitle="Completed vs missed / skipped / pending">
          <SuccessDonut success={success} />
        </ChartCard>

        <ChartCard title="Topics per subject">
          {topics_per_subject.length ? (
            <SubjectBarChart data={topics_per_subject} />
          ) : (
            <p className="py-16 text-center text-sm text-slate-400">No subjects yet.</p>
          )}
        </ChartCard>

        <ChartCard title="Monthly progress" subtitle="Completed vs missed by month">
          <MonthlyChart data={monthly} />
        </ChartCard>

        <ChartCard title="This week" subtitle="Revisions completed per day">
          <WeeklyChart data={weekly_study} />
        </ChartCard>
      </div>

      <ChartCard
        title="Activity heatmap"
        subtitle="Completed revisions over the last 6 months"
        className="mt-6"
      >
        <Heatmap data={heatmap} />
      </ChartCard>
    </div>
  );
}
