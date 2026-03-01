const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');
const { JWT_SECRET } = require('../middlewares/auth');

/**
 * Authenticates a user and generates a JWT.
 * Implements a "latest session" mechanism where only the most recent login is valid.
 * 
 * @param {Object} req - Request body should contain username and password.
 * @param {Object} res - Response with JWT and user role.
 */
exports.login = async (req, res) => {
    const { username, password, login_timestamp } = req.body;

    try {
        const userRes = await db.query('SELECT * FROM users WHERE username = $1', [username]);
        const user = userRes.rows[0];

        if (!user || !password) return res.status(401).json({ error: 'Invalid credentials' });

        const newSessionId = uuidv4();
        const ts = new Date(login_timestamp || Date.now());

        const updateRes = await db.query(
            `UPDATE users 
       SET latest_session_id = $1, latest_login_at = $2 
       WHERE id = $3 AND ($2 > latest_login_at OR latest_login_at IS NULL)
       RETURNING id, role`,
            [newSessionId, ts, user.id]
        );

        if (updateRes.rows.length === 0) {
            return res.status(409).json({ error: 'A newer login already exists' });
        }

        const token = jwt.sign(
            { userId: user.id, role: user.role, sessionId: newSessionId },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({ token, role: user.role, username: user.username, userId: user.id });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
};
