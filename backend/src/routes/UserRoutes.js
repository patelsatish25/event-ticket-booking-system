const express = require("express");
const UserRouter = express.Router();

const { getUsers,getUserById ,UpdateUserRoles} = require("../controllers/user");
const MasteradminMiddleware = require("../middleware/MasterAdminMiddleware");
const authMiddleware = require("../middleware/authMiddleware");

// Master Admin only
UserRouter.get(
    "/",
    authMiddleware,
    MasteradminMiddleware,
    getUsers
);
UserRouter.get("/:id/user",authMiddleware,getUserById)

UserRouter.put("/:id/role",authMiddleware,MasteradminMiddleware,UpdateUserRoles)
module.exports = UserRouter;