const {signup, login}=require("../ controllers/authController")
const express=require('express')
const AuthRoutes=express.Router()
AuthRoutes.post("/signup",signup)
AuthRoutes.post("/login",login)
module.exports=AuthRoutes