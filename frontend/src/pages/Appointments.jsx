
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import appointmentService from "../services/appointmentService";
import PageHeader from "../components/PageHeader";
import SearchBar from "../components/SearchBar";
import Loading from "../components/Loading";

export default function Appointments() {

    const [appointments, setAppointments] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const loadAppointments = async () => {
        try {
            setError("");

            const data = await appointmentService.getAll();
            setAppointments(Array.isArray(data) ? data : []);

        } catch (err) {
            console.error("Loading appointments error:", err);
            setError("Unable to load appointments.");

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAppointments();
    }, []);

    const deleteAppointment = async (id) => {

        if (!window.confirm("Delete this appointment?")) {
            return;
        }

        try {
            await appointmentService.delete(id);

            setAppointments(previous =>
                previous.filter(item => item.id !== id)
            );

            alert("Appointment deleted successfully.");

        } catch (err) {
            console.error("Delete appointment error:", err);
            alert("Unable to delete appointment.");
        }
    };

    const filtered = appointments.filter(item =>
        [
            item.id,
            item.patientName,
            item.doctorName,
            item.reason,
            item.status
        ]
            .join(" ")
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div>
            <PageHeader
                title="Appointments"
                subtitle="Manage patient appointments"
                action={
                    <button onClick={() =>
                        navigate("/appointments/add")
                    }>
                        Add Appointment
                    </button>
                }
            />

            <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Search appointments..."
            />

            {loading ? (
                <Loading />
            ) : error ? (
                <p className="error-message">{error}</p>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Patient</th>
                                <th>Doctor</th>
                                <th>Date and Time</th>
                                <th>Reason</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan="7">
                                        No appointments found.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map(item => (
                                    <tr key={item.id}>
                                        <td>{item.id}</td>
                                        <td>
                                            {item.patientName}
                                            {" "}
                                            (#{item.patientId})
                                        </td>
                                        <td>
                                            {item.doctorName}
                                            {" "}
                                            (#{item.doctorId})
                                        </td>
                                        <td>
                                            {item.appointmentDateTime
                                                ? new Date(
                                                    item.appointmentDateTime
                                                ).toLocaleString()
                                                : "-"}
                                        </td>
                                        <td>{item.reason}</td>
                                        <td>{item.status}</td>
                                        <td>
                                            <button
                                                type="button"
                                                onClick={() => navigate(`/appointments/edit/${item.id}`)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => deleteAppointment(item.id)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
