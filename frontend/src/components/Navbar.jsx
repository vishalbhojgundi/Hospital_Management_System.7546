import React from "react";
import { LogOut, UserCircle, Menu, Activity } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Navbar = ({ onMenuClick }) => {
    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
        window.location.href = "/login";
    };

    return (
        <header className="top-navbar">
            <div className="navbar-left">
                <button
                    type="button"
                    className="navbar-menu-button"
                    onClick={onMenuClick}
                    aria-label="Open navigation menu"
                >
                    <Menu size={21} />
                </button>

                <div className="navbar-brand">
                    <div className="navbar-logo-wrap">
                        <img
                            src="/hospital-logo.png"
                            alt="Hospital logo"
                            className="navbar-logo"
                        />
                    </div>
                    <div className="navbar-brand-copy">
                        <h2>Hospital Management</h2>
                        <span><Activity size={12} /> Administration System</span>
                    </div>
                </div>
            </div>

            <div className="navbar-user">
                <div className="navbar-user-details">
                    <UserCircle size={20} />
                    <span>{user?.name || user?.fullName || user?.email || "Admin"}</span>
                </div>

                <button
                    type="button"
                    className="logout-button"
                    onClick={handleLogout}
                >
                    <LogOut size={16} />
                    <span>Logout</span>
                </button>
            </div>
        </header>
    );
};

export default Navbar;
