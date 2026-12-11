const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "User is required"]
        },

        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Event",
            required: [true, "Event is required"]
        },

        tickets: {
            type: Number,
            required: [true, "Ticket quantity is required"],
            min: [1, "At least one ticket is required"],
            validate: {
                validator: Number.isInteger,
                message: "Ticket quantity must be a whole number"
            }
        },

        totalPrice: {
            type: Number,
            required: [true, "Total price is required"],
            min: [0, "Total price cannot be negative"]
        },

        bookedAt: {
            type: Date,
            default: Date.now
        },

        status: {
            type: String,
            enum: ["confirmed", "cancelled"],
            default: "confirmed"
        }
    },
    {
        timestamps: true
    }
);

const Booking = mongoose.model("Booking", bookingSchema);

module.exports = Booking;