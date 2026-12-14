
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import patientService from "../services/patientService";
import PageHeader from "../components/PageHeader";

const AddPatient = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        gender: "",
        phone: "",
        email: "",
        dateOfBirth: "",
        bloodGroup: "",
        address: ""
    });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            await patientService.create(form);
            alert("Patient added successfully.");
            navigate("/patients");
        } catch {
            alert("Unable to add patient.");
        }
    };

    return (
        <div className="page-container">
            <PageHeader title="Add Patient" />

            <form className="form-container" onSubmit={handleSubmit}>
                {Object.keys(form).map((field) => (
                    <div className="form-group" key={field}>
                        <label>{field.replace(/([A-Z])/g, " $1")}</label>

                        {field === "gender" ? (
                            <select name={field} value={form[field]}
                                onChange={handleChange} required>
                                <option value="">Select Gender</option>
                                <option value="MALE">Male</option>
                                <option value="FEMALE">Female</option>
                                <option value="OTHER">Other</option>
                            </select>
                        ) : field === "dateOfBirth" ? (
                            <input type="date" name={field}
                                value={form[field]} onChange={handleChange} />
                        ) : field === "address" ? (
                            <textarea name={field} value={form[field]}
                                onChange={handleChange} />
                        ) : (
                            <input
                                type={field === "email" ? "email" : "text"}
                                name={field}
                                value={form[field]}
                                onChange={handleChange}
                                required={["firstName", "lastName"].includes(field)}
                            />
                        )}
                    </div>
                ))}

                <button type="submit">Save Patient</button>
                <button type="button" onClick={() => navigate("/patients")}>
                    Cancel
                </button>
            </form>
        </div>
    );
};

export default AddPatient;
