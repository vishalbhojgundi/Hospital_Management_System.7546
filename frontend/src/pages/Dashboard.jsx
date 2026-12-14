
import React, { useEffect, useState } from "react";
import {
    Users, Stethoscope, CalendarDays, BedDouble
} from "lucide-react";
import dashboardService from "../services/dashboardService";
import Loading from "../components/Loading";
import PageHeader from "../components/PageHeader";

const Dashboard = () => {
    const [data, setData] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const result = await dashboardService.getDashboard();
                setData(result);
            } catch (err) {
                setError("Unable to load dashboard information.");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) return <Loading message="Loading dashboard..." />;

    const cards = [
        { title: "Total Patients", value: data.totalPatients ?? 0, icon: Users },
        { title: "Total Doctors", value: data.totalDoctors ?? 0, icon: Stethoscope },
        { title: "Appointments", value: data.totalAppointments ?? 0, icon: CalendarDays },
        { title: "Admissions", value: data.totalAdmissions ?? 0, icon: BedDouble }
    ];

    return (
        <div className="page-container">
            <PageHeader
                title="Dashboard"
                subtitle="Hospital overview and statistics"
            />

            {error && <p className="error-message">{error}</p>}

            <div className="dashboard-cards">
                {cards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div className="dashboard-card" key={card.title}>
                            <Icon size={28} />
                            <h3>{card.title}</h3>
                            <h2>{card.value}</h2>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Dashboard;
