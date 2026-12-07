const express = require('express');
const multer = require('multer');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = authMiddleware.requireRole;
const { sendMessage } = require('../controllers/chatController');

const router = express.Router();

const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const uploadImage = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },
    fileFilter: (req, file, callback) => {
        if (allowedImageTypes.has(file.mimetype)) {
            return callback(null, true);
        }

        const error = new Error('Use a JPEG, PNG, or WebP leaf photo.');
        error.code = 'INVALID_CHAT_IMAGE_TYPE';
        return callback(error);
    }
}).single('image');

const handleImageUpload = (req, res, next) => {
    uploadImage(req, res, (error) => {
        if (!error) return next();
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).json({
                success: false,
                message: 'Leaf photos must be 5 MB or smaller.'
            });
        }
        if (error.code === 'INVALID_CHAT_IMAGE_TYPE') {
            return res.status(415).json({
                success: false,
                message: error.message
            });
        }
        if (error instanceof multer.MulterError) {
            return res.status(400).json({
                success: false,
                message: 'The image upload is invalid. Attach one supported leaf photo.'
            });
        }

        return next(error);
    });
};

router.post(
    '/message',
    authMiddleware,
    requireRole('farmer'),
    handleImageUpload,
    sendMessage
);

module.exports = router;
