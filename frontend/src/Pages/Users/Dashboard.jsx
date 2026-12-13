
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../Components/Sidebar";
import Header from "../../Components/Header";

import {
    getEvents,
    searchEvents
} from "../../services/event";

import "./Dashboard.css";

export default function Dashboard() {
    const navigate = useNavigate();

    const [events, setEvents] = useState([]);

    // Optional filters
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch all upcoming events
    const fetchEvents = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getEvents();

            const eventData =
                response?.data?.data ?? response?.data;

            setEvents(
                Array.isArray(eventData) ? eventData : []
            );

        } catch (err) {
            console.error("Fetch events error:", err);

            setEvents([]);
            setError(
                err.response?.data?.message ||
                "Unable to fetch events."
            );

        } finally {
            setLoading(false);
        }
    };

    // Load all events when Dashboard opens
    useEffect(() => {
        fetchEvents();
    }, []);

    // Apply selected filters
    const handleSearch = async (e) => {
        e.preventDefault();

        // Validate price range
        if (
            (minPrice !== "" && Number(minPrice) < 0) ||
            (maxPrice !== "" && Number(maxPrice) < 0)
        ) {
            setError("Price cannot be negative.");
            return;
        }

        if (
            minPrice !== "" &&
            maxPrice !== "" &&
            Number(minPrice) > Number(maxPrice)
        ) {
            setError("Minimum price cannot exceed maximum price.");
            return;
        }

        const filters = {};

        if (search.trim()) {
            filters.name = search.trim();
        }

        if (category) {
            filters.category = category;
        }

        if (minPrice !== "") {
            filters.minPrice = Number(minPrice);
        }

        if (maxPrice !== "") {
            filters.maxPrice = Number(maxPrice);
        }

        try {
            setLoading(true);
            setError("");

            const response = await searchEvents(filters);

            const eventData =
                response?.data?.data ?? response?.data;

            setEvents(
                Array.isArray(eventData) ? eventData : []
            );

        } catch (err) {
            console.error("Search events error:", err);

            setEvents([]);

            setError(
                err.response?.data?.message ||
                "Unable to search events."
            );

        } finally {
            setLoading(false);
        }
    };

    // Clear filters and restore all events
    const clearFilters = () => {
        setSearch("");
        setCategory("");
        setMinPrice("");
        setMaxPrice("");

        fetchEvents();
    };

    return (
        <div className="app-layout">

            {/* Sidebar */}
            <Sidebar />

            <div className="main-layout">

                {/* Header */}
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
                                        <option value="">
                                            All Categories
                                        </option>

                                        <option value="concert">
                                            Concert
                                        </option>

                                        <option value="conference">
                                            Conference
                                        </option>

                                        <option value="sports">
                                            Sports
                                        </option>

                                        <option value="theatre">
                                            Theatre
                                        </option>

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
                                            placeholder="Min"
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
                                            placeholder="Max"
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
                                    disabled={loading}
                                >
                                    Clear Filters
                                </button>

                                <button
                                    type="submit"
                                    className="apply-filter-btn"
                                    disabled={loading}
                                >
                                    {loading
                                        ? "Searching..."
                                        : "Apply Filters"}
                                </button>

                            </div>

                        </form>

                        {/* Event Results */}
                        {loading ? (

                            <div className="event-placeholder">

                                <div className="loading-spinner"></div>

                                <h3>Loading Events</h3>

                                <p>
                                    Discovering exciting experiences for you...
                                </p>

                            </div>

                        ) : error ? (

                            <div className="event-placeholder">

                                <h3>Something went wrong</h3>

                                <p>{error}</p>

                                <button onClick={fetchEvents}>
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
                                    No events found. Try changing your
                                    filters or search criteria.
                                </p>

                                <button onClick={clearFilters}>
                                    Clear Filters
                                </button>

                            </div>

                        ) : (

                            /* Event Cards */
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

                                                   

                                                    <strong>
                                                        ₹{event.price}
                                                    </strong>

                                                </div>

                                                <button
                                                    onClick={() =>
                                                        navigate(
                                                            `Event/${event._id}`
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
