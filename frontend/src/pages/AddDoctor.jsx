import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import doctorService from "../services/doctorService";
import PageHeader from "../components/PageHeader";

export default function AddDoctor() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        specialization: "",
        qualification: "",
        experience: "",
        gender: "",
        phone: "",
        email: ""
    });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            await doctorService.create({
                ...form,
                experience: Number(form.experience)
            });
            alert("Doctor added successfully.");
            navigate("/doctors");
        } catch (error) {
            alert("Unable to add doctor.");
        }
    };

    return (
        <div>
            <PageHeader title="Add Doctor" subtitle="Enter doctor information" />

            <form className="form-container" onSubmit={handleSubmit}>
                {Object.keys(form).map((field) => (
                    <div className="form-group" key={field}>
                        <label>{field.replace(/([A-Z])/g, " $1")}</label>
                        <input
                            name={field}
                            value={form[field]}
                            onChange={handleChange}
                            type={field === "email" ? "email" :
                                field === "experience" ? "number" : "text"}
                            required={["firstName", "lastName",
                                "specialization"].includes(field)}
                        />
                    </div>
                ))}

                <button type="submit">Save Doctor</button>
                <button type="button" onClick={() => navigate("/doctors")}>
                    Cancel
                </button>
            </form>
        </div>
    );
}