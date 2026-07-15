import { useCallback, useEffect, useState } from 'react';
import { Plus, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '@/components/common/PageHeader';
import EmptyState from '@/components/common/EmptyState';
import Skeleton from '@/components/common/Skeleton';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import TopicCard from '@/components/topics/TopicCard';
import TopicFilters from '@/components/topics/TopicFilters';
import TopicFormModal from '@/components/topics/TopicFormModal';
import { topicsApi } from '@/api/topics';
import { subjectsApi } from '@/api/subjects';
import { useDebounce } from '@/hooks/useDebounce';

const EMPTY_FILTERS = { q: '', subject_id: '', difficulty: '', status: '' };

export default function Topics() {
  const [topics, setTopics] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const debouncedQ = useDebounce(filters.q, 350);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (debouncedQ) params.q = debouncedQ;
      if (filters.subject_id) params.subject_id = filters.subject_id;
      if (filters.difficulty) params.difficulty = filters.difficulty;
      if (filters.status) params.status = filters.status;
      setTopics(await topicsApi.list(params));
    } catch {
      toast.error('Failed to load topics');
    } finally {
      setLoading(false);
    }
  }, [debouncedQ, filters.subject_id, filters.difficulty, filters.status]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    subjectsApi.list().then(setSubjects).catch(() => {});
  }, []);

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (t) => {
    setEditing(t);
    setFormOpen(true);
  };

  const toggle = async (topic, field) => {
    // optimistic
    setTopics((list) =>
      list.map((t) => (t.id === topic.id ? { ...t, [field]: !t[field] } : t))
    );
    try {
      await topicsApi.update(topic.id, { [field]: !topic[field] });
    } catch {
      toast.error('Update failed');
      load();
    }
  };

  const confirmDelete = async () => {
    await topicsApi.remove(deleting.id);
    toast.success('Topic deleted');
    setTopics((list) => list.filter((t) => t.id !== deleting.id));
  };

  const noResults = !loading && topics.length === 0;
  const filtered = filters.q || filters.subject_id || filters.difficulty || filters.status;

  return (
    <div>
      <PageHeader
        title="Topics"
        subtitle="Every topic auto-schedules its 1-4-7 revisions."
        action={
          <button onClick={openNew} className="btn-primary">
            <Plus size={18} /> Add topic
          </button>
        }
      />

      <TopicFilters
        filters={filters}
        subjects={subjects}
        onChange={setFilters}
        onClear={() => setFilters(EMPTY_FILTERS)}
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      ) : noResults ? (
        <EmptyState
          icon={BookOpen}
          title={filtered ? 'No topics match your filters' : 'No topics yet'}
          description={
            filtered
              ? 'Try adjusting your search or filters.'
              : 'Add your first topic and we’ll schedule its revisions automatically.'
          }
          action={
            !filtered && (
              <button onClick={openNew} className="btn-primary">
                <Plus size={18} /> Add topic
              </button>
            )
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic, i) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              index={i}
              onEdit={openEdit}
              onDelete={setDeleting}
              onTogglePin={(t) => toggle(t, 'is_pinned')}
              onToggleFav={(t) => toggle(t, 'is_favorite')}
            />
          ))}
        </div>
      )}

      <TopicFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        topic={editing}
        onSaved={load}
      />

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title="Delete topic?"
        message={`"${deleting?.name}" and all its revisions will be permanently removed.`}
      />
    </div>
  );
}
