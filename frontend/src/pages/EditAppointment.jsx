
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import appointmentService from "../services/appointmentService";
import PageHeader from "../components/PageHeader";

export default function EditAppointment() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        patientId: "",
        doctorId: "",
        appointmentDateTime: "",
        reason: "",
        status: "SCHEDULED",
        notes: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Convert backend date into datetime-local format.
    const formatDateTime = (dateValue) => {
        if (!dateValue) return "";

        const date = new Date(dateValue);

        const pad = (value) => String(value).padStart(2, "0");

        return (
            `${date.getFullYear()}-${pad(date.getMonth() + 1)}-` +
            `${pad(date.getDate())}T${pad(date.getHours())}:` +
            `${pad(date.getMinutes())}`
        );
    };

    // Load the existing appointment.
    useEffect(() => {

        const loadAppointment = async () => {
            try {
                setError("");

                const data = await appointmentService.getById(id);

                setForm({
                    patientId: data.patientId ?? "",
                    doctorId: data.doctorId ?? "",
                    appointmentDateTime: formatDateTime(
                        data.appointmentDateTime
                    ),
                    reason: data.reason ?? "",
                    status: data.status ?? "SCHEDULED",
                    notes: data.notes ?? ""
                });

            } catch (err) {
                console.error("Loading appointment error:", err);
                setError("Unable to load appointment details.");

            } finally {
                setLoading(false);
            }
        };

        loadAppointment();

    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // Save updated appointment.
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (Number(form.patientId) <= 0 ||
            Number(form.doctorId) <= 0) {
            setError("Enter valid Patient ID and Doctor ID.");
            return;
        }

        if (!form.appointmentDateTime || !form.reason.trim()) {
            setError("Please complete all required fields.");
            return;
        }

        const updatedData = {
            patientId: Number(form.patientId),
            doctorId: Number(form.doctorId),
            appointmentDateTime: form.appointmentDateTime,
            reason: form.reason.trim(),
            status: form.status,
            notes: form.notes.trim()
        };

        try {
            setSaving(true);

            await appointmentService.update(id, updatedData);

            alert("Appointment updated successfully.");
            navigate("/appointments");

        } catch (err) {
            console.error("Updating appointment error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update appointment. Please check the details."
            );

        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <p>Loading appointment details...</p>;
    }

    if (error && !form.patientId) {
        return (
            <div>
                <PageHeader title="Edit Appointment" />
                <p className="error-message">{error}</p>
                <button onClick={() => navigate("/appointments")}>
                    Back to Appointments
                </button>
            </div>
        );
    }

    return (
        <div>
            <PageHeader
                title={`Edit Appointment #${id}`}
                subtitle="Update appointment information"
            />

            <form
                className="form-container"
                onSubmit={handleSubmit}
            >
                {error && (
                    <div className="error-message" role="alert">
                        {error}
                    </div>
                )}

                <label>Patient ID</label>
                <input
                    type="number"
                    name="patientId"
                    min="1"
                    required
                    value={form.patientId}
                    onChange={handleChange}
                />

                <label>Doctor ID</label>
                <input
                    type="number"
                    name="doctorId"
                    min="1"
                    required
                    value={form.doctorId}
                    onChange={handleChange}
                />

                <label>Appointment Date and Time</label>
                <input
                    type="datetime-local"
                    name="appointmentDateTime"
                    required
                    value={form.appointmentDateTime}
                    onChange={handleChange}
                />

                <label>Reason</label>
                <textarea
                    name="reason"
                    maxLength="500"
                    required
                    value={form.reason}
                    onChange={handleChange}
                />

                <label>Notes</label>
                <textarea
                    name="notes"
                    maxLength="1000"
                    value={form.notes}
                    onChange={handleChange}
                />

                <label>Status</label>
                <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                >
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                    <option value="NO_SHOW">No Show</option>
                </select>

                <button type="submit" disabled={saving}>
                    {saving ? "Updating..." : "Update Appointment"}
                </button>

                <button
                    type="button"
                    onClick={() => navigate("/appointments")}
                >
                    Cancel
                </button>
            </form>
        </div>
    );
}
