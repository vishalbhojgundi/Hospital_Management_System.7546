
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import patientService from "../services/patientService";
import PageHeader from "../components/PageHeader";

const PatientDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [patient, setPatient] = useState(null);

    useEffect(() => {
        patientService.getById(id)
            .then(setPatient)
            .catch(() => alert("Unable to load patient details."));
    }, [id]);

    if (!patient) return <p>Loading patient details...</p>;

    return (
        <div className="page-container">
            <PageHeader title="Patient Details" />

            <div className="details-card">
                {Object.entries(patient).map(([key, value]) => (
                    <p key={key}>
                        <strong>{key}:</strong> {value ?? "-"}
                    </p>
                ))}
            </div>

            <button onClick={() => navigate("/patients")}>
                Back to Patients
            </button>
        </div>
    );
};

export default PatientDetails;
