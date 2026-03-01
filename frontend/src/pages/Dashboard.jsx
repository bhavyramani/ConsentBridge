import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * Main dashboard component. 
 * Provides different views based on user role (PATIENT vs non-PATIENT).
 */
const Dashboard = () => {
    const { user, api, logout } = useAuth();
    const [requests, setRequests] = useState([]);
    const [patients, setPatients] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState('');
    const [profileText, setProfileText] = useState('');
    const [records, setRecords] = useState({}); // patientId -> record data

    const loadData = async () => {
        try {
            const { data: reqs } = await api.get('consent/requests');
            setRequests(reqs);

            if (user.role === 'PATIENT') {
                const { data: profileResult } = await api.get('profile');
                setProfileText(profileResult?.profile_data?.text || '');
            } else {
                const { data: pts } = await api.get('patients');
                setPatients(pts);
            }
        } catch (err) { console.error(err); alert('Load failed. Check console for details.'); }
    };

    useEffect(() => { loadData(); }, []);

    const handleUpdateProfile = async () => {
        try {
            await api.put('profile', { profile_data: { text: profileText } });
            alert('Profile updated');
        } catch (err) { alert(err.response?.data?.error || 'Update failed'); }
    };

    const handleRequestConsent = async () => {
        try {
            await api.post('consent/request', { patientId: selectedPatient });
            loadData();
        } catch (err) { alert(err.response?.data?.error || 'Request failed'); }
    };

    const handleRespond = async (requestId, status) => {
        try {
            await api.post('consent/respond', { requestId, status });
            loadData();
        } catch (err) { alert(err.response?.data?.error || 'Response failed'); }
    };

    const handleViewRecord = async (patientId) => {
        try {
            const { data } = await api.get(`records/${patientId}`);
            setRecords(prev => ({ ...prev, [patientId]: data }));
        } catch (err) { alert(err.response?.data?.error || 'Access denied'); }
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1>{user.role} Dashboard</h1>
                <button onClick={logout}>Logout</button>
            </div>

            {/* --- Patient View --- */}
            {user.role === 'PATIENT' ? (
                <section>
                    <h3>Consent Requests</h3>
                    {requests.map(req => (
                        <div key={req.id} style={{ border: '1px solid #ccc', padding: '1rem', marginBottom: '1rem' }}>
                            <p>Researcher: {req.requester_name}</p>
                            <button onClick={() => handleRespond(req.id, 'APPROVED')}>Approve</button>
                            <button onClick={() => handleRespond(req.id, 'REJECTED')} style={{ marginLeft: '10px' }}>Reject</button>
                        </div>
                    ))}
                    <hr />
                    <h3>Update Profile (Latest Device Only)</h3>
                    <textarea value={profileText} onChange={e => setProfileText(e.target.value)} rows="4" style={{ width: '100%' }} />
                    <button onClick={handleUpdateProfile}>Update</button>
                </section>
            ) : (
                /* --- Researcher/Pharmacist/Doctor View --- */
                <section>
                    <h3>Request Access</h3>
                    <select value={selectedPatient} onChange={e => setSelectedPatient(e.target.value)}>
                        <option value="">Select Patient</option>
                        {patients.map(p => <option key={p.id} value={p.id}>{p.username}</option>)}
                    </select>
                    <button onClick={handleRequestConsent} style={{ marginLeft: '10px' }}>Request</button>
                    <hr />
                    <h3>My Requests</h3>
                    {requests.map(req => (
                        <div key={req.id} style={{ border: '1px solid #ccc', padding: '1rem', marginBottom: '1rem', borderRadius: '8px' }}>
                            <p>Patient: <strong>{req.patient_name}</strong> | Status: <strong>{req.status}</strong></p>
                            {req.status === 'APPROVED' && (
                                <div style={{ marginTop: '10px' }}>
                                    <button onClick={() => handleViewRecord(req.patient_id)}>
                                        {records[req.patient_id] ? 'Refresh Record' : 'View Record'}
                                    </button>
                                    {records[req.patient_id] && (
                                        <div style={{ background: '#f8f9fa', padding: '1rem', marginTop: '10px', borderRadius: '4px', border: '1px solid #eee' }}>
                                            <h4 style={{ margin: '0 0 10px 0' }}>Patient Records</h4>
                                            <pre style={{ fontSize: '0.85rem' }}>{JSON.stringify(records[req.patient_id], null, 2)}</pre>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </section>
            )}
        </div>
    );
};

export default Dashboard;
