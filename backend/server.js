const http=require('http')
const app = require('./src/app')
const PORT = process.env.PORT || 5000;
const server=http.createServer(app)
const connectDB=require('./src/config/database')
connectDB()
server.listen(PORT,()=>{
    console.log(`server is running on server ${PORT}`)
})