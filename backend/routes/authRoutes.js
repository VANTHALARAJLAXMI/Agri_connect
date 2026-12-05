
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const Farmer = require('../models/Farmer');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

const normalizeEmail = (email) =>
    typeof email === 'string' ? email.trim().toLowerCase() : '';

// Generate JWT token
const generateToken = (farmerId) => {
    return jwt.sign(
        { id: farmerId },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );
};

// 1. FARMER REGISTRATION
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, phone, location } = req.body || {};

        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            typeof phone !== 'string' ||
            typeof location !== 'string'
        ) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        const normalizedName = name.trim();
        const normalizedEmail = normalizeEmail(email);
        const normalizedPhone = phone.trim();
        const normalizedLocation = location.trim();

        if (
            !normalizedName ||
            !normalizedEmail ||
            !normalizedPhone ||
            !normalizedLocation
        ) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                message: 'Invalid email address'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters'
            });
        }

        const existingFarmer = await Farmer.findOne({
            email: normalizedEmail
        });

        if (existingFarmer) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        // Encrypt password using bcrypt
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save farmer in MongoDB
        const farmer = await Farmer.create({
            name: normalizedName,
            email: normalizedEmail,
            password: hashedPassword,
            phone: normalizedPhone,
            location: normalizedLocation
        });

        // Generate login token
        const token = generateToken(farmer._id);

        res.status(201).json({
            message: 'Registration successful',
            token,
            farmer: {
                id: farmer._id,
                name: farmer.name,
                email: farmer.email,
                phone: farmer.phone,
                location: farmer.location
            }
        });

    } catch (error) {
        console.error('Registration error:', error.message);

        if (error && error.code === 11000) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        res.status(500).json({
            message: 'Registration failed'
        });
    }
});

// 2. FARMER LOGIN
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (typeof email !== 'string' || typeof password !== 'string') {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        const farmer = await Farmer.findOne({
            email: normalizedEmail
        });

        if (!farmer) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Compare entered password with hashed password
        const isMatch = await bcrypt.compare(
            password,
            farmer.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const token = generateToken(farmer._id);

        res.json({
            message: 'Login successful',
            token,
            farmer: {
                id: farmer._id,
                name: farmer.name,
                email: farmer.email,
                phone: farmer.phone,
                location: farmer.location
            }
        });

    } catch (error) {
        console.error('Login error:', error.message);

        res.status(500).json({
            message: 'Login failed'
        });
    }
});

// 3. GET FARMER PROFILE
router.get('/profile', authMiddleware, async (req, res) => {
    try {
        const farmer = await Farmer.findById(req.user.id)
            .select('-password');

        if (!farmer) {
            return res.status(404).json({
                message: 'Farmer not found'
            });
        }

        res.json({
            message: 'Profile fetched successfully',
            farmer
        });

    } catch (error) {
        console.error('Profile error:', error.message);

        res.status(500).json({
            message: 'Unable to fetch profile'
        });
    }
});

module.exports = router;
