const express=require('express')
const app=express()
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