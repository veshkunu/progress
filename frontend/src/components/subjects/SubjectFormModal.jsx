import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import Modal from '@/components/common/Modal';
import FormField from '@/components/common/FormField';
import Spinner from '@/components/common/Spinner';
import { subjectsApi } from '@/api/subjects';

const SWATCHES = [
  '#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#3B82F6',
  '#8B5CF6', '#EC4899', '#14B8A6', '#F97316', '#64748B',
];

export default function SubjectFormModal({ open, onClose, subject, onSaved }) {
  const editing = !!subject;
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { name: '', color: '#4F46E5', description: '' } });

  useEffect(() => {
    if (open) {
      reset({
        name: subject?.name || '',
        color: subject?.color || '#4F46E5',
        description: subject?.description || '',
      });
    }
  }, [open, subject, reset]);

  const color = watch('color');

  const onSubmit = async (values) => {
    try {
      const saved = editing
        ? await subjectsApi.update(subject.id, values)
        : await subjectsApi.create(values);
      toast.success(editing ? 'Subject updated' : 'Subject created');
      onSaved(saved);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to save subject');
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit subject' : 'New subject'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          label="Name"
          placeholder="e.g. Operating Systems"
          error={errors.name?.message}
          {...register('name', { required: 'Name is required' })}
        />

        <div>
          <label className="label">Color</label>
          <div className="flex flex-wrap gap-2">
            {SWATCHES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setValue('color', c)}
                className={`h-8 w-8 rounded-full transition ${
                  color === c ? 'ring-2 ring-offset-2 ring-slate-400' : ''
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Pick ${c}`}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="label">Description</label>
          <textarea
            rows={3}
            className="input resize-none"
            placeholder="Optional notes about this subject"
            {...register('description')}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting ? <Spinner /> : editing ? 'Save changes' : 'Create subject'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
