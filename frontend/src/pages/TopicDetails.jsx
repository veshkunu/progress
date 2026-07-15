import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Pencil, Trash2, Pin, Star } from 'lucide-react';
import Skeleton from '@/components/common/Skeleton';
import EmptyState from '@/components/common/EmptyState';
import ProgressBar from '@/components/common/ProgressBar';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import RevisionTimeline from '@/components/topics/RevisionTimeline';
import TopicFormModal from '@/components/topics/TopicFormModal';
import { topicsApi } from '@/api/topics';
import { revisionsApi } from '@/api/revisions';
import { difficultyStyles, prettyDate } from '@/utils/format';

export default function TopicDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const load = async () => {
    try {
      setTopic(await topicsApi.get(id));
    } catch {
      setTopic(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const complete = async (rid) => {
    await revisionsApi.complete(rid);
    toast.success('Revision completed 🎉');
    load();
  };
  const skip = async (rid) => {
    await revisionsApi.skip(rid);
    toast('Revision skipped');
    load();
  };
  const toggle = async (field) => {
    setTopic((t) => ({ ...t, [field]: !t[field] }));
    await topicsApi.update(id, { [field]: !topic[field] });
  };
  const confirmDelete = async () => {
    await topicsApi.remove(id);
    toast.success('Topic deleted');
    navigate('/app/topics');
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-40" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!topic) {
    return (
      <EmptyState
        title="Topic not found"
        description="It may have been deleted."
        action={
          <button onClick={() => navigate('/app/topics')} className="btn-primary">
            Back to topics
          </button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/app/topics')}
        className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
      >
        <ArrowLeft size={16} /> Topics
      </button>

      {/* Header card */}
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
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
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {topic.name}
            </h1>
            <p className="mt-1 text-sm text-slate-500">Studied {prettyDate(topic.study_date)}</p>
          </div>

          <div className="flex gap-1">
            <button onClick={() => toggle('is_favorite')} className={`btn-ghost p-2 ${topic.is_favorite ? 'text-warning' : 'text-slate-400'}`}>
              <Star size={18} fill={topic.is_favorite ? 'currentColor' : 'none'} />
            </button>
            <button onClick={() => toggle('is_pinned')} className={`btn-ghost p-2 ${topic.is_pinned ? 'text-primary' : 'text-slate-400'}`}>
              <Pin size={18} fill={topic.is_pinned ? 'currentColor' : 'none'} />
            </button>
            <button onClick={() => setEditOpen(true)} className="btn-ghost p-2">
              <Pencil size={18} />
            </button>
            <button onClick={() => setDeleteOpen(true)} className="btn-ghost p-2 text-danger">
              <Trash2 size={18} />
            </button>
          </div>
        </div>

        {/* Progress */}
        <div className="mt-6">
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <span className="text-slate-500">
              {topic.progress.completed} of {topic.progress.total} revisions done
            </span>
            <span className="font-semibold text-accent">{topic.progress.percent}%</span>
          </div>
          <ProgressBar percent={topic.progress.percent} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Timeline */}
        <div className="card p-6 lg:col-span-2">
          <h2 className="mb-6 text-lg font-bold text-slate-900 dark:text-white">Revision timeline</h2>
          <RevisionTimeline
            studyDate={topic.study_date}
            revisions={topic.revisions}
            onComplete={complete}
            onSkip={skip}
          />
        </div>

        {/* Notes */}
        <div className="card h-fit p-6">
          <h2 className="mb-3 text-lg font-bold text-slate-900 dark:text-white">Notes</h2>
          {topic.notes ? (
            <p className="whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">
              {topic.notes}
            </p>
          ) : (
            <p className="text-sm text-slate-400">No notes for this topic.</p>
          )}
        </div>
      </div>

      <TopicFormModal open={editOpen} onClose={() => setEditOpen(false)} topic={topic} onSaved={load} />
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Delete topic?"
        message={`"${topic.name}" and all its revisions will be permanently removed.`}
      />
    </div>
  );
}
