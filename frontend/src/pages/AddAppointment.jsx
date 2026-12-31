
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import appointmentService from "../services/appointmentService";
import PageHeader from "../components/PageHeader";

export default function AddAppointment() {

    const navigate = useNavigate();

    const [form, setForm] = useState({
        patientId: "",
        doctorId: "",
        appointmentDateTime: "",
        reason: "",
        notes: ""
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (Number(form.patientId) <= 0 ||
            Number(form.doctorId) <= 0) {
            setError("Enter valid Patient ID and Doctor ID.");
            return;
        }

        if (!form.appointmentDateTime) {
            setError("Please select an appointment date and time.");
            return;
        }

        if (!form.reason.trim()) {
            setError("Please enter the appointment reason.");
            return;
        }

        const appointmentData = {
            patientId: Number(form.patientId),
            doctorId: Number(form.doctorId),
            appointmentDateTime: form.appointmentDateTime,
            reason: form.reason.trim(),
            notes: form.notes.trim()
        };

        try {
            setSaving(true);

            const created = await appointmentService.create(appointmentData);

            const notification = created?.approvalNotificationStatus;

            if (notification === "SENT" || notification === "SUBMITTED") {
                alert("Appointment saved as Pending Approval. Email approval request sent successfully to the doctor.");
            } else {
                alert(`Appointment saved as Pending Approval. Email notification status: ${notification || "UNKNOWN"}. Please check email configuration.`);
            }
            navigate("/appointments");

        } catch (err) {
            console.error("Appointment creation error:", err);

            const message =
                err.response?.data?.message ||
                err.response?.data?.error ||
                (typeof err.response?.data === "string"
                    ? err.response.data
                    : null) ||
                "Unable to add appointment. Check the entered IDs and details.";

            setError(message);

        } finally {
            setSaving(false);
        }
    };

    return (
        <div>
            <PageHeader title="Add Appointment" />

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

                <button type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save Appointment"}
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
