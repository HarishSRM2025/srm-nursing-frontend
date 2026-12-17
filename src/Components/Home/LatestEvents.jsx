import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { FiArrowRight, FiCalendar } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import '../../Styles/latestEvents.css';

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:5000';
const TIME_ZONE = 'Asia/Kolkata';

function LatestEvents({ events: suppliedEvents, loading: suppliedLoading }) {
  const receivesEvents = suppliedEvents !== undefined;
  const [fetchedEvents, setFetchedEvents] = useState([]);
  const [fetching, setFetching] = useState(!receivesEvents);

  useEffect(() => {
    if (receivesEvents) return undefined;
    const controller = new AbortController();
    axios.get(`${API_URL}/api/events/get-all-events`, {
      signal: controller.signal,
      params: { page: 1, limit: 100, scope: 'events', sort: 'date-desc', activeOnly: 'true' },
    }).then(({ data }) => {
      if (!controller.signal.aborted) setFetchedEvents(Array.isArray(data.events) ? data.events : []);
    }).catch(() => {
      if (!controller.signal.aborted) setFetchedEvents([]);
    }).finally(() => {
      if (!controller.signal.aborted) setFetching(false);
    });
    return () => controller.abort();
  }, [receivesEvents]);

  const events = receivesEvents ? suppliedEvents : fetchedEvents;
  const loading = receivesEvents ? suppliedLoading : fetching;
  const latestEvents = useMemo(() => [...(events || [])]
    .filter((event) => event.startDate)
    .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))
    .slice(0, 5), [events]);

  const getImageUrl = (event) => {
    const image = Array.isArray(event.image) ? event.image[0] : event.image;
    if (!image) return '';
    const normalized = image.replace(/\\/g, '/');
    return normalized.startsWith('http') ? normalized : `${API_URL}/${normalized.replace(/^\/+/, '')}`;
  };

  const formatDate = (value) => new Intl.DateTimeFormat('en', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: TIME_ZONE,
  }).format(new Date(value));

  return (
    <section className="latest-events-section" aria-labelledby="latest-events-title">
      <div className="container">
        <div className="latest-events-heading">
          <div>
            <span className="section-eyebrow">Campus life</span>
            <h2 className="section-title" id="latest-events-title">Latest Events</h2>
            <p className="section-desc">Discover what’s happening at SRM Trichy College of Nursing.</p>
          </div>
          <Link to="/events" className="latest-events-all-link">All events <FiArrowRight /></Link>
        </div>

        {loading ? <p className="latest-events-message">Loading latest events…</p> : latestEvents.length ? (
          <div className="latest-events-grid">
            {latestEvents.map((event) => {
              const imageUrl = getImageUrl(event);
              return (
                <Link className="latest-event-card" to={`/events/${event._id}`} key={event._id}>
                  <div className="latest-event-image-wrap">
                    {imageUrl ? <img src={imageUrl} alt={event.title} loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} /> : null}
                    <span className="latest-event-category">{event.category || 'Event'}</span>
                  </div>
                  <div className="latest-event-content">
                    <span className="latest-event-date"><FiCalendar /> {formatDate(event.startDate)}</span>
                    <h3>{event.title}</h3>
                    <p>{event.description || 'Open the event to view the full details.'}</p>
                    <span className="latest-event-read-more">View event <FiArrowRight /></span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="latest-events-message">No events are available right now.</p>
        )}
      </div>
    </section>
  );
}

export default LatestEvents;
