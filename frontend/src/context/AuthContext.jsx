import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('auth-token');
        const username = localStorage.getItem('username');
        if (token && username) {
            setUser({ token, username });
        }
        setLoading(false);
    }, []);

    const login = (token, username) => {
        localStorage.setItem('auth-token', token);
        localStorage.setItem('username', username);
        setUser({ token, username });
    };

    const logout = () => {
        localStorage.removeItem('auth-token');
        localStorage.removeItem('username');
        setUser(null);
    };

    const updateUser = (username) => {
        localStorage.setItem('username', username);
        setUser(prev => ({ ...prev, username }));
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, updateUser, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
