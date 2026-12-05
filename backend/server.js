
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');

const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Create Express application
const app = express();

// Middleware
app.use(helmet());
app.use(cors({
    origin: process.env.CLIENT_URL
}));
app.use(express.json());

// Connect MongoDB
connectDB();

// Test route
app.get('/', (req, res) => {
    res.send('AgriConnect Backend is Running!');
});

// Database test route
app.get('/test-db', (req, res) => {
    res.json({
        message: 'Backend is running. Check terminal for MongoDB connection status.'
    });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
