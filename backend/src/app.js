const express=require('express')
const AuthRoutes = require('./routes/authRoutes')
const EventRoutes = require("./routes/eventRoutes");


const app=express()

app.use(express.json())
app.use("/api/auth",AuthRoutes)
app.use("/api/events", EventRoutes);
app.get("/test",(req,res)=>{
    res.status(200).json("app is work")
})
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});
module.exports =app