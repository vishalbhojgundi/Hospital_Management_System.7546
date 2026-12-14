import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import appointmentService from "../services/appointmentService";
import PageHeader from "../components/PageHeader";

export default function AddAppointment() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        patientId: "",
        doctorId: "",
        appointmentDate: "",
        reason: "",
        status: "SCHEDULED"
    });

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            await appointmentService.create({
                ...form,
                patientId: Number(form.patientId),
                doctorId: Number(form.doctorId)
            });
            alert("Appointment added successfully.");
            navigate("/appointments");
        } catch {
            alert("Unable to add appointment.");
        }
    };

    return (
        <div>
            <PageHeader title="Add Appointment" />

            <form className="form-container" onSubmit={handleSubmit}>
                <label>Patient ID</label>
                <input type="number" required value={form.patientId}
                    onChange={(e) => setForm({ ...form, patientId: e.target.value })} />

                <label>Doctor ID</label>
                <input type="number" required value={form.doctorId}
                    onChange={(e) => setForm({ ...form, doctorId: e.target.value })} />

                <label>Appointment Date</label>
                <input type="datetime-local" required
                    value={form.appointmentDate}
                    onChange={(e) => setForm({
                        ...form, appointmentDate: e.target.value
                    })} />

                <label>Reason</label>
                <textarea required value={form.reason}
                    onChange={(e) => setForm({ ...form, reason: e.target.value })} />

                <label>Status</label>
                <select value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                </select>

                <button type="submit">Save Appointment</button>
                <button type="button" onClick={() => navigate("/appointments")}>
                    Cancel
                </button>
            </form>
        </div>
    );
}