
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../Components/Sidebar";
import Header from "../../Components/Header";
import { searchEvents } from "../../services/event";

import "./Dashboard.css";

export default function Dashboard() {
    const navigate = useNavigate();

    const [events, setEvents] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");

    const [minPrice, setMinPrice] = useState(1);
    const [maxPrice, setMaxPrice] = useState(200);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch events using backend search API
    const fetchEvents = async (filters = {}) => {
        try {
            setLoading(true);
            setError("");

            const response = await searchEvents({
                name: filters.name ?? search,
                category: filters.category ?? category,
                minPrice: filters.minPrice ?? minPrice,
                maxPrice: filters.maxPrice ?? maxPrice
            });

            const eventData =
                response.data.data ??
                response.data.events ??
                response.data;

            setEvents(Array.isArray(eventData) ? eventData : []);

        } catch (err) {
            console.error("Search events error:", err);
            setEvents([]);
            setError(
                err.response?.data?.message ||
                "Unable to fetch events."
            );
        } finally {
            setLoading(false);
        }
    };

    // Load default events with price range 1 to 200
    useEffect(() => {
        fetchEvents({
            name: "",
            category: "",
            minPrice: 1,
            maxPrice: 200
        });
    }, []);

    // Apply filters
    const handleSearch = (e) => {
        e.preventDefault();

        if (
            minPrice === "" ||
            maxPrice === "" ||
            Number(minPrice) < 0 ||
            Number(maxPrice) < Number(minPrice)
        ) {
            setError("Please enter a valid price range.");
            return;
        }

        fetchEvents({
            name: search.trim(),
            category,
            minPrice: Number(minPrice),
            maxPrice: Number(maxPrice)
        });
    };

    // Reset filters to default values
    const clearFilters = () => {
        setSearch("");
        setCategory("");
        setMinPrice(1);
        setMaxPrice(200);

        fetchEvents({
            name: "",
            category: "",
            minPrice: 1,
            maxPrice: 200
        });
    };

    return (
        <div className="app-layout">

            <Sidebar />

            <div className="main-layout">

                <Header title="Discover Events" />

                <main className="dashboard-container">

                    <section className="events-section">

                        {/* Section Heading */}
                        <div className="section-heading">
                            <div>
                                <h2>Explore Events</h2>
                                <p>
                                    Find events that match your interests.
                                </p>
                            </div>

                            <span className="event-count">
                                {events.length} Events Found
                            </span>
                        </div>

                        {/* Event Filters */}
                        <form
                            className="event-filter-panel"
                            onSubmit={handleSearch}
                        >

                            <div className="event-filter-row">

                                {/* Event Name */}
                                <div className="event-filter-field event-name-filter">
                                    <label>Event Name</label>

                                    <input
                                        type="text"
                                        placeholder="Search by event name..."
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                    />
                                </div>

                                {/* Category */}
                                <div className="event-filter-field">
                                    <label>Category</label>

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

                            </div>

                            {/* Price Range */}
                            <div className="event-price-filter">

                                <label>Price Range (₹)</label>

                                <div className="price-inputs">

                                    <div>
                                        <span>Min Price</span>
                                        <input
                                            type="number"
                                            min="0"
                                            value={minPrice}
                                            onChange={(e) =>
                                                setMinPrice(e.target.value)
                                            }
                                        />
                                    </div>

                                    <div>
                                        <span>Max Price</span>
                                        <input
                                            type="number"
                                            min="0"
                                            value={maxPrice}
                                            onChange={(e) =>
                                                setMaxPrice(e.target.value)
                                            }
                                        />
                                    </div>

                                </div>

                            </div>

                            {/* Filter Buttons */}
                            <div className="event-filter-actions">

                                <button
                                    type="button"
                                    className="clear-filter-btn"
                                    onClick={clearFilters}
                                >
                                    Clear Filters
                                </button>

                                <button
                                    type="submit"
                                    className="apply-filter-btn"
                                    disabled={loading}
                                >
                                    {loading ? "Searching..." : "Apply Filters"}
                                </button>

                            </div>

                        </form>

                        {/* Event Results */}
                        {loading ? (

                            <div className="event-placeholder">
                                <div className="loading-spinner"></div>
                                <h3>Loading Events</h3>
                                <p>Finding events for you...</p>
                            </div>

                        ) : error ? (

                            <div className="event-placeholder">
                                <h3>Something went wrong</h3>
                                <p>{error}</p>

                                <button onClick={() => fetchEvents()}>
                                    Try Again
                                </button>
                            </div>

                        ) : events.length === 0 ? (

                            <div className="event-placeholder">
                                <div className="placeholder-icon">
                                    🎟️
                                </div>

                                <h2>No Matching Events</h2>

                                <p>
                                    No events found for the selected filters.
                                    Try changing your search or price range.
                                </p>

                                <button onClick={clearFilters}>
                                    Clear Filters
                                </button>
                            </div>

                        ) : (

                            <div className="events-grid">

                                {events.map((event) => (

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
                                                            `/Event/${event._id}`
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
