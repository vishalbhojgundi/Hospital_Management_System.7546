
import React, { useEffect, useState } from "react";

import {
    Users,
    Stethoscope,
    CalendarDays,
    BedDouble,
    RefreshCw,
    AlertCircle
} from "lucide-react";

import dashboardService from "../services/dashboardService";
import Loading from "../components/Loading";
import PageHeader from "../components/PageHeader";

const Dashboard = () => {

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {

        try {
            setLoading(true);
            setError("");

            const result = await dashboardService.getDashboard();

            setData(result);

        } catch (err) {

            console.error("Dashboard API Error:", err);

            if (err.response?.status === 401 ||
                err.response?.status === 403) {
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

    if (loading) {
        return <Loading message="Loading dashboard..." />;
    }

    const cards = [
        {
            title: "Total Patients",
            value: data?.totalPatients ?? 0,
            icon: Users,
            color: "blue"
        },
        {
            title: "Total Doctors",
            value: data?.totalDoctors ?? 0,
            icon: Stethoscope,
            color: "green"
        },
        {
            title: "Appointments",
            value: data?.totalAppointments ?? 0,
            icon: CalendarDays,
            color: "orange"
        },
        {
            title: "Admissions",
            value: data?.totalAdmissions ?? 0,
            icon: BedDouble,
            color: "purple"
        }
    ];

  return (
      <div className="page-container dashboard-page">
            <PageHeader
                title="Dashboard"
                subtitle="Welcome to your hospital administration dashboard."
            />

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

            <div className="dashboard-welcome">
                <div>
                    <h2>Hospital Overview</h2>
                    <p>
                        Monitor your hospital activities and important statistics.
                    </p>
                </div>

                <button
                    type="button"
                    className="refresh-button"
                    onClick={fetchDashboard}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            <div className="dashboard-cards">

                {cards.map((card) => {

                    const Icon = card.icon;

                    return (
                        <div
                            className="dashboard-card"
                            key={card.title}
                        >
                            <div className={`dashboard-card-icon ${card.color}`}>
                                <Icon size={25} />
                            </div>

                            <div className="dashboard-card-info">
                                <p>{card.title}</p>
                                <h2>{card.value}</h2>
                            </div>
                        </div>
                    );
                })}

            </div>

            <div className="dashboard-section">

                <div className="dashboard-section-heading">
                    <h2>System Information</h2>
                </div>

                <p>
                    Your hospital management dashboard provides a central
                    overview of patients, doctors, appointments and admissions.
                </p>

            </div>

        </div>
    );
};

export default Dashboard;
