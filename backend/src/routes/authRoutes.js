const {signup}=require("../ controllers/authController")
const express=require('express')
const AuthRoutes=express.Router()
AuthRoutes.post("/signup",signup)
module.exports=AuthRoutes