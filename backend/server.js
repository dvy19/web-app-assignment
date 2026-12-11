const express = require("express");

const cors = require("cors");

require("dotenv").config();

const app = express();



app.use(cors({
  origin: ["http://localhost:5173" , "http://localhost:5174" , "http://localhost:4173" ,"https://event-app-front-nine.vercel.app/"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));





app.use(express.json());

const connectDB = require('./config/db');

const http = require("http");

//const {initializeSocket}=require('./socket')

const cookieParser = require("cookie-parser");

app.use(cookieParser())

//const { connectRedis } = require('./src/config/redis');

const  authRoutes =require('./routes/authRoutes')
const eventRoutes=require("./routes/eventRoutes")



const server=http.createServer(app)

//initializeSocket(server)


app.get("/", (req, res) => {
    res.send("Server is running");
});

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "OK" });
});

app.use("/api/organization", authRoutes);
app.use("/api/event", eventRoutes);


const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    //await connectRedis();

    function startIt(){
        console.log(`Server running on port ${PORT}`);
    }

    // after success, the 2nd argument function will run
    server.listen(PORT, startIt);
};

startServer();