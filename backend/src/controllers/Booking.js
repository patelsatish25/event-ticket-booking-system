const Event = require("../Model/Event");
const Booking = require("../Model/Booking");

const bookEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const { tickets } = req.body;

        // Validate tickets
        if (
            tickets === undefined ||
            !Number.isInteger(tickets) ||
            tickets <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Tickets must be a positive whole number"
            });
        }

        // Find event
        const event = await Event.findById(id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        // Check event date
        if (event.date <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Cannot book a past event"
            });
        }

        // Check available seats
        if (event.availableSeats < tickets) {
            return res.status(409).json({
                success: false,
                message: "Not enough seats available"
            });
        }

        // Atomically decrease available seats
        const updatedEvent = await Event.findOneAndUpdate(
            {
                _id: id,
                availableSeats: { $gte: tickets },
                date: { $gt: new Date() }
            },
            {
                $inc: { availableSeats: -tickets }
            },
            {
                returnDocument: "after"
            }
        );

        if (!updatedEvent) {
            return res.status(409).json({
                success: false,
                message: "Not enough seats available"
            });
        }

        // Calculate total price
        const totalPrice = updatedEvent.price * tickets;

        // Create booking
        const booking = await Booking.create({
            user: req.user.id,
            event: updatedEvent._id,
            tickets,
            totalPrice,
            status: "confirmed"
        });

        return res.status(201).json({
            success: true,
            message: "Tickets booked successfully",
            data: booking
        });

    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID"
            });
        }

        console.error("BOOK EVENT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const getMyBookings = async (req, res) => {
    try {
        // Get logged-in user's ID from authentication middleware
        const userId = req.user.id;

        // Find bookings belonging to this user
        const bookings = await Booking.find({
            user: userId
        })
        .populate("event", "eventCode name venue category date price")
        .sort({ bookedAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Bookings fetched successfully",
            count: bookings.length,
            data: bookings
        });

    } catch (error) {

        console.error("GET MY BOOKINGS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        // Find booking
        const booking = await Booking.findById(id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        // Check booking ownership
        if (booking.user.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to cancel this booking"
            });
        }

        // Check already cancelled
        if (booking.status === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "Booking is already cancelled"
            });
        }

        // Find event
        const event = await Event.findById(booking.event);

        // Check event exists
        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        // Check event date
        if (event.date <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Cannot cancel booking after event date"
            });
        }

        // Cancel booking
        booking.status = "cancelled";
        await booking.save();

        // Restore available seats
        await Event.findByIdAndUpdate(
            event._id,
            {
                $inc: {
                    availableSeats: booking.tickets
                }
            }
        );

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            data: booking
        });

    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        console.error("CANCEL BOOKING ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
module.exports = { bookEvent,getMyBookings ,cancelBooking};