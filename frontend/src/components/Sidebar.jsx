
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
    Pill,
    UserCog
} from "lucide-react";

const menuItems = [
    { title: "Dashboard", path: "/", icon: LayoutDashboard },
    { title: "Patients", path: "/patients", icon: Users },
    { title: "Doctors", path: "/doctors", icon: Stethoscope },
    { title: "Appointments", path: "/appointments", icon: CalendarDays },
    { title: "Admissions", path: "/admissions", icon: BedDouble },
    { title: "Medical Records", path: "/medical-records", icon: ClipboardList },
    { title: "Billing", path: "/billing", icon: FileText },
    { title: "Payments", path: "/payments", icon: CreditCard },
    { title: "Laboratory", path: "/laboratory", icon: FlaskConical },
    { title: "Pharmacy", path: "/pharmacy", icon: Pill },
    { title: "Rooms", path: "/rooms", icon: BedDouble },
    { title: "Staff", path: "/staff", icon: UserCog }
];

const Sidebar = () => {
    return (
        <aside className="sidebar">
            <div className="sidebar-heading">
                <h3>Hospital Menu</h3>
            </div>

            <nav className="sidebar-navigation">
                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === "/"}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? "active" : ""}`
                            }
                        >
                            <Icon size={19} />
                            <span>{item.title}</span>
                        </NavLink>
                    );
                })}
            </nav>
        </aside>
    );
};

export default Sidebar;
