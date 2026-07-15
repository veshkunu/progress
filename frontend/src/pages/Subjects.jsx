import { useEffect, useState } from 'react';
import { Plus, Layers } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '@/components/common/PageHeader';
import EmptyState from '@/components/common/EmptyState';
import Skeleton from '@/components/common/Skeleton';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import SubjectCard from '@/components/subjects/SubjectCard';
import SubjectFormModal from '@/components/subjects/SubjectFormModal';
import { subjectsApi } from '@/api/subjects';

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const load = async () => {
    try {
      setSubjects(await subjectsApi.list());
    } catch {
      toast.error('Failed to load subjects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (subject) => {
    setEditing(subject);
    setFormOpen(true);
  };
  const confirmDelete = async () => {
    await subjectsApi.remove(deleting.id);
    toast.success('Subject deleted');
    setSubjects((s) => s.filter((x) => x.id !== deleting.id));
  };

  return (
    <div>
      <PageHeader
        title="Subjects"
        subtitle="Organize your topics into subjects."
        action={
          <button onClick={openNew} className="btn-primary">
            <Plus size={18} /> New subject
          </button>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : subjects.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No subjects yet"
          description="Create your first subject to start grouping topics."
          action={
            <button onClick={openNew} className="btn-primary">
              <Plus size={18} /> New subject
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject, i) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              index={i}
              onEdit={openEdit}
              onDelete={setDeleting}
            />
          ))}
        </div>
      )}

      <SubjectFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        subject={editing}
        onSaved={load}
      />

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title="Delete subject?"
        message={`"${deleting?.name}" and its topic links will be removed. Topics stay but lose this subject.`}
      />
    </div>
  );
}
