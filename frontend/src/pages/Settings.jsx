import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Sun, Moon, Download, Upload, Trash2, Save } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import SettingsSection from '@/components/settings/SettingsSection';
import PatternManager from '@/components/settings/PatternManager';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import Spinner from '@/components/common/Spinner';
import { useAuthStore } from '@/lib/authStore';
import { useThemeStore } from '@/lib/themeStore';
import { usersApi } from '@/api/users';
import { dataApi } from '@/api/data';

export default function Settings() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useAuthStore((s) => s.logout);
  const { theme, setTheme } = useThemeStore();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [notifTime, setNotifTime] = useState((user?.notification_time || '08:00:00').slice(0, 5));
  const [savingProfile, setSavingProfile] = useState(false);
  const [importing, setImporting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const fileRef = useRef(null);

  const saveProfile = async () => {
    setSavingProfile(true);
    try {
      const updated = await usersApi.updateMe({
        full_name: fullName,
        notification_time: `${notifTime}:00`,
      });
      setUser(updated);
      toast.success('Profile saved');
    } catch {
      toast.error('Failed to save');
    } finally {
      setSavingProfile(false);
    }
  };

  const changeTheme = async (next) => {
    setTheme(next);
    try {
      const updated = await usersApi.updateMe({ theme: next });
      setUser(updated);
    } catch {
      /* theme still applies locally */
    }
  };

  const onExport = async () => {
    try {
      await dataApi.exportCsv();
      toast.success('Export downloaded');
    } catch {
      toast.error('Export failed');
    }
  };

  const onImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const res = await dataApi.importCsv(file);
      toast.success(`Imported ${res.created} topic${res.created !== 1 ? 's' : ''}`);
      if (res.errors?.length) toast.error(`${res.errors.length} row(s) skipped`);
    } catch {
      toast.error('Import failed');
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const deleteAccount = async () => {
    await usersApi.deleteMe();
    toast.success('Account deleted');
    logout();
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Settings" subtitle="Manage your account, preferences, and data." />

      <div className="space-y-6">
        {/* Profile */}
        <SettingsSection title="Profile" description="Your name and email.">
          <div className="space-y-4">
            <div>
              <label className="label">Full name</label>
              <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input opacity-60" value={user?.email || ''} disabled />
            </div>
            <button onClick={saveProfile} disabled={savingProfile} className="btn-primary">
              {savingProfile ? <Spinner /> : <Save size={16} />} Save profile
            </button>
          </div>
        </SettingsSection>

        {/* Appearance */}
        <SettingsSection title="Appearance" description="Choose your theme.">
          <div className="grid grid-cols-2 gap-3 sm:max-w-xs">
            {[
              { key: 'light', label: 'Light', icon: Sun },
              { key: 'dark', label: 'Dark', icon: Moon },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => changeTheme(key)}
                className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                  theme === key
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-slate-200 text-slate-500 dark:border-slate-700'
                }`}
              >
                <Icon size={16} /> {label}
              </button>
            ))}
          </div>
        </SettingsSection>

        {/* Notifications */}
        <SettingsSection title="Notifications" description="When to remind you each day.">
          <div className="sm:max-w-xs">
            <label className="label">Daily reminder time</label>
            <input
              type="time"
              className="input"
              value={notifTime}
              onChange={(e) => setNotifTime(e.target.value)}
            />
            <button onClick={saveProfile} disabled={savingProfile} className="btn-ghost mt-3">
              Save time
            </button>
          </div>
        </SettingsSection>

        {/* Patterns */}
        <SettingsSection
          title="Revision patterns"
          description="Reusable schedules. The default is offered first when creating topics."
        >
          <PatternManager />
        </SettingsSection>

        {/* Data */}
        <SettingsSection title="Data" description="Export or import your topics as CSV.">
          <div className="flex flex-wrap gap-3">
            <button onClick={onExport} className="btn-ghost border border-slate-200 dark:border-slate-700">
              <Download size={16} /> Export CSV
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              disabled={importing}
              className="btn-ghost border border-slate-200 dark:border-slate-700"
            >
              {importing ? <Spinner /> : <Upload size={16} />} Import CSV
            </button>
            <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={onImport} />
          </div>
        </SettingsSection>

        {/* Danger zone */}
        <SettingsSection title="Danger zone" description="Irreversible actions.">
          <button onClick={() => setDeleteOpen(true)} className="btn-danger">
            <Trash2 size={16} /> Delete account
          </button>
        </SettingsSection>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={deleteAccount}
        title="Delete your account?"
        message="This permanently removes your account, subjects, topics, and all revision history. This cannot be undone."
        confirmLabel="Delete forever"
      />
    </div>
  );
}
