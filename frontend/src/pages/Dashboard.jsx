import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Flame,
  BookOpen,
  CheckCheck,
  Target,
  CalendarCheck,
  Sparkles,
} from 'lucide-react';
import { useDashboard } from '@/hooks/useDashboard';
import { revisionsApi } from '@/api/revisions';
import { prettyDate } from '@/utils/format';
import StatCard from '@/components/dashboard/StatCard';
import TodayRevisionCard from '@/components/dashboard/TodayRevisionCard';
import UpcomingList from '@/components/dashboard/UpcomingList';
import RecentActivity from '@/components/dashboard/RecentActivity';
import DashboardSkeleton from '@/components/dashboard/DashboardSkeleton';
import EmptyState from '@/components/common/EmptyState';

export default function Dashboard() {
  const { data, loading, error, refetch } = useDashboard();
  const navigate = useNavigate();

  if (loading) return <DashboardSkeleton />;

  if (error) {
    return (
      <EmptyState
        icon={Sparkles}
        title="Couldn’t load your dashboard"
        description="Check your connection and try again."
        action={
          <button onClick={refetch} className="btn-primary">
            Retry
          </button>
        }
      />
    );
  }

  const { greeting, user_name, date, stats, today, upcoming, recent_activity } = data;
  const firstName = user_name?.split(' ')[0];

  const complete = async (id) => {
    await revisionsApi.complete(id);
    toast.success('Revision completed 🎉');
    refetch();
  };
  const skip = async (id) => {
    await revisionsApi.skip(id);
    toast('Revision skipped');
    refetch();
  };
  const start = (item) => navigate(`/app/topics/${item.topic_id}`);

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {greeting}{firstName ? `, ${firstName}` : ''} 👋
        </h1>
        <p className="mt-1 text-slate-500">{prettyDate(date)}</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Flame} label="Current streak" value={stats.current_streak} suffix="d" tone="warning" index={0} />
        <StatCard icon={BookOpen} label="Topics studied" value={stats.topics_studied} tone="primary" index={1} />
        <StatCard icon={CheckCheck} label="Revisions done" value={stats.revisions_completed} tone="accent" index={2} />
        <StatCard icon={Target} label="Today’s completion" value={stats.completion_rate} suffix="%" tone="primary" index={3} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Today's revisions */}
        <section className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Revise today
              {today.length > 0 && (
                <span className="ml-2 rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-semibold text-primary">
                  {stats.pending_today} pending
                </span>
              )}
            </h2>
          </div>

          {today.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="All clear for today 🎉"
              description="No revisions due. Add a topic to schedule your next 1-4-7 cycle."
              action={
                <button onClick={() => navigate('/app/topics')} className="btn-primary">
                  Add a topic
                </button>
              }
            />
          ) : (
            today.map((item, i) => (
              <TodayRevisionCard
                key={item.id}
                item={item}
                index={i}
                onComplete={complete}
                onSkip={skip}
                onStart={start}
              />
            ))
          )}
        </section>

        {/* Side column */}
        <div className="space-y-6">
          <UpcomingList items={upcoming} />
          <RecentActivity items={recent_activity} />
        </div>
      </div>
    </div>
  );
}
