
import { useContext, useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import {
    getEventByid,
    createEvent,
    deleteEvent,
    addSeats
} from "../../services/event";

import Sidebar from "../../Components/Sidebar";
import Header from "../../Components/Header";
import "./EventManagement.css";
import { AuthContext } from "../../Context/AuthContext";

const EVENTS_PER_PAGE = 10;

const initialValues = {
    eventCode: "",
    name: "",
    venue: "",
    category: "concert",
    date: "",
    price: "",
    totalSeats: ""
};

export default function EventManagement() {
    const { user } = useContext(AuthContext);

    const userId = user?._id || user?.id;

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    const [currentPage, setCurrentPage] = useState(1);
    const [eventFilter, setEventFilter] = useState("all");

    const [showModal, setShowModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showSeatsModal, setShowSeatsModal] = useState(false);

    const [selectedEvent, setSelectedEvent] = useState(null);
    const [seats, setSeats] = useState("");

    const [saving, setSaving] = useState(false);
    const [addingSeats, setAddingSeats] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [createError, setCreateError] = useState("");

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm({
        defaultValues: initialValues
    });

    // Calculate event status using the event date and time
    const now = new Date();

    const upcomingEvents = events.filter(
        (event) => new Date(event.date) >= now
    );

    const completedEvents = events.filter(
        (event) => new Date(event.date) < now
    );

    const filteredEvents = events.filter((event) => {
        const isUpcoming = new Date(event.date) >= now;
        if (eventFilter === "upcoming") return isUpcoming;
        if (eventFilter === "completed") return !isUpcoming;
        return true;
    });

    // Pagination calculations for the selected filter
    const totalPages = Math.ceil(filteredEvents.length / EVENTS_PER_PAGE);
    const indexOfLastEvent = currentPage * EVENTS_PER_PAGE;
    const indexOfFirstEvent = indexOfLastEvent - EVENTS_PER_PAGE;
    const currentEvents = filteredEvents.slice(
        indexOfFirstEvent,
        indexOfLastEvent
    );

    // Fetch events
    const fetchEvents = async () => {
        if (!userId) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await getEventByid(userId);

            setEvents(response.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to fetch events"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
    }, [userId]);

    // Keep current page valid after event changes
    useEffect(() => {
        const newTotalPages = Math.ceil(filteredEvents.length / EVENTS_PER_PAGE);

        if (currentPage > newTotalPages && newTotalPages > 0) {
            setCurrentPage(newTotalPages);
        }

        if (filteredEvents.length === 0) {
            setCurrentPage(1);
        }
    }, [filteredEvents.length, currentPage]);

    // Automatically hide success message after 3 seconds
useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
        setMessage("");
    }, 3000);

    return () => clearTimeout(timer);
}, [message]);
    // Create event
    const onSubmit = async (data) => {
        try {
            setSaving(true);
            setCreateError("");
            setMessage("");

            const payload = {
                ...data,
                price: Number(data.price),
                totalSeats: Number(data.totalSeats)
            };

            await createEvent(payload);

            setMessage("Event created successfully");

            setShowModal(false);
            reset(initialValues);

            setCurrentPage(1);
            await fetchEvents();

        } catch (err) {
            setCreateError(
                err.response?.data?.message || "Failed to create event"
            );
        } finally {
            setSaving(false);
        }
    };

    // Format date
    const formatDate = (date) => {
        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    // Delete event
    const handleDeleteEvent = (event) => {
        setSelectedEvent(event);
        setShowDeleteModal(true);
    };

    const confirmDeleteEvent = async () => {
        try {
            setDeleting(true);
            setError("");
            setMessage("");

            await deleteEvent(selectedEvent._id);

            setMessage("Event deleted successfully");

            setShowDeleteModal(false);
            setSelectedEvent(null);

            await fetchEvents();

        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to delete event"
            );
        } finally {
            setDeleting(false);
        }
    };

    // Add seats
    const handleAddSeats = (event) => {
        setSelectedEvent(event);
        setSeats("");
        setShowSeatsModal(true);
    };

    const confirmAddSeats = async () => {
        if (
            !seats ||
            !Number.isInteger(Number(seats)) ||
            Number(seats) <= 0
        ) {
            setError("Please enter a valid positive number of seats");
            return;
        }

        try {
            setAddingSeats(true);
            setError("");
            setMessage("");

            await addSeats(selectedEvent._id, Number(seats));

            setMessage("Seats added successfully");

            setShowSeatsModal(false);
            setSelectedEvent(null);
            setSeats("");

            await fetchEvents();

        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to add seats"
            );
        } finally {
            setAddingSeats(false);
        }
    };

    // Close create modal
    const closeModal = () => {
        setShowModal(false);
        reset(initialValues);
        setError("");
        setCreateError("");
    };

    // Close delete modal
    const closeDeleteModal = () => {
        if (deleting) return;

        setShowDeleteModal(false);
        setSelectedEvent(null);
    };

    // Close seats modal
    const closeSeatsModal = () => {
        if (addingSeats) return;

        setShowSeatsModal(false);
        setSelectedEvent(null);
        setSeats("");
    };

    // Change event status filter
    const handleEventFilter = (filter) => {
        setEventFilter(filter);
        setCurrentPage(1);
    };

    // Pagination navigation
    const goToPage = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    return (
        <div className="event-management-container">

            <Sidebar />

            <Header title="Event Management" />

            <div className="event-management-header">
                <div>
                    <h1>Event Management</h1>
                    <p>Create and view your events.</p>
                </div>

                <button
                    className="create-event-btn"
                    onClick={() => {
                        reset(initialValues);
                        setError("");
                        setCreateError("");
                        setShowModal(true);
                    }}
                >
                    + Create Event
                </button>
            </div>

            {/* Success Message */}
            {message && (
                <div className="event-success-message">
                    {message}
                    <button onClick={() => setMessage("")}>×</button>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="event-error-message">
                    {error}
                    <button onClick={() => setError("")}>×</button>
                </div>
            )}

            {/* Event Summary Cards */}
            <div className="event-summary-grid">
                <div className="event-summary-card">
                    <span className="event-summary-label">Total Events</span>
                    <strong>{events.length}</strong>
                    <small>All created events</small>
                </div>

                <div className="event-summary-card upcoming-summary">
                    <span className="event-summary-label">Upcoming Events</span>
                    <strong>{upcomingEvents.length}</strong>
                    <small>Events yet to happen</small>
                </div>

                <div className="event-summary-card completed-summary">
                    <span className="event-summary-label">Completed Events</span>
                    <strong>{completedEvents.length}</strong>
                    <small>Events that have ended</small>
                </div>
            </div>

            {/* Event List */}
            <div className="event-list-section">

                <div className="event-list-heading">
                    <div>
                        <h2>Manage Events</h2>
                        <p>View and manage your created events.</p>
                    </div>

                    <span>{filteredEvents.length} Events</span>
                </div>

                {/* Event Status Filters */}
                <div className="event-status-filters">
                    <button type="button" className={eventFilter === "all" ? "active" : ""} onClick={() => handleEventFilter("all")}>
                        All Events <span>{events.length}</span>
                    </button>
                    <button type="button" className={eventFilter === "upcoming" ? "active" : ""} onClick={() => handleEventFilter("upcoming")}>
                        Upcoming <span>{upcomingEvents.length}</span>
                    </button>
                    <button type="button" className={eventFilter === "completed" ? "active" : ""} onClick={() => handleEventFilter("completed")}>
                        Completed <span>{completedEvents.length}</span>
                    </button>
                </div>

                <div className="event-table-container">
                    <table className="event-table">

                        <thead>
                            <tr>
                                <th>Event</th>
                                <th>Category</th>
                                <th>Venue</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Price</th>
                                <th>Total Seats</th>
                                <th>Available Seats</th>
                                <th>Add Seat</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="10" className="event-empty">
                                        Loading events...
                                    </td>
                                </tr>
                            ) : filteredEvents.length === 0 ? (
                                <tr>
                                    <td colSpan="10" className="event-empty">
                                        No events found
                                    </td>
                                </tr>
                            ) : (
                                currentEvents.map((event) => (
                                    <tr key={event._id}>

                                        <td>
                                            <div className="event-name">
                                                <strong>{event.name}</strong>
                                                <small>{event.eventCode}</small>
                                            </div>
                                        </td>

                                        <td>
                                            <span className="event-category">
                                                {event.category}
                                            </span>
                                        </td>

                                        <td>{event.venue}</td>

                                        <td>{formatDate(event.date)}</td>

                                        <td>
                                            <span className={`event-status-badge ${new Date(event.date) < new Date() ? "completed" : "upcoming"}`}>
                                                {new Date(event.date) < new Date() ? "Completed" : "Upcoming"}
                                            </span>
                                        </td>

                                        <td>₹{event.price}</td>

                                        <td>{event.totalSeats}</td>

                                        <td>{event.availableSeats}</td>
                                       
                                        <td>
                                            <button
                                                disabled={new Date(event.date) < new Date()}
                                                type="button"
                                                className="event-add-seats-btn"
                                                onClick={() => handleAddSeats(event)}
                                            >
                                                Add Seats
                                            </button>
                                        </td>

                                        <td>
                                            <button
                                                disabled={new Date(event.date) < new Date()}
                                                type="button"
                                                className="event-delete-btn"
                                                onClick={() => handleDeleteEvent(event)}
                                            >
                                                Delete
                                            </button>
                                        </td>

                                    </tr>
                                ))
                            )}
                        </tbody>

                    </table>
                </div>

                {/* Pagination */}
                {!loading && totalPages > 1 && (
                    <div className="event-pagination">

                        <span>
                            Showing {indexOfFirstEvent + 1} to{" "}
                            {Math.min(indexOfLastEvent, events.length)} of{" "}
                            {events.length} events
                        </span>

                        <div className="event-pagination-controls">

                            <button
                                disabled={currentPage === 1}
                                onClick={() => goToPage(currentPage - 1)}
                            >
                                Previous
                            </button>

                            {Array.from(
                                { length: totalPages },
                                (_, index) => index + 1
                            ).map((page) => (
                                <button
                                    key={page}
                                    className={
                                        currentPage === page ? "active" : ""
                                    }
                                    onClick={() => goToPage(page)}
                                >
                                    {page}
                                </button>
                            ))}

                            <button
                                disabled={currentPage === totalPages}
                                onClick={() => goToPage(currentPage + 1)}
                            >
                                Next
                            </button>

                        </div>
                    </div>
                )}

            </div>

            {/* Create Event Modal */}
            {showModal && (
                <div className="event-modal-overlay">
                    <div className="event-modal">

                        <div className="event-modal-header">
                            <div>
                                <h2>Create Event</h2>
                                <p>Enter the event details below.</p>
                            </div>

                            <button
                                type="button"
                                className="event-modal-close"
                                onClick={closeModal}
                            >
                                ×
                            </button>
                        </div>

                        {createError && (
                            <div className="event-error-message">
                                {createError}
                                <button
                                    type="button"
                                    onClick={() => setCreateError("")}
                                >
                                    ×
                                </button>
                            </div>
                        )}

                        <form onSubmit={handleSubmit(onSubmit)}>

                            <div className="event-form-grid">

                                <div className="event-form-group">
                                    <label>Event Code</label>
                                    <input
                                        placeholder="EVT001"
                                        {...register("eventCode", {
                                            required: "Event code is required"
                                        })}
                                    />
                                    {errors.eventCode && (
                                        <small>{errors.eventCode.message}</small>
                                    )}
                                </div>

                                <div className="event-form-group">
                                    <label>Event Name</label>
                                    <input
                                        placeholder="Enter event name"
                                        {...register("name", {
                                            required: "Event name is required"
                                        })}
                                    />
                                    {errors.name && (
                                        <small>{errors.name.message}</small>
                                    )}
                                </div>

                                <div className="event-form-group">
                                    <label>Category</label>
                                    <select
                                        {...register("category", {
                                            required: "Category is required"
                                        })}
                                    >
                                        <option value="concert">Concert</option>
                                        <option value="conference">Conference</option>
                                        <option value="sports">Sports</option>
                                        <option value="theatre">Theatre</option>
                                    </select>
                                </div>

                                <div className="event-form-group">
                                    <label>Venue</label>
                                    <input
                                        placeholder="Enter venue"
                                        {...register("venue", {
                                            required: "Venue is required"
                                        })}
                                    />
                                    {errors.venue && (
                                        <small>{errors.venue.message}</small>
                                    )}
                                </div>

                                <div className="event-form-group">
                                    <label>Date & Time</label>
                                    <input
                                        type="datetime-local"
                                        {...register("date", {
                                            required: "Date and time are required"
                                        })}
                                    />
                                    {errors.date && (
                                        <small>{errors.date.message}</small>
                                    )}
                                </div>

                                <div className="event-form-group">
                                    <label>Ticket Price (₹)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        placeholder="500"
                                        {...register("price", {
                                            required: "Price is required",
                                            valueAsNumber: true,
                                            min: {
                                                value: 0,
                                                message: "Price cannot be negative"
                                            }
                                        })}
                                    />
                                    {errors.price && (
                                        <small>{errors.price.message}</small>
                                    )}
                                </div>

                                <div className="event-form-group">
                                    <label>Total Seats</label>
                                    <input
                                        type="number"
                                        min="1"
                                        placeholder="200"
                                        {...register("totalSeats", {
                                            required: "Total seats are required",
                                            valueAsNumber: true,
                                            min: {
                                                value: 1,
                                                message: "At least 1 seat is required"
                                            }
                                        })}
                                    />
                                    {errors.totalSeats && (
                                        <small>{errors.totalSeats.message}</small>
                                    )}
                                </div>

                            </div>

                            <div className="event-modal-actions">

                                <button
                                    type="button"
                                    className="event-cancel-btn"
                                    onClick={closeModal}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="event-submit-btn"
                                    disabled={saving}
                                >
                                    {saving ? "Creating..." : "Create Event"}
                                </button>

                            </div>

                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="event-modal-overlay">
                    <div className="event-delete-modal">

                        <h2>Delete Event?</h2>

                        <p>
                            Are you sure you want to delete
                            <strong> {selectedEvent?.name}</strong>?
                        </p>

                        <div className="event-modal-actions">

                            <button
                                className="event-cancel-btn"
                                onClick={closeDeleteModal}
                                disabled={deleting}
                            >
                                Cancel
                            </button>

                            <button
                                className="event-delete-btn"
                                onClick={confirmDeleteEvent}
                                disabled={deleting}
                            >
                                {deleting ? "Deleting..." : "Yes, Delete"}
                            </button>

                        </div>
                    </div>
                </div>
            )}

            {/* Add Seats Modal */}
            {showSeatsModal && (
                <div className="event-modal-overlay">
                    <div className="event-delete-modal">

                        <h2>Add Seats</h2>

                        <p>
                            Event: <strong>{selectedEvent?.name}</strong>
                        </p>

                        <p>
                            Available Seats: {selectedEvent?.availableSeats}
                        </p>

                        <input
                            type="number"
                            min="1"
                            step="1"
                            placeholder="Enter seats to add"
                            value={seats}
                            onChange={(e) => setSeats(e.target.value)}
                        />

                        <div className="event-modal-actions">

                            <button
                                type="button"
                                className="event-cancel-btn"
                                onClick={closeSeatsModal}
                                disabled={addingSeats}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="event-add-seats-btn"
                                onClick={confirmAddSeats}
                                disabled={addingSeats}
                            >
                                {addingSeats ? "Adding..." : "Add Seats"}
                            </button>

                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
