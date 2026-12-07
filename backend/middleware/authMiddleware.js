
const jwt = require('jsonwebtoken');
const Farmer = require('../models/Farmer');
const { AUTH_COOKIE_NAME } = require('../config/authCookie');

const getCookieToken = (cookieHeader) => {
    if (typeof cookieHeader !== 'string') return '';
    const cookie = cookieHeader
        .split(';')
        .map((part) => part.trim())
        .find((part) => part.startsWith(`${AUTH_COOKIE_NAME}=`));
    return cookie ? cookie.slice(AUTH_COOKIE_NAME.length + 1) : '';
};

const isAllowedCookieRequest = (req) => {
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return true;
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
    try {
        return req.get('origin') === new URL(clientUrl).origin;
    } catch (error) {
        return false;
    }
};

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const hasBearerToken = Boolean(
            authHeader && authHeader.startsWith('Bearer ')
        );
        const token = hasBearerToken
            ? authHeader.slice('Bearer '.length).trim()
            : getCookieToken(req.headers.cookie);

        if (!token) {
            return res.status(401).json({
                message: 'Authentication token required'
            });
        }
        if (!hasBearerToken && !isAllowedCookieRequest(req)) {
            return res.status(403).json({
                message: 'Request origin is not allowed'
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await Farmer.findById(decoded.id)
            .select('_id role accountStatus name email location locationDetails');

        if (!user || user.accountStatus !== 'active') {
            return res.status(401).json({
                message: 'Account is unavailable'
            });
        }

        req.user = {
            id: user._id.toString(),
            role: user.role,
            name: user.name,
            email: user.email,
            location: user.location,
            locationDetails: user.locationDetails
        };

        return next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return res.status(401).json({
                message: 'Invalid or expired token'
            });
        }

        console.error('Authentication error:', error.message);
        return res.status(500).json({
            message: 'Unable to authenticate request'
        });
    }
};

const requireRole = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({
            message: 'You do not have permission to access this resource'
        });
    }

    return next();
};

module.exports = authMiddleware;
module.exports.requireRole = requireRole;
