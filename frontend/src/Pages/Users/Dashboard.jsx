
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../Components/Sidebar";
import Header from "../../Components/Header";
import { getEvents } from "../../services/event";

import "./Dashboard.css";

export default function Dashboard() {
    const navigate = useNavigate();

    const [events, setEvents] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [loading, setLoading] = useState(true);

    // Fetch events when dashboard loads
    useEffect(() => {
        fetchEvents();
    }, []);

    // Fetch events from backend
    const fetchEvents = async () => {
        try {
            setLoading(true);

            const response = await getEvents();

            console.log(response)
            const eventData = response?.data;

            setEvents(Array.isArray(eventData) ? eventData : []);

        } catch (err) {
            console.error("Fetch events error:", err);

            // Show empty state if API fails
            setEvents([]);

        } finally {
            setLoading(false);
        }
    };

    // Search and category filtering
    const filteredEvents = events.filter((event) => {
        const searchValue = search.toLowerCase();

        const matchesSearch =
            event.name?.toLowerCase().includes(searchValue) ||
            event.venue?.toLowerCase().includes(searchValue);

        const matchesCategory =
            !category || event.category === category;

        return matchesSearch && matchesCategory;
    });

    // Clear filters
    const clearFilters = () => {
        setSearch("");
        setCategory("");
    };

    return (
        <div className="app-layout">

            {/* Sidebar */}
            <Sidebar />

            <div className="main-layout">

                {/* Header */}
                <Header title="Discover Events" />

                <main className="dashboard-container">

                    {/* Events Section */}
                    <section className="events-section">

                        <div className="section-heading">
                            <div>
                                <h2>Explore Events</h2>
                                <p>
                                    Find events that match your interests.
                                </p>
                            </div>

                            <span className="event-count">
                                {filteredEvents.length} Events Found
                            </span>
                        </div>

                        {/* Search and Category Filter */}
                        <div className="event-filters">

                            <div className="search-box">
                                <span>⌕</span>

                                <input
                                    type="text"
                                    placeholder="Search by event name or venue..."
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                />
                            </div>

                            <select
                                value={category}
                                onChange={(e) =>
                                    setCategory(e.target.value)
                                }
                            >
                                <option value="">All Categories</option>
                                <option value="concert">Concert</option>
                                <option value="conference">Conference</option>
                                <option value="sports">Sports</option>
                                <option value="theatre">Theatre</option>
                            </select>

                        </div>

                        {/* Event Display: Only one state at a time */}

                        {loading ? (

                            /* Loading State */
                            <div className="event-placeholder">
                                <div className="loading-spinner"></div>

                                <h3>Loading Events</h3>

                                <p>
                                    Discovering exciting experiences for you...
                                </p>
                            </div>

                        ) : events.length === 0 ? (

                            /* No Events Available */
                            <div className="event-placeholder">

                                <div className="placeholder-icon">
                                    🎟️
                                </div>

                                <h2>No Events Available</h2>

                                <p>
                                    There are no upcoming events right now.
                                    New experiences will appear here when available.
                                </p>

                                <button onClick={fetchEvents}>
                                    Refresh Events ↻
                                </button>

                            </div>

                        ) : filteredEvents.length === 0 ? (

                            /* No Search Results */
                            <div className="event-placeholder">

                                <div className="placeholder-icon">
                                    🔎
                                </div>

                                <h2>No Matching Events</h2>

                                <p>
                                    We couldn't find events matching your search.
                                    Try a different keyword or category.
                                </p>

                                <button onClick={clearFilters}>
                                    Clear Filters
                                </button>

                            </div>

                        ) : (

                            /* Event Cards */
                            <div className="events-grid">

                                {filteredEvents.map((event) => (

                                    <div
                                        className="event-card"
                                        key={event._id}
                                    >

                                        <div className="event-card-banner">

                                            <span className="event-category">
                                                {event.category}
                                            </span>

                                            <span className="ticket-icon">
                                                🎫
                                            </span>

                                        </div>

                                        <div className="event-card-content">

                                            <h3>{event.name}</h3>

                                            <div className="event-info">
                                                <span>📍</span>
                                                <p>{event.venue}</p>
                                            </div>

                                            <div className="event-info">
                                                <span>📅</span>
                                                <p>
                                                    {new Date(
                                                        event.date
                                                    ).toLocaleString()}
                                                </p>
                                            </div>

                                            <div className="event-info">
                                                <span>💺</span>
                                                <p>
                                                    {event.availableSeats} seats available
                                                </p>
                                            </div>

                                            <div className="event-card-footer">

                                                <div className="event-price">
                                                    <small>Starting from</small>

                                                    <strong>
                                                        ₹{event.price}
                                                    </strong>
                                                </div>

                                                <button
                                                    onClick={() =>
                                                        navigate(
                                                            `/events/${event._id}`
                                                        )
                                                    }
                                                >
                                                    View Details →
                                                </button>

                                            </div>

                                        </div>

                                    </div>

                                ))}

                            </div>
                        )}

                    </section>

                </main>
            </div>
        </div>
    );
}
