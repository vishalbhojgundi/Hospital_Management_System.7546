
import React, { createContext, useContext, useState } from "react";
import authService from "../services/authService";

const AuthContext = createContext(null);

const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";

const demoUser = {
    id: 1,
    username: "Admin",
    email: "admin@hospital.com",
    role: "ADMIN",
    permissions: ["ALL"]
};

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(() => {
        if (DEMO_MODE) return "demo-token";
        return localStorage.getItem("token");
    });

    const [user, setUser] = useState(() => {
        if (DEMO_MODE) return demoUser;

        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const login = async (email, password) => {
        if (DEMO_MODE) {
            setToken("demo-token");
            setUser(demoUser);
            return { accessToken: "demo-token", user: demoUser };
        }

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
        if (!DEMO_MODE) {
            authService.logout();
            localStorage.removeItem("token");
            localStorage.removeItem("user");
        }

        setToken(null);
        setUser(null);
    };

    const isAuthenticated = DEMO_MODE || Boolean(token);

    return (
        <AuthContext.Provider
            value={{ token, user, isAuthenticated, login, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
