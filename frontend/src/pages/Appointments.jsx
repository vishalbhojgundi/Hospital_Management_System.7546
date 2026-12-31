
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus, Search, Pencil, Trash2, X, CalendarDays, RefreshCw
} from "lucide-react";

import appointmentService from "../services/appointmentService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";
import "../styles/appointments.css";

export default function Appointments() {
    const [appointments, setAppointments] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const loadAppointments = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await appointmentService.getAll();
            setAppointments(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Loading appointments error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load appointments."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAppointments();
    }, []);

    const deleteAppointment = async (id) => {
        if (!window.confirm("Are you sure you want to delete this appointment?")) {
            return;
        }

        try {
            await appointmentService.delete(id);

            setAppointments(previous =>
                previous.filter(item => item.id !== id)
            );
        } catch (err) {
            console.error("Delete appointment error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to delete appointment."
            );
        }
    };

    const filtered = appointments.filter(item =>
        [
            item.id,
            item.patientName,
            item.doctorName,
            item.reason,
            item.status
        ].join(" ").toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="appointments-page">

            <PageHeader
                title="Appointments"
                subtitle="Manage patient appointments and schedules."
                action={
                    <button
                        className="appointment-add-button"
                        onClick={() => navigate("/appointments/add")}
                    >
                        <Plus size={18} />
                        <span>Add Appointment</span>
                    </button>
                }
            />

            <div className="appointments-toolbar">
                <div className="appointment-search-box">
                    <Search size={20} />

                    <input
                        type="text"
                        placeholder="Search patient, doctor, reason or status..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    {search && (
                        <button
                            type="button"
                            className="appointment-search-clear"
                            onClick={() => setSearch("")}
                            title="Clear search"
                        >
                            <X size={18} />
                        </button>
                    )}
                </div>

                <span className="appointment-record-count">
                    {filtered.length} appointments
                </span>

                <button
                    className="appointment-refresh-button"
                    onClick={loadAppointments}
                    disabled={loading}
                    title="Refresh appointments"
                >
                    <RefreshCw size={17} />
                </button>
            </div>

            {error && (
                <div className="appointment-error">
                    <span>{error}</span>
                    <button onClick={() => setError("")}>
                        <X size={17} />
                    </button>
                </div>
            )}

            <div className="appointments-table-card">
                <div className="appointments-table-heading">
                    <div>
                        <h3>Appointment Records</h3>
                        <p>View and manage scheduled appointments.</p>
                    </div>
                    <CalendarDays size={22} />
                </div>

                {loading ? (
                    <Loading />
                ) : (
                    <div className="table-container">
                        <table className="appointments-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Patient</th>
                                    <th>Doctor</th>
                                    <th>Date and Time</th>
                                    <th>Reason</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="appointment-empty">
                                            No appointments found.
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map(item => (
                                        <tr key={item.id}>
                                            <td>#{item.id}</td>

                                            <td className="appointment-person">
                                                {item.patientName || "-"}
                                                <small>Patient #{item.patientId}</small>
                                            </td>

                                            <td className="appointment-person">
                                                {item.doctorName || "-"}
                                                <small>Doctor #{item.doctorId}</small>
                                            </td>

                                            <td>
                                                {item.appointmentDateTime
                                                    ? new Date(
                                                        item.appointmentDateTime
                                                    ).toLocaleString()
                                                    : "-"}
                                            </td>

                                            <td>{item.reason || "-"}</td>

                                            <td>
                                                <span className={`appointment-status ${String(item.status || "").toLowerCase()}`}>
                                                    {(item.status || "UNKNOWN").replaceAll("_", " ")}
                                                </span>
                                                {item.status === "PENDING_APPROVAL" && (
                                                    <small className={`appointment-notification ${String(item.approvalNotificationStatus || "").toLowerCase()}`}>
                                                        WhatsApp: {(item.approvalNotificationStatus || "PENDING").replaceAll("_", " ")}
                                                    </small>
                                                )}
                                            </td>

                                            <td>
                                                <div className="appointment-actions">
                                                    <button
                                                        className="appointment-edit-button"
                                                        onClick={() => navigate(
                                                            `/appointments/edit/${item.id}`
                                                        )}
                                                    >
                                                        <Pencil size={14} />
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="appointment-delete-button"
                                                        onClick={() => deleteAppointment(item.id)}
                                                    >
                                                        <Trash2 size={14} />
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
