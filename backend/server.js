
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

dotenv.config();

const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');

const cropRoutes = require('./routes/cropRoutes');

const marketRoutes = require('./routes/marketRoutes');

const schemeRoutes = require('./routes/schemeRoutes');

const weatherRoutes = require('./routes/weatherRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const locationRoutes = require('./routes/locationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const officerRoutes = require('./routes/officerRoutes');
const advisoryRoutes = require('./routes/advisoryRoutes');
const reportRoutes = require('./routes/reportRoutes');
const chatRoutes = require('./routes/chatRoutes');

const app = express();


// Middleware
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
}));

app.use('/uploads', (req, res, next) => {
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
}, express.static(path.join(__dirname, 'uploads'), {
    dotfiles: 'deny',
    index: false
}));

app.use('/api/auth', authRoutes);


app.use('/api/crops', cropRoutes);

app.use('/api/market', marketRoutes);

app.use('/api/schemes', schemeRoutes);

app.use('/api/weather', weatherRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/officer', officerRoutes);
app.use('/api/advisories', advisoryRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/chat', chatRoutes);

// Test route
app.get('/', (req, res) => {
    res.send('AgriConnect Backend is Running!');
});

// Database status route
app.get('/test-db', (req, res) => {
    res.json({
        database:
            require('mongoose').connection.readyState === 1
                ? 'Connected'
                : 'Disconnected'
    });
});

// Start server after database connection
const startServer = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI is not configured');
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not configured');
        }

        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Backend startup failed.');
        process.exit(1);
    }
};

if (require.main === module) {
    startServer();
}

module.exports = app;
