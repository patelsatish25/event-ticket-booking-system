const express = require("express");
const { createEvent,getUpcomingEvents,searchEvents,updateEvent,deleteEvent } = require("../ controllers/eventController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const EventRoutes = express.Router();
EventRoutes.get("/",authMiddleware,getUpcomingEvents)
EventRoutes.get("/search", authMiddleware, searchEvents);
EventRoutes.post("/",authMiddleware,
    adminMiddleware, createEvent);
    EventRoutes.put("/:id", authMiddleware, adminMiddleware, updateEvent);
    EventRoutes.delete("/:id", authMiddleware, adminMiddleware, deleteEvent);


module.exports = EventRoutes;