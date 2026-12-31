import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2, XCircle, CalendarDays, Clock3, Stethoscope } from "lucide-react";
import appointmentService from "../services/appointmentService";
import "../styles/doctor-appointment-approval.css";

export default function DoctorAppointmentApproval() {
    const { token = "" } = useParams();
    const [appointment, setAppointment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [finished, setFinished] = useState(false);

    useEffect(() => {
        let active = true;
        const load = async () => {
            if (!token) {
                setError("The approval link is missing its security token.");
                setLoading(false);
                return;
            }
            try {
                const data = await appointmentService.getDoctorApproval(token);
                if (active) setAppointment(data);
           } catch (err) {
               console.error("Doctor approval error:", err);

               if (active) {
                   const status = err.response?.status;
                   const backendMessage = err.response?.data?.message;

                   setError(
                       backendMessage ||
                       (status
                           ? `Backend error: HTTP ${status}. ${err.message}`
                           : `Cannot connect to backend: ${err.message}`)
                   );
               }
           }finally {
                if (active) setLoading(false);
            }
        };
        load();
        return () => { active = false; };
    }, [token]);

    const decide = async (decision) => {
        if (!window.confirm(`Are you sure you want to ${decision.toLowerCase()} this appointment?`)) return;
        try {
            setSaving(true);
            const result = await appointmentService.submitDoctorDecision(token, decision);
            setAppointment(result);
            setFinished(true);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save your decision. The link may have expired or already been used."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <main className="doctor-approval-page"><section className="doctor-approval-card">Loading appointment request...</section></main>;

    return (
        <main className="doctor-approval-page">
            <section className="doctor-approval-card">
                <div className="doctor-approval-brand">
                    <span className="doctor-approval-logo"><Stethoscope size={25} /></span>
                    <div><strong>Hospital Management</strong><small>Doctor Appointment Approval</small></div>
                </div>

                {error ? (
                    <div className="doctor-approval-result error">
                        <XCircle size={42} />
                        <h2>Unable to process request</h2>
                        <p>{error}</p>
                    </div>
                ) : (
                    <>
                        <div className="doctor-approval-heading">
                            <h1>Appointment request</h1>
                            <p>Please review the details and choose your decision.</p>
                        </div>

                        <div className="doctor-approval-details">
                            <div><span>Patient</span><strong>{appointment?.patientName}</strong></div>
                            <div><span>Doctor</span><strong>{appointment?.doctorName}</strong></div>
                            <div><span>Date and time</span><strong><CalendarDays size={16} /> {appointment?.appointmentDateTime ? new Date(appointment.appointmentDateTime).toLocaleString() : "-"}</strong></div>
                            <div><span>Reason</span><strong>{appointment?.reason || "-"}</strong></div>
                            <div><span>Current status</span><strong>{appointment?.status?.replaceAll("_", " ")}</strong></div>
                            {appointment?.expiresAt && <div><span>Approval link expires</span><strong><Clock3 size={16} /> {new Date(appointment.expiresAt).toLocaleString()}</strong></div>}
                        </div>

                        {finished ? (
                            <div className={`doctor-approval-result ${appointment?.status === "CONFIRMED" ? "success" : "rejected"}`}>
                                {appointment?.status === "CONFIRMED" ? <CheckCircle2 size={42} /> : <XCircle size={42} />}
                                <h2>{appointment?.status === "CONFIRMED" ? "Appointment approved" : "Appointment rejected"}</h2>
                                <p>Your decision has been saved. You can close this page.</p>
                            </div>
                        ) : appointment?.status === "PENDING_APPROVAL" ? (
                            <div className="doctor-approval-actions">
                                <button className="doctor-approve-button" disabled={saving} onClick={() => decide("APPROVE")}>
                                    <CheckCircle2 size={18} /> {saving ? "Saving..." : "Approve appointment"}
                                </button>
                                <button className="doctor-reject-button" disabled={saving} onClick={() => decide("REJECT")}>
                                    <XCircle size={18} /> Reject appointment
                                </button>
                            </div>
                        ) : (
                            <div className="doctor-approval-result">
                                <p>This appointment has already been processed.</p>
                            </div>
                        )}
                    </>
                )}
            </section>
        </main>
    );
}
