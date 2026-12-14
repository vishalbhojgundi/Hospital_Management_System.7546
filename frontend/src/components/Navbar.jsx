
import React from "react";
import { LogOut, UserCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
        window.location.href = "/login";
    };

    return (
        <header className="top-navbar">
            <div className="navbar-brand">
                <img
                    src="/hospital-logo.png"
                    alt="Hospital logo"
                    className="navbar-logo"
                />

                <div>
                    <h2>Hospital Management</h2>
                    <span>Administration System</span>
                </div>
            </div>

            <div className="navbar-user">
                <UserCircle size={22} />

                <span>
                    {user?.name || user?.fullName || user?.email || "Admin"}
                </span>

                <button
                    type="button"
                    className="logout-button"
                    onClick={handleLogout}
                >
                    <LogOut size={17} />
                    Logout
                </button>
            </div>
        </header>
    );
};

export default Navbar;
