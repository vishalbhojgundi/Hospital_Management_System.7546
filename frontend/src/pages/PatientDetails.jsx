
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Pencil, ArrowLeft } from "lucide-react";

import patientService from "../services/patientService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";

export default function PatientDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadPatient = async () => {
            try {
                setLoading(true);
                const result = await patientService.getById(id);
                setPatient(result);
            } catch (err) {
                console.error("Patient details error:", err);
                setError("Unable to load patient details.");
            } finally {
                setLoading(false);
            }
        };

        loadPatient();
    }, [id]);

    if (loading) return <Loading />;

    if (error || !patient) {
        return (
            <div className="page-container">
                <PageHeader title="Patient Details" />
                <div className="patient-error">
                    {error || "Patient not found."}
                </div>
                <button
                    type="button"
                    onClick={() => navigate("/patients")}
                >
                    Back to Patients
                </button>
            </div>
        );
    }

    const fields = [
        ["Patient ID", patient.id],
        ["First Name", patient.firstName],
        ["Last Name", patient.lastName],
        ["Gender", patient.gender],
        ["Date of Birth", patient.dateOfBirth],
        ["Phone Number", patient.phone],
        ["Email Address", patient.email],
        ["Blood Group", patient.bloodGroup],
        ["Address", patient.address]
    ];

    return (
        <div className="page-container">

            <PageHeader
                title="Patient Details"
                subtitle={`Complete information for patient #${patient.id}`}
                action={
                    <button
                        type="button"
                        className="patient-primary-button"
                        onClick={() => navigate(`/patients/edit/${patient.id}`)}
                    >
                        <Pencil size={17} />
                        Edit Patient
                    </button>
                }
            />

            <div className="patient-details-card">

                {fields.map(([label, value]) => (
                    <div className="patient-detail-item" key={label}>
                        <span>{label}</span>
                        <strong>{value || "-"}</strong>
                    </div>
                ))}

            </div>

            <button
                type="button"
                className="patient-secondary-button"
                onClick={() => navigate("/patients")}
            >
                <ArrowLeft size={17} />
                Back to Patients
            </button>

        </div>
    );
}
