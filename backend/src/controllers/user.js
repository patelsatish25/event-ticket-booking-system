const mongoose = require("mongoose");
const User = require("../Model/User");
const Event = require("../Model/Event");
const Booking = require("../Model/Booking");

const getUsers = async (req, res) => {
    try {

        const users = await User.find().select("-password");

        return res.status(200).json({
            success: true,
            message: "Users fetched successfully",
            data: users
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Failed to fetch users"
        });
         console.log("error come")
    }
};
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate user ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        // Get user information
        const user = await User.findById(id).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Count events created by user
        const totalCreatedEvents = await Event.countDocuments({
            createdBy: id
        });

        // Count confirmed bookings
        const totalBookedEvents = await Booking.countDocuments({
            user: id,
            status: "confirmed"
        });

        // Count cancelled bookings
        const totalCancelledEvents = await Booking.countDocuments({
            user: id,
            status: "cancelled"
        });

        return res.status(200).json({
            success: true,
            message: "User details fetched successfully",
            data: {
                user,
                totalCreatedEvents,
                totalBookedEvents,
                totalCancelledEvents
            }
        });

    } catch (error) {
        console.error("Get User By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch user details"
        });
    }
};



const UpdateUserRoles = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;
        console.log(req.body)

        // Validate role
        const allowedRoles = ["user", "admin", "master_admin"];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role"
            });
        }

        // Find user
        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Update role
        user.role = role;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "User role updated successfully",
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Update User Role Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update user role"
        });
    }
};
module.exports = {
    getUsers,
    getUserById,
    UpdateUserRoles
};