import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { FiArrowLeft, FiArrowRight, FiCalendar, FiClock, FiMapPin, FiTag, FiX } from 'react-icons/fi';
import { useSearchParams } from 'react-router-dom';
import Breadcrum from '../Components/Common/Breadcrum';
import LatestEvents from '../Components/Home/LatestEvents';
import { calendarSchedule } from '../Data/eventCalendarSchedule';
import '../Styles/eventCalendar.css';

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:5000';
const TIME_ZONE = 'Asia/Kolkata';
const monthFormatter = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: TIME_ZONE });
const dateKey = (date) => {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date).reduce((values, part) => ({ ...values, [part.type]: part.value }), {});
  return `${parts.year}-${parts.month}-${parts.day}`;
};

function EventCalendarPage() {
  const [searchParams] = useSearchParams();
  const today = new Date();
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    (async () => {
      try {
        const firstPage = await axios.get(`${API_URL}/api/events/get-all-events`, {
          signal: controller.signal,
          params: { page: 1, limit: 100, scope: 'events', sort: 'date-desc', activeOnly: 'true' },
        });
        const pageCount = firstPage.data.pagination?.totalPages || 1;
        const remainingPages = await Promise.all(Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) =>
          axios.get(`${API_URL}/api/events/get-all-events`, {
            signal: controller.signal,
            params: { page: index + 2, limit: 100, scope: 'events', sort: 'date-desc', activeOnly: 'true' },
          })
        ));
        if (!controller.signal.aborted) {
          setEvents([...(firstPage.data.events || []), ...remainingPages.flatMap(({ data }) => data.events || [])]);
        }
      } catch (requestError) {
        if (!controller.signal.aborted) setError(requestError.response?.data?.message || 'Unable to load events. Please try again.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const requestedMonth = searchParams.get('month');
    if (!requestedMonth || !/^\d{4}-(0[1-9]|1[0-2])$/.test(requestedMonth)) return;
    const [requestedYear, requestedMonthNumber] = requestedMonth.split('-').map(Number);
    setMonth(new Date(requestedYear, requestedMonthNumber - 1, 1));
  }, [searchParams]);

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const monthEvents = useMemo(() => [...calendarSchedule, ...events].filter((event) => {
    if (!event.startDate) return false;
    const eventMonth = dateKey(new Date(event.startDate));
    return eventMonth.startsWith(`${year}-${String(monthIndex + 1).padStart(2, '0')}-`);
  }).sort((a, b) => new Date(a.startDate) - new Date(b.startDate)), [events, monthIndex, year]);

  useEffect(() => {
    const requestedEvent = searchParams.get('event');
    if (!requestedEvent) return;
    const event = monthEvents.find((item) => item._id === requestedEvent);
    if (event) setSelectedEvent(event);
  }, [monthEvents, searchParams]);

  const agendaGroups = useMemo(() => monthEvents.reduce((groups, event) => {
    const key = dateKey(new Date(event.startDate));
    const group = groups.find((item) => item.key === key);
    if (group) group.events.push(event);
    else groups.push({ key, date: event.startDate, events: [event] });
    return groups;
  }, []), [monthEvents]);

  const eventsByDay = useMemo(() => monthEvents.reduce((grouped, event) => {
    const key = dateKey(new Date(event.startDate));
    grouped[key] = [...(grouped[key] || []), event];
    return grouped;
  }, {}), [monthEvents]);

  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const calendarCells = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  while (calendarCells.length % 7) calendarCells.push(null);

  const moveMonth = (amount) => {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
    setSelectedEvent(null);
  };

  useEffect(() => {
    if (!selectedEvent) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedEvent(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedEvent]);

  const formatEventDate = (value) => new Intl.DateTimeFormat('en', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: TIME_ZONE,
  }).format(new Date(value));

  return (
    <div className="event-calendar-page">
      <Breadcrum title="Event Calendar" />
      <main className="event-calendar-container">
        <header className="event-calendar-intro">
          <span className="event-calendar-eyebrow"><FiCalendar /> Events at SRM Trichy</span>
          <h1>Event Calendar</h1>
          <p>Browse the month, see event dates at a glance, and select an event for its details.</p>
        </header>

        {error && <div className="event-calendar-message" role="alert">{error}</div>}

        <section className="event-calendar-layout" aria-label="Monthly event calendar">
          <div className="event-calendar-board">
            <div className="event-calendar-toolbar">
              <div>
                <span className="event-calendar-toolbar-label">Monthly schedule</span>
                <h2>{monthFormatter.format(month)}</h2>
              </div>
              <div className="event-calendar-controls">
                <button type="button" onClick={() => moveMonth(-1)} aria-label="Previous month"><FiArrowLeft /></button>
                <button type="button" className="event-calendar-today" onClick={() => {
                  setMonth(new Date(today.getFullYear(), today.getMonth(), 1));
                  setSelectedEvent(null);
                }}>Today</button>
                <button type="button" onClick={() => moveMonth(1)} aria-label="Next month"><FiArrowRight /></button>
              </div>
            </div>

            <div className="event-calendar-grid" role="grid" aria-label={monthFormatter.format(month)}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((weekday) => (
                <div className="event-calendar-weekday" role="columnheader" key={weekday}>{weekday}</div>
              ))}
              {calendarCells.map((day, index) => {
                if (!day) return <div className="event-calendar-day is-empty" role="gridcell" key={`empty-${index}`} />;
                const key = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const dayEvents = eventsByDay[key] || [];
                const isToday = key === dateKey(today);
                return (
                  <div className={`event-calendar-day${dayEvents.length ? ' has-events' : ''}${isToday ? ' is-today' : ''}`} role="gridcell" key={key}>
                    <span className="event-calendar-day-number">{day}</span>
                    {dayEvents.length > 0 && (
                      <div className="event-calendar-day-events">
                        {dayEvents.map((event) => (
                          <button type="button" key={event._id} onClick={() => setSelectedEvent(event)} title={event.title}>
                            {event.title}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="event-calendar-legend"><span /> Dates with scheduled events</p>
          </div>

          <aside className="event-calendar-agenda" aria-live="polite">
            <div className="event-calendar-agenda-heading">
              <div>
                <span className="event-calendar-toolbar-label">Monthly agenda</span>
                <h2>{monthFormatter.format(month)}</h2>
                <p>{monthEvents.length} scheduled {monthEvents.length === 1 ? 'event' : 'events'}</p>
              </div>
            </div>

            {loading ? <p className="event-calendar-empty">Loading events…</p> : monthEvents.length === 0 ? (
              <div className="event-calendar-empty"><FiCalendar /><p>No events are listed for this month.</p></div>
            ) : (
              <div className="event-calendar-agenda-list">
                {agendaGroups.map((group) => (
                  <section className="event-calendar-agenda-group" key={group.key}>
                    <h3>{new Intl.DateTimeFormat('en', { weekday: 'short', day: 'numeric', month: 'long', timeZone: TIME_ZONE }).format(new Date(group.date))}</h3>
                    {group.events.map((event) => (
                      <button
                        type="button"
                        className="event-calendar-agenda-item"
                        key={event._id}
                        onClick={() => setSelectedEvent(event)}
                        aria-haspopup="dialog"
                      >
                        <span className="event-calendar-agenda-copy">
                          <strong>{event.title}</strong>
                          <span>{event.activity || event.category || 'Scheduled event'}</span>
                        </span>
                        <FiArrowRight className="event-calendar-agenda-arrow" aria-hidden="true" />
                      </button>
                    ))}
                  </section>
                ))}
              </div>
            )}
          </aside>
        </section>

        <div className="event-calendar-latest-events">
          <LatestEvents events={events} loading={loading} />
        </div>
      </main>

      {selectedEvent && (
        <div className="event-calendar-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedEvent(null);
        }}>
          <section className="event-calendar-modal" role="dialog" aria-modal="true" aria-labelledby="event-calendar-modal-title">
            <div className="event-calendar-modal-header">
              <span className="event-calendar-detail-category"><FiTag /> {selectedEvent.category || 'Scheduled event'}</span>
              <button type="button" onClick={() => setSelectedEvent(null)} aria-label="Close event details"><FiX /></button>
            </div>
            <h2 id="event-calendar-modal-title">{selectedEvent.title}</h2>
            <p className="event-calendar-detail-meta"><FiCalendar /> {formatEventDate(selectedEvent.startDate)}</p>
            {selectedEvent.endDate && dateKey(new Date(selectedEvent.endDate)) !== dateKey(new Date(selectedEvent.startDate)) && (
              <p className="event-calendar-detail-meta"><FiClock /> Until {formatEventDate(selectedEvent.endDate)}</p>
            )}
            {selectedEvent.venue && <p className="event-calendar-detail-meta"><FiMapPin /> {selectedEvent.venue}</p>}
            {selectedEvent.activity && <div className="event-calendar-detail-activity"><strong>Planned activity</strong><span>{selectedEvent.activity}</span></div>}
            {selectedEvent.description && <p className="event-calendar-detail-description">{selectedEvent.description}</p>}
            {Array.isArray(selectedEvent.tags) && selectedEvent.tags.length > 0 && (
              <div className="event-calendar-detail-tags">{selectedEvent.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
            )}
            {selectedEvent.registrationLink && <a className="event-calendar-register" href={selectedEvent.registrationLink} target="_blank" rel="noreferrer">Event registration</a>}
          </section>
        </div>
      )}
    </div>
  );
}

export default EventCalendarPage;
