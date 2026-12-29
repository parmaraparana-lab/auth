const express = require("express");
const bcrypt = require("bcrypt");
const db = require("../db");

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SALT_ROUNDS = 12;

// REGISTER USER
router.post("/register", async (req, res) => {
    try {
        const { fullName, email, password, confirmPassword } = req.body || {};

        const cleanName = typeof fullName === "string" ? fullName.trim() : "";
        const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
        const rawPassword = typeof password === "string" ? password : "";

        // 1. Validate required fields
        if (!cleanName || !cleanEmail || !rawPassword) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (!EMAIL_REGEX.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address"
            });
        }

        if (rawPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters long"
            });
        }

        if (confirmPassword !== undefined && rawPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match"
            });
        }

        // 2. Check if email already exists (parameterized query)
        const [existingUsers] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [cleanEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        // 3. Hash the password with bcrypt
        const hashedPassword = await bcrypt.hash(rawPassword, SALT_ROUNDS);

        // 4. Save the new user in MySQL (parameterized query)
        await db.query(
            "INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)",
            [cleanName, cleanEmail, hashedPassword]
        );

        return res.status(201).json({
            success: true,
            message: "Registration successful! Please log in."
        });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        console.error("REGISTER ERROR:", error.message);

        return res.status(500).json({
            success: false,
            message: "Registration failed. Please try again."
        });
    }
});

// LOGIN USER
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body || {};

        const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
        const rawPassword = typeof password === "string" ? password : "";

        // 1. Validate required fields
        if (!cleanEmail || !rawPassword) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // 2. Find user by email (parameterized query)
        const [rows] = await db.query(
            "SELECT id, full_name, email, password FROM users WHERE email = ?",
            [cleanEmail]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const user = rows[0];

        // 3. Compare password with stored bcrypt hash
        const isPasswordCorrect = await bcrypt.compare(rawPassword, user.password);

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // 4. Return safe user details (never send the password)
        return res.json({
            success: true,
            message: "Login successful!",
            user: {
                id: user.id,
                fullName: user.full_name,
                email: user.email
            }
        });
    } catch (error) {
        console.error("LOGIN ERROR:", error.message);

        return res.status(500).json({
            success: false,
            message: "Login failed. Please try again."
        });
    }
});

module.exports = router;
