import { useEffect, useState } from "react";
import {
    getMyBookings,
    cancelBooking
} from "../../services/booking";
import Sidebar from "../../Components/Sidebar";
import Header from "../../Components/Header";

import "./MyBookings.css";

function BookingCard({ booking, showCancel, onCancel }) {
    const event = booking.event;

    if (!event) return null;
    const isCancelled = booking.status === "cancelled";
const isCompleted = new Date(event.date) <= new Date();

const displayStatus = isCancelled
    ? "Cancelled"
    : isCompleted
        ? "Completed"
        : "Confirmed";

const statusClass = isCancelled
    ? "status-cancelled"
    : isCompleted
        ? "status-completed"
        : "status-confirmed";

    return (
        <div className="my-booking-card">

            <div className="my-booking-card-top">

                <div>
                    <span className="booking-category">
                        {event.category}
                    </span>

                    <h3>{event.name}</h3>

                    <p className="booking-venue">
                        <i className="bi bi-geo-alt"></i>
                        {event.venue}
                    </p>
                </div>
<span className={`booking-status ${statusClass}`}>
    {displayStatus}
</span>

            </div>

            <div className="booking-info-grid">

                <div className="booking-info-item">
                    <span>Event Date</span>
                    <strong>
                        {new Date(event.date).toLocaleDateString()}
                    </strong>
                </div>

                <div className="booking-info-item">
                    <span>Tickets</span>
                    <strong>{booking.tickets}</strong>
                </div>

                <div className="booking-info-item">
                    <span>Total Amount</span>
                    <strong>₹{booking.totalPrice}</strong>
                </div>

                <div className="booking-info-item">
                    <span>Booking Date</span>
                    <strong>
                        {new Date(
                            booking.createdAt
                        ).toLocaleDateString()}
                    </strong>
                </div>

            </div>

            {showCancel && (
                <div className="booking-card-footer">
                    <button
                        className="cancel-ticket-btn"
                        onClick={() => onCancel(booking)}
                    >
                        Cancel Tickets
                    </button>
                </div>
            )}

        </div>
    );
}

export default function MyBookings() {

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [cancelling, setCancelling] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Fetch only logged-in user's bookings
    const fetchBookings = async () => {
        try {
            const response = await getMyBookings();

            setBookings(response.data.data || []);

        } catch (err) {
            console.error("Fetch bookings error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load bookings."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    // Separate active bookings and history
    const currentDate = new Date();

    const activeBookings = bookings.filter((booking) => {
        return (
            booking.status === "confirmed" &&
            booking.event &&
            new Date(booking.event.date) > currentDate
        );
    });

    const historyBookings = bookings.filter((booking) => {
        return (
            booking.status === "cancelled" ||
            !booking.event ||
            new Date(booking.event.date) <= currentDate
        );
    });

    // Cancel booking
    const handleCancelBooking = async () => {
        if (!selectedBooking) return;

        try {
            setCancelling(true);
            setError("");
            setMessage("");

            await cancelBooking(selectedBooking._id);

            setSelectedBooking(null);
            setMessage("Your booking has been cancelled successfully.");

            await fetchBookings();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to cancel booking."
            );
        } finally {
            setCancelling(false);
        }
    };

    return (
        <div className="my-bookings-layout">
            <Sidebar />

            <div className="my-bookings-main">
                <Header title="My Bookings" />

                {loading ? (
                    <div className="my-bookings-loading">
                        Loading your bookings...
                    </div>
                ) : (
                    <div className="my-bookings-page">

            {/* Page Header */}
            <div className="my-bookings-header">

                <div>
                    <span className="my-bookings-subtitle">
                        YOUR TICKETS
                    </span>

                    <h1>My Bookings</h1>

                    <p>
                        Manage your event bookings and ticket history.
                    </p>
                </div>

                <div className="booking-total-count">
                    <strong>{bookings.length}</strong>
                    <span>Total Bookings</span>
                </div>

            </div>

            {/* Messages */}
            {message && (
                <div className="booking-success-message">
                    {message}
                </div>
            )}

            {error && (
                <div className="booking-error-message">
                    {error}
                </div>
            )}

            {/* Active Bookings */}
            <section className="booking-section">

                <div className="booking-section-header">
                    <div>
                        <h2>Active Bookings</h2>
                        <p>Your upcoming confirmed events.</p>
                    </div>

                    <span className="booking-count">
                        {activeBookings.length} Bookings
                    </span>
                </div>

                {activeBookings.length === 0 ? (
                    <div className="booking-empty-state">
                        <div className="booking-empty-icon">
                            <i className="bi bi-ticket-perforated"></i>
                        </div>

                        <h3>No Active Bookings</h3>

                        <p>
                            You don't have any upcoming confirmed bookings.
                        </p>
                    </div>
                ) : (
                    <div className="booking-list">
                        {activeBookings.map((booking) => (
                            <BookingCard
                                key={booking._id}
                                booking={booking}
                                showCancel={true}
                                onCancel={setSelectedBooking}
                            />
                        ))}
                    </div>
                )}

            </section>

            {/* Booking History */}
            <section className="booking-section history-section">

                <div className="booking-section-header">
                    <div>
                        <h2>Booking History</h2>
                        <p>Your past events and cancelled bookings.</p>
                    </div>

                    <span className="booking-count history-count">
                        {historyBookings.length} Bookings
                    </span>
                </div>

                {historyBookings.length === 0 ? (
                    <div className="booking-empty-state">
                        <div className="booking-empty-icon">
                            <i className="bi bi-clock-history"></i>
                        </div>

                        <h3>No Booking History</h3>

                        <p>
                            Your past and cancelled bookings will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="booking-list">
                        {historyBookings.map((booking) => (
                            <BookingCard
                                key={booking._id}
                                booking={booking}
                                showCancel={false}
                            />
                        ))}
                    </div>
                )}

            </section>

            {/* Cancel Confirmation Modal */}
            {selectedBooking && (
                <div
                    className="booking-modal-overlay"
                    onClick={() => {
                        if (!cancelling) {
                            setSelectedBooking(null);
                        }
                    }}
                >
                    <div
                        className="booking-confirm-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="cancel-modal-icon">
                            <i className="bi bi-exclamation-triangle"></i>
                        </div>

                        <h3>Cancel Booking?</h3>

                        <p>
                            Are you sure you want to cancel your tickets
                            for{" "}
                            <strong>
                                {selectedBooking.event?.name}
                            </strong>?
                        </p>

                        <div className="cancel-modal-actions">

                            <button
                                className="keep-booking-btn"
                                disabled={cancelling}
                                onClick={() => setSelectedBooking(null)}
                            >
                                Keep Booking
                            </button>

                            <button
                                className="confirm-cancel-btn"
                                disabled={cancelling}
                                onClick={handleCancelBooking}
                            >
                                {cancelling
                                    ? "Cancelling..."
                                    : "Yes, Cancel"}
                            </button>

                        </div>

                    </div>
                </div>
            )}

                    </div>
                )}
            </div>
        </div>
    );
}