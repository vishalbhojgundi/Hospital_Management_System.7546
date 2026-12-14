
import React, { createContext, useContext, useState } from "react";
import authService from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(
        () => localStorage.getItem("token")
    );

    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const login = async (email, password) => {
        const data = await authService.login(email, password);

        const receivedToken = data.accessToken;

        if (!receivedToken) {
            throw new Error("Login response does not contain an access token.");
        }

        localStorage.setItem("token", receivedToken);
        setToken(receivedToken);

        if (data.user) {
            localStorage.setItem("user", JSON.stringify(data.user));
            setUser(data.user);
        }

        return data;
    };

    const logout = () => {
        authService.logout();
        setToken(null);
        setUser(null);
    };

    const isAuthenticated = Boolean(token);

    return (
        <AuthContext.Provider
            value={{ token, user, isAuthenticated, login, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
