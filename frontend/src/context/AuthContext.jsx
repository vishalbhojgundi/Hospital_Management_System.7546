import React, { createContext, useContext, useState } from "react";
import authService from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(() => localStorage.getItem("token"));

    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user")) || null;
        } catch {
            return null;
        }
    });

    const login = async (email, password) => {
        const data = await authService.login(email, password);

        if (!data.accessToken) {
            throw new Error("Access token missing from login response.");
        }

       const loggedInUser = {
           userId: data.userId,
           username: data.username,
           email: data.email,
           role: data.role,
           assignedRoleIds: data.assignedRoleIds || [],
           assignedRoleNames: data.assignedRoleNames || [],
           permissions: Array.isArray(data.permissions)
               ? data.permissions
               : []
       };

        localStorage.setItem("token", data.accessToken);
        localStorage.setItem("user", JSON.stringify(loggedInUser));

        setToken(data.accessToken);
        setUser(loggedInUser);

        return data;
    };

    const logout = () => {
        authService.logout();
        localStorage.removeItem("user");
        setToken(null);
        setUser(null);
    };

    const isAdmin = user?.role === "ADMIN";

    const hasPermission = (permission) => {
        if (isAdmin) return true;

        return user?.permissions?.includes("ALL") ||
            user?.permissions?.includes(permission) ||
            false;
    };

    const hasModuleAccess = (module) => {
        return hasPermission(`${module}_VIEW`);
    };

    return (
        <AuthContext.Provider
            value={{
                token,
                user,
                isAuthenticated: Boolean(token && user),
                isAdmin,
                login,
                logout,
                hasPermission,
                hasModuleAccess
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
};