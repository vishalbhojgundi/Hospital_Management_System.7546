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
    const navigate = useNavigate();


const loadAppointments = async () => {
    try {
        const appointmentsData = await appointmentService.getAll();

        setAppointments(
            Array.isArray(appointmentsData) ? appointmentsData : []
        );

    } catch (error) {
        console.error("Appointments API Error:", error);
        alert("Unable to load appointments. Please check the backend.");
        setAppointments([]);
    } finally {
        setLoading(false);
    }
};


    useEffect(() => {
        loadAppointments();
    }, []);

    const deleteAppointment = async (id) => {
        if (!window.confirm("Delete this appointment?")) return;

        try {
            await appointmentService.delete(id);
            loadAppointments();
        } catch {
            alert("Unable to delete appointment.");
        }
    };

    const filtered = appointments.filter((item) =>
        `${item.status} ${item.reason} ${item.id}`
            .toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <PageHeader title="Appointments"
                subtitle="Manage patient appointments"
                action={
                    <button onClick={() => navigate("/appointments/add")}>
                        Add Appointment
                    </button>
                }
            />

            <SearchBar value={search} onChange={setSearch}
                placeholder="Search appointments..." />

            {loading ? <Loading /> : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Patient ID</th>
                                <th>Doctor ID</th>
                                <th>Date</th>
                                <th>Reason</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((item) => (
                                <tr key={item.id}>
                                    <td>{item.id}</td>
                                    <td>{item.patientId}</td>
                                    <td>{item.doctorId}</td>
                                    <td>{item.appointmentDate}</td>
                                    <td>{item.reason}</td>
                                    <td>{item.status}</td>
                                    <td>
                                        <button onClick={() =>
                                            deleteAppointment(item.id)}>
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}