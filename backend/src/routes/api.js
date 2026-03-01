/**
 * Main API route definitions for the Consent Bridge.
 * Handles authentication, profile management, and consent flows.
 */
const express = require('express');
const authController = require('../controllers/authController');
const consentController = require('../controllers/consentController');
const { authenticate } = require('../middlewares/auth');
const db = require('../config/db');

const router = express.Router();

// --- Authentication ---
router.post('/auth/login', authController.login);

// --- Profile Management ---
router.get('/profile', authenticate, async (req, res) => {
    try {
        const result = await db.query('SELECT profile_data FROM users WHERE id = $1', [req.user.id]);
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Fetch failed' });
    }
});

// --- Consent and Medical Records ---
router.get('/patients', authenticate, consentController.getPatients);
router.post('/consent/request', authenticate, consentController.requestConsent);
router.get('/consent/requests', authenticate, consentController.getRequests);
router.post('/consent/respond', authenticate, consentController.respondConsent);
router.get('/records/:patientId', authenticate, consentController.getRecords);

router.put('/profile', authenticate, async (req, res) => {
    const { profile_data } = req.body;
    try {
        const result = await db.query(
            'UPDATE users SET profile_data = $1 WHERE id = $2 AND latest_session_id = $3 RETURNING *',
            [profile_data, req.user.id, req.user.sessionId]
        );

        if (result.rows.length === 0) {
            return res.status(403).json({ error: 'Device no longer authorized to update profile' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Update failed' });
    }
});

// --- Database Seeding ---
// Seed endpoint for development purposes
router.post('/seed-records', async (req, res) => {
    try {
        const bob = await db.query("SELECT id FROM users WHERE username = 'patient_bob'");
        const smith = await db.query("SELECT id FROM users WHERE username = 'doctor_smith'");

        if (bob.rows[0] && smith.rows[0]) {
            const bobId = bob.rows[0].id;
            const smithId = smith.rows[0].id;

            // Clear existing for clean seed
            await db.query("DELETE FROM medical_records WHERE patient_id = $1", [bobId]);

            await db.query(
                "INSERT INTO medical_records (patient_id, doctor_id, description, prescriptions) VALUES ($1, $2, $3, $4)",
                [bobId, smithId, 'Annual checkup result - Patient is healthy.', JSON.stringify([{ med: "Vitamin D", dose: "1000IU" }])]
            );
            res.json({ message: 'Seeded successfully for patient_bob' });
        } else {
            res.status(400).json({ error: 'Seed failed: users not found. Make sure users are created in DB.' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
