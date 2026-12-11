const express = require("express");
const { createEvent,getUpcomingEvents,searchEvents } = require("../ controllers/eventController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const EventRoutes = express.Router();
EventRoutes.get("/search", authMiddleware, searchEvents);
EventRoutes.post("/",authMiddleware,
    adminMiddleware, createEvent);
EventRoutes.get("/",authMiddleware,getUpcomingEvents)

module.exports = EventRoutes;