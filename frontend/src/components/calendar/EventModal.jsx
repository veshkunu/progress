import { useNavigate } from 'react-router-dom';
import { BookOpen, Repeat, StickyNote, ArrowRight } from 'lucide-react';
import Modal from '@/components/common/Modal';
import { prettyDate, statusStyles, ordinal } from '@/utils/format';
import { eventColor } from '@/utils/calendar';

export default function EventModal({ event, onClose }) {
  const navigate = useNavigate();
  const open = !!event;
  const isStudy = event?.type === 'study';
  const status = event?.status && statusStyles[event.status];

  return (
    <Modal open={open} onClose={onClose} title={isStudy ? 'Study session' : 'Revision'}>
      {event && (
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <span
              className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl text-white"
              style={{ backgroundColor: eventColor(event) }}
            >
              {isStudy ? <BookOpen size={18} /> : <Repeat size={18} />}
            </span>
            <div className="min-w-0">
              <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                {event.topic_name}
              </h4>
              <p className="text-sm text-slate-500">{prettyDate(event.date)}</p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 text-sm">
            {event.subject_name && (
              <div>
                <dt className="text-slate-400">Subject</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: event.subject_color }}
                  />
                  {event.subject_name}
                </dd>
              </div>
            )}
            {!isStudy && (
              <>
                <div>
                  <dt className="text-slate-400">Revision</dt>
                  <dd className="mt-0.5 font-medium text-slate-700 dark:text-slate-200">
                    {ordinal(event.revision_number)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Status</dt>
                  <dd className="mt-0.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${status?.chip}`}>
                      {status?.label}
                    </span>
                  </dd>
                </div>
              </>
            )}
          </dl>

          {event.notes && (
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
              <p className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <StickyNote size={13} /> Notes
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300">{event.notes}</p>
            </div>
          )}

          <button
            onClick={() => navigate(`/app/topics/${event.topic_id}`)}
            className="btn-ghost w-full justify-between"
          >
            View topic <ArrowRight size={16} />
          </button>
        </div>
      )}
    </Modal>
  );
}
