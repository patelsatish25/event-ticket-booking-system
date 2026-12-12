
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getEventDetails, bookEvent } from "../../services/event";

import "./EventDetails.css";

export default function EventDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [event, setEvent] = useState(null);
    const [tickets, setTickets] = useState(1);

    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Fetch event details
    const fetchEventDetails = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getEventDetails(id);

            setEvent(response.data.data || response.data);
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

    // Calculate total price
    const totalPrice = event ? Number(event.price) * Number(tickets) : 0;

    // Check event date
    const isPastEvent = event
        ? new Date(event.date) <= new Date()
        : false;

    // Book tickets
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

    // Loading
    if (loading) {
        return (
            <div className="event-details-loading">
                Loading event details...
            </div>
        );
    }

    // Event not found
    if (!event) {
        return (
            <div className="event-details-error">
                <h2>Event Not Found</h2>
                <p>{error || "This event does not exist."}</p>

                <button onClick={() => navigate(-1)}>
                    Go Back
                </button>
            </div>
        );
    }

    return (
        <div className="event-details-page">

            {/* Header */}
            <div className="event-details-header">
                <button
                    className="event-back-btn"
                    onClick={() => navigate(-1)}
                >
                    ← Back
                </button>

                <h2>Event Details</h2>
            </div>

            {/* Event Banner */}
            <div className="event-details-banner">
                <span className="event-details-category">
                    {event.category}
                </span>

                <div className="event-banner-icon">
                    🎟️
                </div>
            </div>

            <div className="event-details-content">

                {/* Event Information */}
                <div className="event-details-info">

                    <h1>{event.name}</h1>

                    <p className="event-details-code">
                        Event Code: {event.eventCode}
                    </p>

                    <div className="event-detail-item">
                        <span>📍</span>
                        <div>
                            <strong>Venue</strong>
                            <p>{event.venue}</p>
                        </div>
                    </div>

                    <div className="event-detail-item">
                        <span>📅</span>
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
                        <span>🎫</span>
                        <div>
                            <strong>Available Seats</strong>
                            <p>{event.availableSeats} seats available</p>
                        </div>
                    </div>

                    <div className="event-detail-item">
                        <span>💰</span>
                        <div>
                            <strong>Ticket Price</strong>
                            <p>₹{event.price} per ticket</p>
                        </div>
                    </div>

                </div>

                {/* Booking Section */}
                <div className="event-booking-card">

                    <h2>Book Your Tickets</h2>

                    <p className="booking-subtitle">
                        Select the number of tickets you want.
                    </p>

                    {message && (
                        <div className="booking-success">
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="booking-error">
                            {error}
                        </div>
                    )}

                    <div className="booking-form-group">
                        <label>Number of Tickets</label>

                        <input
                            type="number"
                            min="1"
                            max={event.availableSeats}
                            step="1"
                            value={tickets}
                            onChange={(e) => setTickets(e.target.value)}
                            disabled={
                                booking ||
                                event.availableSeats <= 0 ||
                                isPastEvent
                            }
                        />
                    </div>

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
                            <strong>₹{totalPrice}</strong>
                        </div>

                    </div>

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

        </div>
    );
}
