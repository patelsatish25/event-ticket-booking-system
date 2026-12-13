const {signup, login,getMe}=require("../controllers/authController")
const express=require('express')
const authMiddleware = require("../middleware/authMiddleware")
const AuthRoutes=express.Router()
AuthRoutes.post("/signup",signup)
AuthRoutes.post("/login",login)
AuthRoutes.get("/me",authMiddleware,getMe)
module.exports=AuthRoutes