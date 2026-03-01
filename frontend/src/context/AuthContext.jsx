import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

/**
 * Context for managing user authentication state and API interactions.
 */
const AuthContext = createContext();

/**
 * Provider component that wraps the app and provides authentication state.
 */
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const API_URL = 'http://localhost:8080/api/';

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        if (token && userData) {
            setUser(JSON.parse(userData));
        }
        setLoading(false);
    }, []);

    /**
     * Authenticates a user via the backend and stores the token/user data.
     * 
     * @param {string} username
     * @param {string} password
     * @param {string} login_timestamp - Optional timestamp for concurrency control.
     */
    const login = async (username, password, login_timestamp) => {
        try {
            const { data } = await axios.post(`${API_URL}/auth/login`, { username, password, login_timestamp });
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data));
            setUser(data);
            return data;
        } catch (err) {
            throw err.response?.data?.error || 'Login failed';
        }
    };

    /**
     * Clears authentication data and logs the user out.
     */
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    /**
     * Axios instance with a request interceptor to automatically attach the JWT.
     */
    const api = axios.create({ baseURL: API_URL });
    api.interceptors.request.use(config => {
        const token = localStorage.getItem('token');
        if (token) config.headers.Authorization = `Bearer ${token}`;
        return config;
    });

    return (
        <AuthContext.Provider value={{ user, login, logout, api, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
