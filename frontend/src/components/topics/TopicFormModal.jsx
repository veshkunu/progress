import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import Modal from '@/components/common/Modal';
import FormField from '@/components/common/FormField';
import Spinner from '@/components/common/Spinner';
import { topicsApi } from '@/api/topics';
import { subjectsApi } from '@/api/subjects';
import { patternsApi } from '@/api/patterns';

const DIFFICULTY_DEFAULTS = {
  easy: [1, 4, 7],
  medium: [1, 4, 7, 15],
  hard: [1, 4, 7, 15, 30, 60],
};

export default function TopicFormModal({ open, onClose, topic, onSaved }) {
  const editing = !!topic;
  const [subjects, setSubjects] = useState([]);
  const [patterns, setPatterns] = useState([]);
  const [patternMode, setPatternMode] = useState('difficulty'); // difficulty | saved | custom
  const [savedId, setSavedId] = useState('');
  const [customText, setCustomText] = useState('1, 4, 7');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: '',
      subject_id: '',
      study_date: format(new Date(), 'yyyy-MM-dd'),
      difficulty: 'easy',
      notes: '',
    },
  });

  const difficulty = watch('difficulty');

  useEffect(() => {
    if (!open) return;
    subjectsApi.list().then(setSubjects).catch(() => {});
    patternsApi.list().then(setPatterns).catch(() => {});
    reset({
      name: topic?.name || '',
      subject_id: topic?.subject?.id || '',
      study_date: topic?.study_date || format(new Date(), 'yyyy-MM-dd'),
      difficulty: topic?.difficulty || 'easy',
      notes: topic?.notes || '',
    });
    setPatternMode('difficulty');
    setSavedId('');
    setCustomText((topic?.pattern || [1, 4, 7]).join(', '));
  }, [open, topic, reset]);

  // Preview of the offsets that will be used
  const activePattern = () => {
    if (patternMode === 'saved') {
      const p = patterns.find((x) => x.id === Number(savedId));
      return p?.offsets || null;
    }
    if (patternMode === 'custom') {
      return customText
        .split(',')
        .map((s) => parseInt(s.trim(), 10))
        .filter((n) => Number.isFinite(n) && n > 0);
    }
    return DIFFICULTY_DEFAULTS[difficulty];
  };

  const onSubmit = async (values) => {
    const payload = {
      name: values.name,
      subject_id: values.subject_id ? Number(values.subject_id) : null,
      study_date: values.study_date,
      difficulty: values.difficulty,
      notes: values.notes || null,
      // Send explicit pattern only when not using the difficulty default
      pattern: patternMode === 'difficulty' ? null : activePattern(),
    };
    if (patternMode !== 'difficulty' && (!payload.pattern || payload.pattern.length === 0)) {
      toast.error('Enter at least one valid revision offset');
      return;
    }
    try {
      const saved = editing
        ? await topicsApi.update(topic.id, payload)
        : await topicsApi.create(payload);
      toast.success(editing ? 'Topic updated' : 'Topic created — revisions scheduled');
      onSaved(saved);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to save topic');
    }
  };

  const preview = activePattern() || [];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit topic' : 'New topic'}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          label="Topic name"
          placeholder="e.g. Normalization"
          error={errors.name?.message}
          {...register('name', { required: 'Name is required' })}
        />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Subject</label>
            <select className="input" {...register('subject_id')}>
              <option value="">No subject</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <FormField
            label="Study date"
            type="date"
            error={errors.study_date?.message}
            {...register('study_date', { required: 'Study date is required' })}
          />
        </div>

        <div>
          <label className="label">Difficulty</label>
          <div className="grid grid-cols-3 gap-2">
            {['easy', 'medium', 'hard'].map((d) => (
              <label
                key={d}
                className={`cursor-pointer rounded-xl border px-3 py-2 text-center text-sm font-medium capitalize transition ${
                  difficulty === d
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-slate-200 text-slate-500 dark:border-slate-700'
                }`}
              >
                <input type="radio" value={d} className="sr-only" {...register('difficulty')} />
                {d}
              </label>
            ))}
          </div>
        </div>

        {/* Revision pattern */}
        <div>
          <label className="label">Revision pattern</label>
          <div className="flex flex-wrap gap-2">
            {[
              { k: 'difficulty', label: 'By difficulty' },
              { k: 'saved', label: 'Saved pattern' },
              { k: 'custom', label: 'Custom' },
            ].map((opt) => (
              <button
                key={opt.k}
                type="button"
                onClick={() => setPatternMode(opt.k)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  patternMode === opt.k
                    ? 'bg-primary text-white'
                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {patternMode === 'saved' && (
            <select
              className="input mt-2"
              value={savedId}
              onChange={(e) => setSavedId(e.target.value)}
            >
              <option value="">Select a pattern…</option>
              {patterns.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.offsets.join('-')})
                </option>
              ))}
            </select>
          )}

          {patternMode === 'custom' && (
            <input
              className="input mt-2"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Comma-separated days, e.g. 1, 3, 7, 15"
            />
          )}

          {preview.length > 0 && (
            <p className="mt-2 text-xs text-slate-400">
              Revisions on day {preview.join(', ')} after study
              {' '}({preview.length} revisions)
            </p>
          )}
        </div>

        <div>
          <label className="label">Notes</label>
          <textarea
            rows={3}
            className="input resize-none"
            placeholder="Key points, formulas, links… (markdown supported)"
            {...register('notes')}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting ? <Spinner /> : editing ? 'Save changes' : 'Create topic'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
