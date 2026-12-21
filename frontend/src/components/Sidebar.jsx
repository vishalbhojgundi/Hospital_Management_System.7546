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
    ShieldCheck
} from "lucide-react";

const menuItems = [
    { title: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { title: "Patients", path: "/patients", icon: Users },
    { title: "Doctors", path: "/doctors", icon: Stethoscope },
    { title: "Appointments", path: "/appointments", icon: CalendarDays },
    { title: "Admissions", path: "/admissions", icon: BedDouble },
    { title: "Medical Records", path: "/medical-records", icon: ClipboardList },
    { title: "Billing", path: "/billing", icon: FileText },
    { title: "Payments", path: "/payments", icon: CreditCard },
    { title: "Laboratory", path: "/laboratory", icon: FlaskConical },
    { title: "Rooms", path: "/rooms", icon: BedDouble },
    { title: "Staff", path: "/staff", icon: UserCog }
];

const Sidebar = ({ isOpen = false, onNavigate = () => {} }) => {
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
                {menuItems.map((item) => {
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
                <p className="sidebar-copyright">CarePoint · Management portal</p>
            </div>
        </aside>
    );
};

export default Sidebar;
