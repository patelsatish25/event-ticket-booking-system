const express = require("express");
const { createEvent,getUpcomingEvents,searchEvents,updateEvent,deleteEvent,addSeats, getEvenetsbyUser,getEventDetails } = require("../controllers/eventController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const { bookEvent,getMyBookings,cancelBooking } = require("../controllers/Booking");
const { eventNames } = require("../Model/Event");

const EventRoutes = express.Router();
EventRoutes.get("/",authMiddleware,getUpcomingEvents)
EventRoutes.get("/:id/eventsbyuser",authMiddleware,getEvenetsbyUser)
EventRoutes.get("/:id/event",authMiddleware,getEventDetails),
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