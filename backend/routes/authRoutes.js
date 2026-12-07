const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const Farmer = require('../models/Farmer');
const Location = require('../models/Location');
const authMiddleware = require('../middleware/authMiddleware');
const { AUTH_COOKIE_NAME, getAuthCookieOptions } = require('../config/authCookie');

const router = express.Router();

const normalizeEmail = (email) =>
    typeof email === 'string' ? email.trim().toLowerCase() : '';

const publicUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    accountStatus: user.accountStatus,
    location: user.location,
    locationDetails: user.locationDetails
});

const generateToken = (user) =>
    jwt.sign(
        { id: user._id.toString() },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );

const isBcryptHash = (value) => /^\$2[aby]\$\d{2}\$/.test(value);

const matchesConfiguredPassword = async (submittedPassword, configuredPassword) => {
    if (isBcryptHash(configuredPassword)) {
        return bcrypt.compare(submittedPassword, configuredPassword);
    }

    const submittedDigest = crypto
        .createHash('sha256')
        .update(submittedPassword, 'utf8')
        .digest();
    const configuredDigest = crypto
        .createHash('sha256')
        .update(configuredPassword, 'utf8')
        .digest();
    return crypto.timingSafeEqual(submittedDigest, configuredDigest);
};

const establishSession = (res, user, rememberMe) => {
    res.cookie(
        AUTH_COOKIE_NAME,
        generateToken(user),
        getAuthCookieOptions(rememberMe === true)
    );
    return res.json({
        message: 'Login successful',
        user: publicUser(user)
    });
};



const locationMatchesSelectedCodes = async (filter, codes) => {
    const codeFilters = Object.entries(codes)
        .filter(([, code]) => typeof code === 'string' && code.trim())
        .map(([field, code]) => ({
            $or: [
                { [field]: code },
                { [field]: { $in: [null, ''] } }
            ]
        }));

    return Boolean(await Location.exists({
        ...filter,
        ...(codeFilters.length ? { $and: codeFilters } : {})
    }));
};

const validateLocation = async (locationDetails) => {
    const {
        state,
        stateLgdCode,
        district,
        districtLgdCode,
        subdistrict,
        subdistrictLgdCode,
        village,
        villageLgdCode
    } = locationDetails || {};

    if (![state, district, subdistrict, village].every(
        (value) => typeof value === 'string' && value.trim()
    )) {
        return false;
    }

    const levels = [
        [{
            level: 'state',
            name: state,
            state
        }, { lgdCode: stateLgdCode }],
        [{
            level: 'district',
            name: district,
            state,
            district
        }, {
            stateLgdCode,
            lgdCode: districtLgdCode
        }],
        [{
            level: 'subdistrict',
            name: subdistrict,
            state,
            district,
            subdistrict
        }, {
            stateLgdCode,
            districtLgdCode,
            lgdCode: subdistrictLgdCode
        }]
    ];

    levels.push([{
        level: 'village',
        name: village,
        state,
        district,
        subdistrict
    }, {
        stateLgdCode,
        districtLgdCode,
        subdistrictLgdCode,
        lgdCode: villageLgdCode
    }]);

    for (const [location, codes] of levels) {
        if (!await locationMatchesSelectedCodes(location, codes)) return false;
    }

    return true;
};


const register = async (req, res) => {
    try {
        const { name, email, password, phone, role = 'farmer', locationDetails } =
            req.body || {};
        const normalizedEmail = normalizeEmail(email);

        if (
            typeof name !== 'string' || !name.trim() ||
            typeof phone !== 'string' || !phone.trim() ||
            !normalizedEmail ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        if (!['farmer', 'buyer'].includes(role)) {
            return res.status(400).json({
                message: 'Choose a farmer or buyer account'
            });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({ message: 'Invalid email address' });
        }
        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters'
            });
        }
        if (!await validateLocation(locationDetails)) {
            return res.status(400).json({
                message: 'Select a valid state, district, subdistrict, and village'
            });
        }
        if (await Farmer.exists({ email: normalizedEmail })) {
            return res.status(409).json({ message: 'Email already registered' });
        }

        const address = [
            locationDetails.village,
            locationDetails.subdistrict,
            locationDetails.district,
            locationDetails.state
        ].join(', ');
        const user = await Farmer.create({
            name: name.trim(),
            email: normalizedEmail,
            password: await bcrypt.hash(password, 10),
            phone: phone.trim(),
            role,
           accountStatus: 'active',
            location: address,
            locationDetails
        });

        return res.status(201).json({
    message: 'Registration successful. You can now log in.',
    user: publicUser(user)
});
    } catch (error) {
        console.error('Registration error:', error.message);
        if (error.code === 11000) {
            return res.status(409).json({ message: 'Email already registered' });
        }
        return res.status(500).json({ message: 'Registration failed' });
    }
};

