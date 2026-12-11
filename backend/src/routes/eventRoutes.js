const express = require("express");
const { createEvent,getUpcomingEvents,searchEvents,updateEvent,deleteEvent,addSeats } = require("../ controllers/eventController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const { bookEvent,getMyBookings,cancelBooking } = require("../ controllers/Booking");

const EventRoutes = express.Router();
EventRoutes.get("/",authMiddleware,getUpcomingEvents)
EventRoutes.get("/search", authMiddleware, searchEvents);
EventRoutes.post("/",authMiddleware,
    adminMiddleware, createEvent);
    EventRoutes.put("/:id", authMiddleware, adminMiddleware, updateEvent);
    EventRoutes.delete("/:id", authMiddleware, adminMiddleware, deleteEvent);

    EventRoutes.post("/:id/book", authMiddleware, bookEvent);

EventRoutes.post(
    "/:id/add-seats",
    authMiddleware,
    adminMiddleware,
    addSeats
);



module.exports = EventRoutes;