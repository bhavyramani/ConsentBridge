const db = require('../config/db');

/**
 * Fetches all users with the role 'PATIENT'.
 */
exports.getPatients = async (req, res) => {
    const result = await db.query("SELECT id, username FROM users WHERE role = 'PATIENT'");
    res.json(result.rows);
};

/**
 * Creates a new consent request from a doctor to a patient for a specific record.
 */
exports.requestConsent = async (req, res) => {
    const { patientId, recordId } = req.body;
    try {
        await db.query(
            'INSERT INTO consent_requests (requester_id, patient_id, record_id) VALUES ($1, $2, $3)',
            [req.user.id, patientId, recordId]
        );
        res.json({ message: 'Consent requested' });
    } catch (err) {
        res.status(500).json({ error: 'Request failed' });
    }
};

/**
 * Retrieves consent requests.
 * Patients see pending requests sent to them.
 * Doctors see all requests they have sent.
 */
exports.getRequests = async (req, res) => {
    let query;
    if (req.user.role === 'PATIENT') {
        query = `SELECT cr.*, u.username as requester_name 
                 FROM consent_requests cr 
                 JOIN users u ON cr.requester_id = u.id 
                 WHERE cr.patient_id = $1 AND cr.status = 'PENDING'`;
    } else {
        query = `SELECT cr.*, u.username as patient_name 
                 FROM consent_requests cr 
                 JOIN users u ON cr.patient_id = u.id 
                 WHERE cr.requester_id = $1`;
    }

    const result = await db.query(query, [req.user.id]);
    res.json(result.rows);
};

/**
 * Allows a patient to approve or reject a consent request.
 */
exports.respondConsent = async (req, res) => {
    const { requestId, status } = req.body;
    try {
        const result = await db.query(
            "UPDATE consent_requests SET status = $1, updated_at = NOW() WHERE id = $2 AND patient_id = $3 RETURNING *",
            [status, requestId, req.user.id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Request not found' });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Response failed' });
    }
};

/**
 * Fetches medical records for a patient.
 * Access is granted if:
 * 1. The requester is the patient themselves.
 * 2. The requester has an APPROVED consent request for this patient.
 */
exports.getRecords = async (req, res) => {
    const { patientId } = req.params;
    const requesterId = req.user.id;

    // 1. Check if requester is the patient themselves
    if (parseInt(patientId) === requesterId) {
        const result = await db.query('SELECT * FROM medical_records WHERE patient_id = $1', [patientId]);
        return res.json(result.rows);
    }

    // 2. Check for APPROVED consent
    const consentCheck = await db.query(
        "SELECT * FROM consent_requests WHERE requester_id = $1 AND patient_id = $2 AND status = 'APPROVED'",
        [requesterId, patientId]
    );

    if (consentCheck.rows.length === 0) {
        return res.status(403).json({ error: 'Access denied. Consent required or not yet approved.' });
    }

    // 3. Fetch records
    const result = await db.query('SELECT * FROM medical_records WHERE patient_id = $1', [patientId]);
    res.json(result.rows);
};
