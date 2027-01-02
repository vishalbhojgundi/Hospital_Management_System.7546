
import React, { createContext, useContext, useState } from "react";
import authService from "../services/authService";

const AuthContext = createContext(null);

const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";

const demoUser = {
    id: 1,
    username: "Admin",
    email: "admin@hospital.com",
    role: "ADMIN",
    roles: ["ADMIN"],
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

            return {
                accessToken: "demo-token",
                user: demoUser
            };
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

    // Check administrator role
    const isAdmin = (() => {
        if (DEMO_MODE) return true;

        const roles = [
            user?.role,
            ...(Array.isArray(user?.roles)
                ? user.roles.map(role =>
                    typeof role === "string" ? role : role?.name
                )
                : [])
        ];

        return roles.some(role =>
            ["ADMIN", "SUPER_ADMIN"].includes(
                String(role || "").toUpperCase()
            )
        );
    })();

    // Check individual permission required by ProtectedRoute.
    // Demo mode grants access to every module in this public demo.
    const hasPermission = (requiredPermission) => {
        if (DEMO_MODE || isAdmin) return true;

        const permissions = user?.permissions;
        if (!Array.isArray(permissions)) return false;

        const required = String(requiredPermission || "").toUpperCase();

        return permissions.some((permission) => {
            if (typeof permission === "string") {
                return permission.toUpperCase() === required ||
                    permission.toUpperCase() === "ALL";
            }

            if (permission && typeof permission === "object") {
                const candidates = [
                    permission.code,
                    permission.name,
                    permission.permission,
                    permission.permissionName,
                    permission.key
                ];

                return candidates.some(
                    value => String(value || "").toUpperCase() === required
                );
            }

            return false;
        });
    };

    // Check module permissions
    const hasModuleAccess = (moduleName) => {

        if (DEMO_MODE || isAdmin) return true;

        const permissions = user?.permissions;

        if (!Array.isArray(permissions)) return false;

        return permissions.some(permission => {

            if (typeof permission === "string") {
                return permission === "ALL" ||
                    permission.toUpperCase().startsWith(
                        moduleName.toUpperCase()
                    );
            }

            if (typeof permission === "object" && permission !== null) {
                return (
                    permission.module?.toUpperCase() ===
                    moduleName.toUpperCase()
                );
            }

            return false;
        });
    };

    const isAuthenticated = DEMO_MODE || Boolean(token);

    return (
        <AuthContext.Provider
            value={{
                token,
                user,
                isAuthenticated,
                isAdmin,
                hasModuleAccess,
                hasPermission,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
