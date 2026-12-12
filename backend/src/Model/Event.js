const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
    {
        eventCode: {
            type: String,
            required: [true, "Event code is required"],
            unique: true,
            trim: true,
            uppercase: true
        },

        name: {
            type: String,
            required: [true, "Event name is required"],
            trim: true
        },

        venue: {
            type: String,
            required: [true, "Venue is required"],
            trim: true
        },

        category: {
            type: String,
            required: [true, "Category is required"],
            enum: ["concert", "conference", "sports", "theatre"]
        },

        date: {
            type: Date,
            required: [true, "Event date is required"]
        },

        price: {
            type: Number,
            required: [true, "Ticket price is required"],
            min: [0, "Price cannot be negative"]
        },

        totalSeats: {
            type: Number,
            required: [true, "Total seats are required"],
            min: [1, "Total seats must be at least 1"],
           
        },

        availableSeats: {
            type: Number,
            required: true,
            min: [0, "Available seats cannot be negative"],
           
        },
          createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

const Event = mongoose.model("Event", eventSchema);

module.exports = Event;