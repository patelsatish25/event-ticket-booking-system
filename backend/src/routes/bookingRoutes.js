const express = require("express");

const {
    getMyBookings,
    cancelBooking
} = require("../ controllers/Booking");

const authMiddleware = require("../middleware/authMiddleware");

const BookingRoutes = express.Router();

BookingRoutes.get("/me", authMiddleware, getMyBookings);
BookingRoutes.post("/:id/cancel", authMiddleware, cancelBooking);

module.exports = BookingRoutes;