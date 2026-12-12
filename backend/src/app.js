const express=require('express')
const cors = require('cors');
const AuthRoutes = require('./routes/authRoutes')
const EventRoutes = require("./routes/eventRoutes");
const BookingRoutes = require('./routes/bookingRoutes');
const UserRouter = require('./routes/UserRoutes');


const app=express()
app.use(cors())
app.use(express.json())
app.use("/api/auth",AuthRoutes)
app.use("/api/users", UserRouter);
app.use("/api/events", EventRoutes);

app.use("/api/bookings", BookingRoutes);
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