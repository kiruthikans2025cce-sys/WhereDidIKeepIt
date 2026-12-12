
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

// ROUTES
const authRoutes = require("./routes/authRoutes");
const objectRoutes = require("./routes/objectRoutes");
const profileRoutes = require("./routes/profileRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const reminderRoutes = require("./routes/reminderRoutes");

// REMINDER SCHEDULER
const startReminderScheduler = require("./utils/reminderScheduler");

const app = express();

// MIDDLEWARE
app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://where-did-i-keep-it.vercel.app"
    ],
    credentials: true
}));

app.use(express.json());

// TEST ROUTE
app.get("/", (req, res) => {
    res.status(200).json({
        message: "WhereDidIKeepIt Backend is Running!"
    });
});

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/objects", objectRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reminders", reminderRoutes);

// NOT FOUND
app.use((req, res) => {
    res.status(404).json({
        message: "API route not found"
    });
});

// START SERVER
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        // Start reminder scheduler after database connection
        startReminderScheduler();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log("Reminder API connected!");
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
