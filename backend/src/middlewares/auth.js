const jwt = require('jsonwebtoken');
const db = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

/**
 * Middleware to authenticate requests using JWT.
 * It also verifies that the session hasn't been superseded by a newer login.
 * 
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @param {Function} next - Express next middleware function.
 */
const authenticate = async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const { userId, sessionId } = decoded;

        // Verify from the database that this session is still the latest one.
        // This handles concurrent session invalidation if the user logs in elsewhere.
        const result = await db.query(
            'SELECT latest_session_id FROM users WHERE id = $1',
            [userId]
        );

        if (result.rows.length === 0 || result.rows[0].latest_session_id !== sessionId) {
            return res.status(403).json({ error: 'Session superseded by a newer login. Please login again.' });
        }

        req.user = { id: userId, sessionId, role: decoded.role };
        next();
    } catch (err) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

module.exports = { authenticate, JWT_SECRET };
