const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const db = require("./db");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Allow requests from the React frontend
app.use(
    cors({
        origin: process.env.CLIENT_URL || "http://localhost:5173"
    })
);

// Parse incoming JSON request bodies
app.use(express.json());

// Auth routes (/api/auth/register, /api/auth/login)
app.use("/api/auth", authRoutes);

// Health & database test routes
app.get("/", (_req, res) => {
    res.send("Authentication Server is Running!");
});

app.get("/api/health", (_req, res) => {
    res.json({
        success: true,
        message: "Backend is working!"
    });
});

app.get("/api/db-test", async (_req, res) => {
    try {
        const [result] = await db.query("SELECT 1 AS connected");
        res.json({
            success: true,
            message: "MySQL connected successfully!",
            result
        });
    } catch (error) {
        console.error("DB TEST ERROR:", error.message);
        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
