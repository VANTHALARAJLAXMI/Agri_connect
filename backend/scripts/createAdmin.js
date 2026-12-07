const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Farmer = require('../models/Farmer');

dotenv.config();

const createAdmin = async () => {
    if (!process.env.MONGO_URI || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
        throw new Error('Set MONGO_URI, ADMIN_EMAIL, and ADMIN_PASSWORD in backend/.env');
    }
    if (process.env.ADMIN_PASSWORD.length < 12) {
        throw new Error('ADMIN_PASSWORD must be at least 12 characters');
    }

    await mongoose.connect(process.env.MONGO_URI);
    try {
        const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
        const existing = await Farmer.findOne({ email });
        if (existing) {
            if (existing.role === 'admin') {
                throw new Error('This admin account already exists; refusing to replace it');
            }
            throw new Error('This email is already registered to a non-admin account');
        }

        await Farmer.create({
            name: 'AgriConnect Administrator',
            email,
            password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12),
            phone: '0000000000',
            role: 'admin',
            accountStatus: 'active',
            location: 'AgriConnect Admin'
        });
        console.log('Administrator account created.');
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin().catch((error) => {
    console.error('Admin setup failed:', error.code || error.name || 'unknown error');
    process.exitCode = 1;
});
