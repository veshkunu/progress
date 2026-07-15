import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Bell, CheckCircle2, AlertTriangle, Info, Flame } from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';

const TONE_ICON = {
  success: { icon: CheckCircle2, cls: 'text-accent bg-accent/10' },
  warning: { icon: AlertTriangle, cls: 'text-warning bg-warning/10' },
  info: { icon: Info, cls: 'text-primary bg-primary/10' },
};
const KIND_ICON = { streak: Flame };

export default function NotificationBell() {
  const { data } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Surface the top reminder as a toast once per day.
  useEffect(() => {
    if (!data?.notifications?.length) return;
    const top = data.notifications[0];
    const key = `rev147-notif-${data.date}`;
    if (top.tone === 'warning' && !localStorage.getItem(key)) {
      toast(top.body, { icon: '🔔' });
      localStorage.setItem(key, '1');
    }
  }, [data]);

  const notes = data?.notifications || [];
  const count = data?.pending_today || 0;

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="btn-ghost relative p-2" aria-label="Notifications">
        <Bell size={18} />
        {count > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
            {count}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute right-0 mt-2 w-80 overflow-hidden rounded-card border border-slate-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Notifications</p>
            </div>
            {notes.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-slate-400">You're all caught up.</p>
            ) : (
              <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
                {notes.map((n) => {
                  const tone = TONE_ICON[n.tone] || TONE_ICON.info;
                  const Icon = KIND_ICON[n.kind] || tone.icon;
                  return (
                    <li key={n.id} className="flex gap-3 px-4 py-3">
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${tone.cls}`}>
                        <Icon size={16} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-white">{n.title}</p>
                        <p className="text-xs text-slate-500">{n.body}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
