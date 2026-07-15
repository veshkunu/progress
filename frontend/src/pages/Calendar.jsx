import { useCallback, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import PageHeader from '@/components/common/PageHeader';
import EventModal from '@/components/calendar/EventModal';
import { calendarApi } from '@/api/calendar';
import { LEGEND, toFcEvent } from '@/utils/calendar';

export default function Calendar() {
  const [events, setEvents] = useState([]);
  const [selected, setSelected] = useState(null);

  // FullCalendar calls this whenever the visible range changes (month nav).
  const handleDates = useCallback(async (info) => {
    try {
      const start = format(info.start, 'yyyy-MM-dd');
      const end = format(info.end, 'yyyy-MM-dd');
      const data = await calendarApi.getRange(start, end);
      setEvents(data.map(toFcEvent));
    } catch {
      toast.error('Failed to load calendar');
    }
  }, []);

  return (
    <div>
      <PageHeader
        title="Calendar"
        subtitle="Your study sessions and scheduled revisions at a glance."
      />

      {/* Legend */}
      <div className="mb-4 flex flex-wrap gap-4">
        {LEGEND.map((l) => (
          <div key={l.label} className="flex items-center gap-2 text-sm text-slate-500">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: l.color }} />
            {l.label}
          </div>
        ))}
      </div>

      <div className="card p-4 sm:p-6">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{ left: 'prev,next today', center: 'title', right: '' }}
          height="auto"
          fixedWeekCount={false}
          dayMaxEvents={3}
          events={events}
          datesSet={handleDates}
          eventClick={(info) => {
            info.jsEvent.preventDefault();
            setSelected(info.event.extendedProps);
          }}
          eventDisplay="block"
          displayEventTime={false}
        />
      </div>

      <EventModal event={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
