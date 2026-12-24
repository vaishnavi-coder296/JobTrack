const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors());

// Import application routes
const applicationRoutes = require("./routes/applicationRoutes");
console.log("Application routes loaded:", typeof applicationRoutes);

// Health check API
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "JobTracker Backend is running!"
    });
});

// Application routes
app.use("/api/applications", applicationRoutes);

// Connect MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB Connection Failed:", error.message);
    });