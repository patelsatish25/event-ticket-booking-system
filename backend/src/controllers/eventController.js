const Event = require("../Model/Event");
const Booking = require("../Model/Booking");
const createEvent = async (req, res) => {
    try {
        const {
            eventCode,
            name,
            venue,
            category,
            date,
            price,
            totalSeats,
           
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
            availableSeats: totalSeats,
            createdBy:req.user.id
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

const getEvenetsbyUser=async(req,res)=>{
    const id=req.params.id;
     try {
        const events = await Event.find({
        createdBy:id
        })

        return res.status(200).json({
            success: true,
            message: "events fetched successfully",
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
}
const  getEventDetails=async(req,res)=>{
      const id=req.params.id;
     try {
        const events = await Event.findById(id)

        return res.status(200).json({
            success: true,
            message: "events fetched successfully",
            data: events
        });

    } catch (error) {
        console.error("GET EVENTS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}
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

const updateEvent = async (req, res) => {
    try {
        const { id } = req.params;

        const allowedFields = [
            "name",
            "venue",
            "category",
            "date",
            "price",
            "totalSeats"
        ];

        const updates = {};

        // Only allow supported fields
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        // Check whether any valid field was provided
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update"
            });
        }

        // Validate price
        if (updates.price !== undefined) {
            if (typeof updates.price !== "number" || updates.price < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Ticket price cannot be negative"
                });
            }
        }

        // Validate total seats
        if (updates.totalSeats !== undefined) {
            if (!Number.isInteger(updates.totalSeats) || updates.totalSeats < 1) {
                return res.status(400).json({
                    success: false,
                    message: "Total seats must be a positive whole number"
                });
            }

            // Do not allow total seats below already booked seats
            const currentEvent = await Event.findById(id);

            if (!currentEvent) {
                return res.status(404).json({
                    success: false,
                    message: "Event not found"
                });
            }

            const bookedSeats = currentEvent.totalSeats - currentEvent.availableSeats;

            if (updates.totalSeats < bookedSeats) {
                return res.status(400).json({
                    success: false,
                    message: "Total seats cannot be less than already booked seats"
                });
            }

            updates.availableSeats = updates.totalSeats - bookedSeats;
        }

        // Validate event date
        if (updates.date !== undefined) {
            const eventDate = new Date(updates.date);

            if (Number.isNaN(eventDate.getTime()) || eventDate <= new Date()) {
                return res.status(400).json({
                    success: false,
                    message: "Event date must be in the future"
                });
            }

            updates.date = eventDate;
        }

        // Update event
        const updatedEvent = await Event.findByIdAndUpdate(
            id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedEvent) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Event updated successfully",
            data: updatedEvent
        });

    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Event code already exists"
            });
        }

        console.error("UPDATE EVENT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};



const deleteEvent = async (req, res) => {
    try {
        const { id } = req.params;

        // Find event
        const event = await Event.findById(id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        // Update confirmed bookings to cancelled
        await Booking.updateMany(
            {
                event: id,
                status: "confirmed"
            },
            {
                $set: {
                    status: "cancelled"
                }
            }
        );

        // Delete event
        await Event.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Event deleted successfully"
        });

    } catch (error) {

        // Invalid MongoDB ID
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID"
            });
        }

        console.error("DELETE EVENT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const addSeats = async (req, res) => {
    try {
        const { id } = req.params;
        const { seats } = req.body;

        // Validate seats
        if (
            seats === undefined ||
            !Number.isInteger(seats) ||
            seats <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Seats must be a positive whole number"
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

        // Add seats to total and available seats
        const updatedEvent = await Event.findByIdAndUpdate(
            id,
            {
                $inc: {
                    totalSeats: seats,
                    availableSeats: seats
                }
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        return res.status(200).json({
            success: true,
            message: "Seats added successfully",
            data: updatedEvent
        });

    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID"
            });
        }

        console.error("ADD SEATS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
module.exports = { createEvent ,getUpcomingEvents,searchEvents,updateEvent,deleteEvent,addSeats,getEvenetsbyUser,getEventDetails};