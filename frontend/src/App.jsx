import React from 'react';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

/**
 * Root component that handles conditional rendering based on authentication state.
 */
function App() {
    const { user } = useAuth();

    return (
        <div className="App">
            {user ? <Dashboard /> : <Login />}
        </div>
    );
}

export default App;