router.post('/register', register);
router.post('/farmer/register', (req, res, next) => {
    req.body = { ...req.body, role: 'farmer' };
    return register(req, res, next);
});
router.post('/buyer/register', (req, res, next) => {
    req.body = { ...req.body, role: 'buyer' };
    return register(req, res, next);
});

const login = async (req, res, allowedRoles) => {
    try {
        const { email, password } = req.body || {};
        if (typeof email !== 'string' || typeof password !== 'string') {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        const user = await Farmer.findOne({
            email: normalizeEmail(email)
        });
        if (!user || !await bcrypt.compare(password, user.password)) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }
        if (user.accountStatus === 'pending') {
            return res.status(403).json({
                message: 'Your account is awaiting administrator approval'
            });
        }
        if (user.accountStatus !== 'active') {
            return res.status(403).json({ message: 'This account is suspended' });
        }
        if (!allowedRoles.includes(user.role)) {
            return res.status(403).json({
                message: user.role === 'admin'
                    ? 'Use the administrator login'
                    : 'Use the correct account login'
            });
        }

        return establishSession(res, user, req.body.rememberMe);
    } catch (error) {
        console.error('Login error:', error.message);
        return res.status(500).json({ message: 'Login failed' });
    }
};

router.post('/login', (req, res) => login(req, res, ['farmer', 'buyer']));
router.post('/officer/login', (req, res) => login(req, res, ['officer']));

router.post('/admin/login', async (req, res) => {
    const { email, password, rememberMe } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string') {
        return res.status(400).json({
            message: 'Email and password are required'
        });
    }

    const configuredEmail = normalizeEmail(process.env.ADMIN_EMAIL);
    const configuredPassword = process.env.ADMIN_PASSWORD;
    if (!configuredEmail || !configuredPassword) {
        console.error('Admin authentication is not configured.');
        return res.status(503).json({
            message: 'Administrator sign-in is unavailable'
        });
    }

    try {
        const emailMatches = normalizeEmail(email) === configuredEmail;
        const passwordMatches = await matchesConfiguredPassword(
            password,
            configuredPassword
        );
        if (!emailMatches || !passwordMatches) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const admin = await Farmer.findOne({
            email: configuredEmail,
            role: 'admin',
            accountStatus: 'active'
        });
        if (!admin) {
            return res.status(403).json({
                message: 'The configured administrator account is not active'
            });
        }

        return establishSession(res, admin, rememberMe);
    } catch (error) {
        console.error('Admin login failed due to a server error.');
        return res.status(500).json({ message: 'Login failed' });
    }
});

router.post('/logout', (req, res) => {
    res.clearCookie(AUTH_COOKIE_NAME, getAuthCookieOptions());
    return res.json({ message: 'Logged out' });
});

router.get('/profile', authMiddleware, async (req, res) => {
    try {
        const user = await Farmer.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'Account not found' });
        }
        return res.json({ message: 'Profile fetched successfully', user });
    } catch (error) {
        console.error('Profile error:', error.message);
        return res.status(500).json({ message: 'Unable to fetch profile' });
    }
});

router.patch('/profile', authMiddleware, async (req, res) => {
    try {
        const { name, phone } = req.body || {};
        const updates = {};
        if (name !== undefined) {
            if (typeof name !== 'string' || !name.trim()) {
                return res.status(400).json({ message: 'Name cannot be empty' });
            }
            updates.name = name.trim();
        }
        if (phone !== undefined) {
            if (typeof phone !== 'string' || !phone.trim()) {
                return res.status(400).json({ message: 'Phone cannot be empty' });
            }
            updates.phone = phone.trim();
        }
        const user = await Farmer.findByIdAndUpdate(
            req.user.id,
            { $set: updates },
            { new: true, runValidators: true }
        ).select('-password');
        if (!user) return res.status(404).json({ message: 'Account not found' });
        return res.json({ user });
    } catch (error) {
        console.error('Update profile error:', error.message);
        return res.status(400).json({ message: 'Unable to update profile' });
    }
});

module.exports = router;
