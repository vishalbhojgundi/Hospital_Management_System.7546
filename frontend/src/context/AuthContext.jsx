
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

const getRoleNames = (user) => {
    if (!user) return [];

    const names = [
        user.role,
        user.roleName,
        ...(Array.isArray(user.roles)
            ? user.roles.map(role =>
                typeof role === "string" ? role : role?.name
            )
            : []),
        ...(Array.isArray(user.assignedRoles)
            ? user.assignedRoles.map(role => role?.name)
            : [])
    ];

    return names
        .filter(Boolean)
        .map(name => String(name).toUpperCase());
};

const getPermissions = (user) => {
    if (!user) return [];

    const permissions = [
        ...(Array.isArray(user.permissions) ? user.permissions : [])
    ];

    if (Array.isArray(user.assignedRoles)) {
        user.assignedRoles.forEach(role => {
            if (Array.isArray(role?.permissions)) {
                permissions.push(...role.permissions);
            }
        });
    }

    if (Array.isArray(user.roles)) {
        user.roles.forEach(role => {
            if (Array.isArray(role?.permissions)) {
                permissions.push(...role.permissions);
            }
        });
    }

    return permissions;
};

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(() => {
        if (DEMO_MODE) return "demo-token";
        return localStorage.getItem("token");
    });

    const [user, setUser] = useState(() => {
        if (DEMO_MODE) return demoUser;

        try {
            const savedUser = localStorage.getItem("user");
            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            return null;
        }
    });

    const roleNames = getRoleNames(user);

    const isAdmin =
        DEMO_MODE ||
        roleNames.includes("ADMIN") ||
        roleNames.includes("SUPER_ADMIN");

    const hasModuleAccess = (moduleName) => {
        if (DEMO_MODE || isAdmin) return true;

        const permissions = getPermissions(user);

        return permissions.some(permission => {
            if (typeof permission === "string") {
                const value = permission.toUpperCase();

                return (
                    value === "ALL" ||
                    value === moduleName ||
                    value === `${moduleName}:VIEW` ||
                    value === `${moduleName}_VIEW`
                );
            }

            if (permission && typeof permission === "object") {
                const module = String(
                    permission.module ||
                    permission.moduleName ||
                    ""
                ).toUpperCase();

                return (
                    module === moduleName &&
                    permission.enabled !== false
                );
            }

            return false;
        });
    };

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
            throw new Error(
                "Login response does not contain an access token."
            );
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
            value={{
                token,
                user,
                isAuthenticated,
                isAdmin,
                hasModuleAccess,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
