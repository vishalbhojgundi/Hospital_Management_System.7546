import React from "react";
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    Stethoscope,
    CalendarDays,
    BedDouble,
    ClipboardList,
    FileText,
    CreditCard,
    FlaskConical,
    UserCog,
    HeartPulse,
    X,
    ShieldCheck,
    UserPlus
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const menuItems = [
    { title: "Dashboard", path: "/dashboard", icon: LayoutDashboard, module: "DASHBOARD" },
    { title: "Patients", path: "/patients", icon: Users, module: "PATIENTS" },
    { title: "Doctors", path: "/doctors", icon: Stethoscope, module: "DOCTORS" },
    { title: "Appointments", path: "/appointments", icon: CalendarDays, module: "APPOINTMENTS" },
    { title: "Admissions", path: "/admissions", icon: BedDouble, module: "ADMISSIONS" },
    { title: "Medical Records", path: "/medical-records", icon: ClipboardList, module: "MEDICAL_RECORDS" },
    { title: "Billing", path: "/billing", icon: FileText, module: "BILLING" },
    { title: "Payments", path: "/payments", icon: CreditCard, module: "PAYMENTS" },
    { title: "Laboratory", path: "/laboratory", icon: FlaskConical, module: "LABORATORY" },
    { title: "Rooms", path: "/rooms", icon: BedDouble, module: "ROOMS" },
    { title: "Staff", path: "/staff", icon: UserCog, module: "STAFF" }
];

const Sidebar = ({ isOpen = false, onNavigate = () => {} }) => {
    const { isAdmin, hasModuleAccess } = useAuth();

    const visibleItems = menuItems.filter(
        item => isAdmin || hasModuleAccess(item.module)
    );

    return (
        <aside className={`sidebar ${isOpen ? "is-open" : ""}`}>
            <div className="sidebar-top">
                <div className="sidebar-brand">
                    <div className="sidebar-brand-icon">
                        <HeartPulse size={23} />
                    </div>
                    <div>
                        <strong>CarePoint</strong>
                        <span>Hospital workspace</span>
                    </div>
                </div>

                <button
                    type="button"
                    className="sidebar-close-button"
                    onClick={onNavigate}
                    aria-label="Close navigation menu"
                >
                    <X size={20} />
                </button>
            </div>

            <div className="sidebar-section-label">MAIN MENU</div>

            <nav className="sidebar-navigation" aria-label="Main navigation">
                {visibleItems.map(item => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={onNavigate}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? "active" : ""}`
                            }
                        >
                            <Icon size={19} strokeWidth={1.9} />
                            <span>{item.title}</span>
                        </NavLink>
                    );
                })}

                {isAdmin && (
                    <>
                        <div className="sidebar-section-label">
                            ACCESS MANAGEMENT
                        </div>

                        <NavLink
                            to="/roles"
                            onClick={onNavigate}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? "active" : ""}`
                            }
                        >
                            <ShieldCheck size={19} />
                            <span>Role Management</span>
                        </NavLink>

                        <NavLink
                            to="/employees"
                            onClick={onNavigate}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? "active" : ""}`
                            }
                        >
                            <UserPlus size={19} />
                            <span>Employee Management</span>
                        </NavLink>
                    </>
                )}
            </nav>

            <div className="sidebar-bottom">
                <div className="sidebar-security-card">
                    <div className="sidebar-security-icon">
                        <ShieldCheck size={18} />
                    </div>
                    <div>
                        <strong>Workspace secure</strong>
                        <span>Hospital administration</span>
                    </div>
                </div>

                <p className="sidebar-copyright">
                    CarePoint · Management portal
                </p>
            </div>
        </aside>
    );
};

export default Sidebar;