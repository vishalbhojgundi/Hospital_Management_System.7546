
import React, { useEffect, useState } from "react";
import {
    Users,
    Stethoscope,
    CalendarDays,
    BedDouble,
    RefreshCw,
    AlertCircle,
    ArrowUpRight,
    UserPlus,
    CalendarPlus,
    ClipboardPlus,
    Activity,
    ShieldCheck,
    Clock3
} from "lucide-react";

import { Link } from "react-router-dom";

import dashboardService from "../services/dashboardService";
import Loading from "../components/Loading";
import PageHeader from "../components/PageHeader";
import "../styles/dashboard.css";

const Dashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch dashboard information
    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const result = await dashboardService.getDashboard();
            setData(result);

        } catch (err) {
            console.error("Dashboard API Error:", err);

            if (
                err.response?.status === 401 ||
                err.response?.status === 403
            ) {
                setError(
                    "Your session is invalid or expired. Please log in again."
                );
            } else {
                setError(
                    "Unable to load dashboard information. Please check the backend connection."
                );
            }

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    // Loading state
    if (loading) {
        return <Loading message="Loading dashboard..." />;
    }

    // Dashboard statistics
    const cards = [
        {
            title: "Total Patients",
            value: data?.totalPatients ?? 0,
            icon: Users,
            color: "blue",
            note: "Registered patients"
        },
        {
            title: "Total Doctors",
            value: data?.totalDoctors ?? 0,
            icon: Stethoscope,
            color: "green",
            note: "Medical professionals"
        },
        {
            title: "Appointments",
            value: data?.totalAppointments ?? 0,
            icon: CalendarDays,
            color: "orange",
            note: "Scheduled visits"
        },
        {
            title: "Admissions",
            value: data?.totalAdmissions ?? 0,
            icon: BedDouble,
            color: "purple",
            note: "Hospital admissions"
        }
    ];

    // Quick navigation actions
    const quickActions = [
        {
            title: "Register patient",
            description: "Add a new patient profile",
            path: "/patients/add",
            icon: UserPlus,
            color: "blue"
        },
        {
            title: "Book appointment",
            description: "Create an appointment",
            path: "/appointments/add",
            icon: CalendarPlus,
            color: "green"
        },
        {
            title: "Add doctor",
            description: "Register a doctor",
            path: "/doctors/add",
            icon: ClipboardPlus,
            color: "purple"
        }
    ];

    return (
        <div className="page-container dashboard-page">

            {/* Dashboard Header */}
            <PageHeader
                title="Dashboard"
                subtitle="Welcome back. Here is an overview of your hospital operations."
            />

            {/* Error Message */}
            {error && (
                <div className="dashboard-error">
                    <AlertCircle size={20} />

                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={fetchDashboard}
                    >
                        <RefreshCw size={15} />
                        Retry
                    </button>
                </div>
            )}

            {/* Welcome Hero Section */}
            <section className="dashboard-hero">

                <div className="dashboard-hero-content">

                    <span className="dashboard-eyebrow">
                        <Activity size={14} />
                        HOSPITAL OVERVIEW
                    </span>

                    <h2>
                        Care that is coordinated.
                        <br />
                        Management made simpler.
                    </h2>

                    <p>
                        Manage patients, care teams, appointments and hospital
                        operations from one central workspace.
                    </p>

                    <Link
                        to="/patients"
                        className="dashboard-hero-link"
                    >
                        Explore patient records
                        <ArrowUpRight size={16} />
                    </Link>

                </div>

                <div
                    className="dashboard-hero-art"
                    aria-hidden="true"
                >

                    <div className="hero-orbit hero-orbit-one" />

                    <div className="hero-orbit hero-orbit-two" />

                    <div className="hero-medical-icon">
                        <HeartPulseIcon />
                    </div>

                    <div className="hero-floating-chip hero-chip-top">
                        <ShieldCheck size={16} />
                        Care workspace
                    </div>

                    <div className="hero-floating-chip hero-chip-bottom">
                        <Activity size={16} />
                        Connected operations
                    </div>

                </div>

            </section>

            {/* Hospital Statistics */}
            <section className="dashboard-section-block">

                <div className="dashboard-section-title">

                    <div>
                        <span className="section-kicker">
                            AT A GLANCE
                        </span>

                        <h2>Hospital statistics</h2>

                        <p>
                            A quick view of the main records in your system.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="refresh-button"
                        onClick={fetchDashboard}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                </div>

                <div className="dashboard-cards">

                    {cards.map((card, index) => {

                        const Icon = card.icon;

                        return (
                            <article
                                className={`dashboard-card dashboard-card-${card.color}`}
                                key={card.title}
                                style={{
                                    animationDelay: `${index * 70}ms`
                                }}
                            >

                                <div className="dashboard-card-top">

                                    <div
                                        className={`dashboard-card-icon ${card.color}`}
                                    >
                                        <Icon size={23} />
                                    </div>

                                    <span className="dashboard-card-arrow">
                                        <ArrowUpRight size={17} />
                                    </span>

                                </div>

                                <div className="dashboard-card-info">

                                    <p>{card.title}</p>

                                    <h2>{card.value}</h2>

                                    <span>{card.note}</span>

                                </div>

                            </article>
                        );

                    })}

                </div>

            </section>

            {/* Quick Actions and System Information */}
            <section className="dashboard-lower-grid">

                {/* Quick Actions */}
                <div className="dashboard-panel dashboard-quick-panel">

                    <div className="dashboard-panel-heading">

                        <div>
                            <span className="section-kicker">
                                SHORTCUTS
                            </span>

                            <h2>Quick actions</h2>
                        </div>

                        <span className="panel-heading-icon">
                            <Clock3 size={18} />
                        </span>

                    </div>

                    <div className="dashboard-quick-actions">

                        {quickActions.map((action) => {

                            const Icon = action.icon;

                            return (
                                <Link
                                    to={action.path}
                                    className="quick-action"
                                    key={action.title}
                                >

                                    <span
                                        className={`quick-action-icon ${action.color}`}
                                    >
                                        <Icon size={19} />
                                    </span>

                                    <span className="quick-action-copy">

                                        <strong>{action.title}</strong>

                                        <small>{action.description}</small>

                                    </span>

                                    <ArrowUpRight
                                        size={17}
                                        className="quick-action-arrow"
                                    />

                                </Link>
                            );

                        })}

                    </div>

                </div>

                {/* System Information */}
                <div className="dashboard-panel dashboard-info-panel">

                    <div className="dashboard-panel-heading">

                        <div>
                            <span className="section-kicker">
                                WORKSPACE
                            </span>

                            <h2>System information</h2>
                        </div>

                        <span className="panel-heading-icon">
                            <ShieldCheck size={18} />
                        </span>

                    </div>

                    <p className="dashboard-info-copy">
                        Your hospital management workspace brings essential
                        administrative modules together to support organized
                        day-to-day operations.
                    </p>

                    <div className="dashboard-info-list">

                        <div>
                            <span className="info-status-dot" />
                            Patient and doctor records
                        </div>

                        <div>
                            <span className="info-status-dot" />
                            Appointments and admissions
                        </div>

                        <div>
                            <span className="info-status-dot" />
                            Billing, payments and facilities
                        </div>

                    </div>

                </div>

            </section>

        </div>
    );
};

// Medical Heart Icon
const HeartPulseIcon = () => (
    <svg
        viewBox="0 0 64 64"
        role="img"
        aria-label="Medical heart symbol"
    >
        <path
            d="M32 53S8 39 8 22c0-8 6-13 13-13 5 0 9 3 11 7 2-4 6-7 11-7 7 0 13 5 13 13 0 17-24 31-24 31Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinejoin="round"
        />

        <path
            d="M13 31h11l5-10 7 20 5-10h10"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

export default Dashboard;
