
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import patientService from "../services/patientService";
import PageHeader from "../components/PageHeader";

const EditPatient = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState(null);

    useEffect(() => {
        patientService.getById(id)
            .then(setForm)
            .catch(() => alert("Unable to load patient."));
    }, [id]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            await patientService.update(id, form);
            alert("Patient updated successfully.");
            navigate("/patients");
        } catch {
            alert("Unable to update patient.");
        }
    };

    if (!form) return <p>Loading patient...</p>;

    return (
        <div className="page-container">
            <PageHeader title="Edit Patient" />

            <form className="form-container" onSubmit={handleSubmit}>
                {Object.keys(form)
                    .filter((field) => field !== "id")
                    .map((field) => (
                        <div className="form-group" key={field}>
                            <label>{field}</label>
                            <input
                                name={field}
                                value={form[field] ?? ""}
                                onChange={handleChange}
                            />
                        </div>
                    ))}

                <button type="submit">Update Patient</button>
                <button type="button" onClick={() => navigate("/patients")}>
                    Cancel
                </button>
            </form>
        </div>
    );
};

export default EditPatient;
