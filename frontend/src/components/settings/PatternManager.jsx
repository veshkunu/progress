import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Star, Check } from 'lucide-react';
import Spinner from '@/components/common/Spinner';
import { patternsApi } from '@/api/patterns';

export default function PatternManager() {
  const [patterns, setPatterns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [offsets, setOffsets] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setPatterns(await patternsApi.list());
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    const nums = offsets
      .split(',')
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (!name.trim() || nums.length === 0) {
      toast.error('Enter a name and valid offsets');
      return;
    }
    setSaving(true);
    try {
      await patternsApi.create({ name: name.trim(), offsets: nums, is_default: false });
      setName('');
      setOffsets('');
      toast.success('Pattern added');
      load();
    } catch {
      toast.error('Failed to add pattern');
    } finally {
      setSaving(false);
    }
  };

  const setDefault = async (p) => {
    await patternsApi.update(p.id, { is_default: true });
    load();
  };

  const remove = async (p) => {
    await patternsApi.remove(p.id);
    setPatterns((list) => list.filter((x) => x.id !== p.id));
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-4">
      <ul className="space-y-2">
        {patterns.map((p) => (
          <li
            key={p.id}
            className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-700"
          >
            <div>
              <p className="flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-100">
                {p.name}
                {p.is_default && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    Default
                  </span>
                )}
              </p>
              <p className="text-xs text-slate-400">Days: {p.offsets.join(', ')}</p>
            </div>
            <div className="flex gap-1">
              {!p.is_default && (
                <button
                  onClick={() => setDefault(p)}
                  className="btn-ghost p-1.5 text-slate-400"
                  title="Set as default"
                >
                  <Star size={15} />
                </button>
              )}
              <button onClick={() => remove(p)} className="btn-ghost p-1.5 text-danger" title="Delete">
                <Trash2 size={15} />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Pattern name"
          className="input flex-1"
        />
        <input
          value={offsets}
          onChange={(e) => setOffsets(e.target.value)}
          placeholder="e.g. 1, 3, 7, 15"
          className="input flex-1"
        />
        <button onClick={add} disabled={saving} className="btn-primary">
          {saving ? <Spinner /> : <Plus size={16} />} Add
        </button>
      </div>
    </div>
  );
}
