import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * Simple login page component.
 */
const Login = () => {
    const { login } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('password123');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await login(username, password, Date.now());
        } catch (err) { alert(err); }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f0f2f5' }}>
            <form onSubmit={handleSubmit} style={{ background: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                <h2 style={{ textAlign: 'center' }}>Consent Bridge</h2>
                <div style={{ marginBottom: '1rem' }}>
                    <label>Username</label>
                    <input type="text" value={username} onChange={e => setUsername(e.target.value)} style={{ width: '100%', padding: '0.5rem' }} />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                    <label>Password</label>
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={{ width: '100%', padding: '0.5rem' }} />
                </div>
                <button type="submit" style={{ width: '100%', padding: '0.75rem', background: '#1a73e8', color: 'white', border: 'none', borderRadius: '4px' }}>Login</button>
                <p style={{ fontSize: '0.8rem', color: '#666' }}>Hint: patient_bob, doctor_smith, pharmacist_jane</p>
            </form>
        </div>
    );
};

export default Login;
