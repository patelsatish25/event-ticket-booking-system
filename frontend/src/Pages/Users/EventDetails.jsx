
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getEventDetails, bookEvent } from "../../services/event";

import "./EventDetails.css";
import Sidebar from "../../Components/Sidebar";
import Header from "../../Components/Header";

export default function EventDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [event, setEvent] = useState(null);
    const [tickets, setTickets] = useState(1);

    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);
    const [showBookingModal, setShowBookingModal] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Fetch Event Details
    const fetchEventDetails = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getEventDetails(id);

            setEvent(response.data?.data ?? response.data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to fetch event details"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEventDetails();
    }, [id]);

    // Show success animation and redirect
    useEffect(() => {
        if (message !== "Tickets booked successfully!") return;

        const timer = setTimeout(() => {
            navigate("/bookings");
        }, 2500);

        return () => clearTimeout(timer);
    }, [message, navigate]);

    // Derived Values
    const totalPrice = event
        ? Number(event.price) * Number(tickets || 0)
        : 0;

    const isPastEvent = event
        ? new Date(event.date).getTime() <= Date.now()
        : false;

    // Handle Ticket Quantity
    const handleQuantityChange = (value) => {
        setTickets(value);
        setError("");
        setMessage("");
    };

    const decreaseTickets = () => {
        const quantity = Number(tickets);

        if (quantity > 1) {
            handleQuantityChange(quantity - 1);
        }
    };

    const increaseTickets = () => {
        const quantity = Number(tickets);

        if (quantity < event.availableSeats) {
            handleQuantityChange(quantity + 1);
        }
    };

    // Book Tickets
    const handleBooking = async () => {
        setError("");
        setMessage("");

        const quantity = Number(tickets);

        if (!Number.isInteger(quantity) || quantity <= 0) {
            setError("Please enter a valid number of tickets");
            return;
        }

        if (isPastEvent) {
            setError("You cannot book tickets for past events");
            return;
        }

        if (quantity > event.availableSeats) {
            setError("Not enough seats available");
            return;
        }

        try {
            setBooking(true);

            await bookEvent(id, quantity);

            setMessage("Tickets booked successfully!");
            setShowBookingModal(false);
            setTickets(1);

            await fetchEventDetails();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to book tickets"
            );
        } finally {
            setBooking(false);
        }
    };

    return (
        <div className="event-layout">

            {/* Booking Success Animation */}
            {message === "Tickets booked successfully!" && (
                <div className="booking-success-overlay">
                    <div className="booking-success-animation">

                        <div className="success-checkmark">
                            ✓
                        </div>

                        <h2>Booking Successful!</h2>

                        <p>
                            Your tickets have been booked successfully.
                        </p>

                        <div className="redirect-loader"></div>

                        <span>
                            Redirecting to My Bookings...
                        </span>

                    </div>
                </div>
            )}

            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <div className="event-main">

                {/* Header */}
                <Header title="Event Details" />

                {loading && !message ? (
                    <div className="event-details-loading">
                        Loading event details...
                    </div>
                ) : !event ? (
                    <div className="event-details-error">
                        <h2>Event Not Found</h2>
                        <p>
                            {error || "This event does not exist."}
                        </p>

                        <button onClick={() => navigate(-1)}>
                            Go Back
                        </button>
                    </div>
                ) : (

                    /* Page Content */
                    <main className="event-details-page">

                        <button
                            type="button"
                            className="event-back-btn"
                            onClick={() => navigate("/dashboard")}
                        >
                            ← Back to Events
                        </button>

                        {/* Event Banner */}
                        <section className="event-details-banner">

                            <div className="event-banner-overlay"></div>

                            <div className="event-banner-content">

                                <span className="event-details-category">
                                    {event.category}
                                </span>

                                <h1>{event.name}</h1>

                                <p>
                                    📍 {event.venue}
                                </p>

                            </div>

                            <div className="event-banner-icon">
                                🎟️
                            </div>

                        </section>

                        {/* Event Content */}
                        <div className="event-details-content">

                            {/* Event Information */}
                            <section className="event-details-info">

                                <div className="event-section-heading">
                                    <div>
                                        <h2>About This Event</h2>

                                        <p>
                                            All the important information about
                                            this event.
                                        </p>
                                    </div>

                                    <span className="event-status">
                                        {isPastEvent ? "Expired" : "Upcoming"}
                                    </span>
                                </div>

                                <div className="event-info-card">

                                    <div className="event-info-heading">
                                        <div>
                                            <h3>{event.name}</h3>

                                            <p className="event-details-code">
                                                Event Code: {event.eventCode}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="event-info-grid">

                                        <div className="event-detail-item">
                                            <span className="event-detail-icon">
                                                📍
                                            </span>

                                            <div>
                                                <strong>Venue</strong>
                                                <p>{event.venue}</p>
                                            </div>
                                        </div>

                                        <div className="event-detail-item">
                                            <span className="event-detail-icon">
                                                📅
                                            </span>

                                            <div>
                                                <strong>Date & Time</strong>

                                                <p>
                                                    {new Date(event.date).toLocaleString(
                                                        "en-IN",
                                                        {
                                                            day: "numeric",
                                                            month: "long",
                                                            year: "numeric",
                                                            hour: "2-digit",
                                                            minute: "2-digit"
                                                        }
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="event-detail-item">
                                            <span className="event-detail-icon">
                                                🎫
                                            </span>

                                            <div>
                                                <strong>Available Seats</strong>

                                                <p>
                                                    {event.availableSeats} seats available
                                                </p>
                                            </div>
                                        </div>

                                        <div className="event-detail-item">
                                            <span className="event-detail-icon">
                                                💰
                                            </span>

                                            <div>
                                                <strong>Ticket Price</strong>

                                                <p>
                                                    ₹{event.price} per ticket
                                                </p>
                                            </div>
                                        </div>

                                    </div>

                                </div>

                                {/* Availability */}
                                <div className="event-availability-card">

                                    <div>
                                        <h3>Ticket Availability</h3>

                                        <p>
                                            {event.availableSeats > 0
                                                ? "Tickets are currently available."
                                                : "All tickets have been sold out."}
                                        </p>
                                    </div>

                                    <strong>
                                        {event.availableSeats}
                                    </strong>

                                </div>

                                {/* Open Ticket Booking */}
                                <button
                                    type="button"
                                    className="open-booking-btn"
                                    onClick={() => setShowBookingModal(true)}
                                    disabled={
                                        isPastEvent ||
                                        event.availableSeats <= 0
                                    }
                                >
                                    {isPastEvent
                                        ? "Event Expired"
                                        : event.availableSeats <= 0
                                            ? "Sold Out"
                                            : "Book Tickets"}
                                </button>

                            </section>

                            {/* Booking Section Modal */}
                            {showBookingModal && (
                                <div
                                    className="booking-modal-overlay"
                                    onClick={() => {
                                        if (!booking) {
                                            setShowBookingModal(false);
                                        }
                                    }}
                                >
                                    <div
                                        className="event-booking-card booking-modal"
                                        onClick={(e) => e.stopPropagation()}
                                    >

                                        <button
                                            type="button"
                                            className="booking-modal-close"
                                            onClick={() => setShowBookingModal(false)}
                                            disabled={booking}
                                            aria-label="Close ticket booking"
                                        >
                                            ×
                                        </button>

                                        <div className="booking-card-heading">
                                            <h2>Book Your Tickets</h2>

                                            <p>
                                                Select the number of tickets you want.
                                            </p>
                                        </div>

                                        {/* Success Message */}
                                        {message && message !== "Tickets booked successfully!" && (
                                            <div className="booking-success">
                                                ✓ {message}
                                            </div>
                                        )}

                                        {/* Error Message */}
                                        {error && (
                                            <div className="booking-error">
                                                {error}
                                            </div>
                                        )}

                                        {/* Ticket Quantity */}
                                        <div className="booking-form-group">

                                            <label>Number of Tickets</label>

                                            <div className="ticket-quantity-control">

                                                <button
                                                    type="button"
                                                    onClick={decreaseTickets}
                                                    disabled={
                                                        booking ||
                                                        Number(tickets) <= 1 ||
                                                        isPastEvent
                                                    }
                                                >
                                                    −
                                                </button>

                                                <input
                                                    type="number"
                                                    min="1"
                                                    max={event.availableSeats}
                                                    step="1"
                                                    value={tickets}
                                                    onChange={(e) =>
                                                        handleQuantityChange(e.target.value)
                                                    }
                                                    disabled={
                                                        booking ||
                                                        event.availableSeats <= 0 ||
                                                        isPastEvent
                                                    }
                                                />

                                                <button
                                                    type="button"
                                                    onClick={increaseTickets}
                                                    disabled={
                                                        booking ||
                                                        Number(tickets) >= event.availableSeats ||
                                                        isPastEvent
                                                    }
                                                >
                                                    +
                                                </button>

                                            </div>

                                        </div>

                                        {/* Price Details */}
                                        <div className="booking-price-details">

                                            <div>
                                                <span>Price per ticket</span>
                                                <strong>₹{event.price}</strong>
                                            </div>

                                            <div>
                                                <span>Quantity</span>
                                                <strong>{tickets || 0}</strong>
                                            </div>

                                            <div className="booking-total">
                                                <span>Total Amount</span>

                                                <strong>
                                                    ₹{totalPrice.toLocaleString("en-IN")}
                                                </strong>
                                            </div>

                                        </div>

                                        {/* Booking Button */}
                                        <button
                                            className="book-ticket-btn"
                                            onClick={handleBooking}
                                            disabled={
                                                booking ||
                                                event.availableSeats <= 0 ||
                                                isPastEvent
                                            }
                                        >
                                            {booking
                                                ? "Booking..."
                                                : isPastEvent
                                                    ? "Event Expired"
                                                    : event.availableSeats <= 0
                                                        ? "Sold Out"
                                                        : "Book Tickets"}
                                        </button>

                                        <p className="booking-note">
                                            Please check your ticket quantity before booking.
                                        </p>

                                    </div>
                                </div>
                            )}

                        </div>

                    </main>
                )}

            </div>

        </div>
    );
}
