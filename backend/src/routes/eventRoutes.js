const express = require("express");
const { createEvent,getUpcomingEvents,searchEvents,updateEvent,deleteEvent } = require("../ controllers/eventController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const { bookEvent } = require("../ controllers/Booking");

const EventRoutes = express.Router();
EventRoutes.get("/",authMiddleware,getUpcomingEvents)
EventRoutes.get("/search", authMiddleware, searchEvents);
EventRoutes.post("/",authMiddleware,
    adminMiddleware, createEvent);
    EventRoutes.put("/:id", authMiddleware, adminMiddleware, updateEvent);
    EventRoutes.delete("/:id", authMiddleware, adminMiddleware, deleteEvent);

    EventRoutes.post("/:id/book", authMiddleware, bookEvent);


module.exports = EventRoutes;