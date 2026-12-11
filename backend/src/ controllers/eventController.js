const Event = require("../Model/Event");

const createEvent = async (req, res) => {
    try {
        const {
            eventCode,
            name,
            venue,
            category,
            date,
            price,
            totalSeats
        } = req.body;

        // Validate required fields
        if (
            !eventCode?.trim() ||
            !name?.trim() ||
            !venue?.trim() ||
            !category ||
            !date ||
            price === undefined ||
            totalSeats === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "All event fields are required"
            });
        }

        // Validate price
        if (typeof price !== "number" || price < 0) {
            return res.status(400).json({
                success: false,
                message: "Ticket price cannot be negative"
            });
        }

        // Validate seats
        if (
            !Number.isInteger(totalSeats) ||
            totalSeats < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Total seats must be a positive whole number"
            });
        }

        // Validate event date
        const eventDate = new Date(date);

        if (Number.isNaN(eventDate.getTime()) || eventDate <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Event date must be in the future"
            });
        }

        // Check duplicate event code
        const existingEvent = await Event.findOne({
            eventCode: eventCode.trim().toUpperCase()
        });

        if (existingEvent) {
            return res.status(409).json({
                success: false,
                message: "Event code already exists"
            });
        }

        // Create event
        const event = await Event.create({
            eventCode,
            name,
            venue,
            category,
            date: eventDate,
            price,
            totalSeats,
            availableSeats: totalSeats
        });

        return res.status(201).json({
            success: true,
            message: "Event created successfully",
            data: event
        });

    } catch (error) {
        // Handle duplicate key error
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Event code already exists"
            });
        }

        // Handle Mongoose validation errors
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("CREATE EVENT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const getUpcomingEvents = async (req, res) => {
    try {
        const events = await Event.find({
            date: { $gt: new Date() }
        }).sort({ date: 1 });

        return res.status(200).json({
            success: true,
            message: "Upcoming events fetched successfully",
            count: events.length,
            data: events
        });

    } catch (error) {
        console.error("GET EVENTS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
const searchEvents = async (req, res) => {
    try {
        const {
            name,
            venue,
            category,
            startDate,
            endDate,
            minPrice,
            maxPrice
        } = req.query;

        const filter = {
            date: { $gt: new Date() }
        };

        // Search by name
        if (name) {
            filter.name = { $regex: name, $options: "i" };
        }

        // Search by venue
        if (venue) {
            filter.venue = { $regex: venue, $options: "i" };
        }

        // Search by category
        if (category) {
            filter.category = category.toLowerCase();
        }

        // Search by date range
        if (startDate || endDate) {
            filter.date = {};

            if (startDate) {
                filter.date.$gte = new Date(startDate);
            }

            if (endDate) {
                filter.date.$lte = new Date(endDate);
            }

            filter.date.$gt = new Date();
        }

        // Search by price range
        if (minPrice !== undefined || maxPrice !== undefined) {
            filter.price = {};

            if (minPrice !== undefined) {
                filter.price.$gte = Number(minPrice);
            }

            if (maxPrice !== undefined) {
                filter.price.$lte = Number(maxPrice);
            }
        }

        const events = await Event.find(filter).sort({ date: 1 });

        return res.status(200).json({
            success: true,
            message: "Events fetched successfully",
            count: events.length,
            data: events
        });

    } catch (error) {
        console.error("SEARCH EVENTS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
module.exports = { createEvent ,getUpcomingEvents,searchEvents};