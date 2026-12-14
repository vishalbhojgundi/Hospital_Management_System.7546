import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import doctorService from "../services/doctorService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";

export default function EditDoctor() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);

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

    useEffect(() => {
        doctorService.getById(id)
            .then((response) => {
                setForm({ ...form, ...response.data });
            })
            .catch(() => alert("Unable to load doctor."))
            .finally(() => setLoading(false));
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            await doctorService.update(id, {
                ...form,
                experience: Number(form.experience)
            });
            alert("Doctor updated successfully.");
            navigate("/doctors");
        } catch (error) {
            alert("Unable to update doctor.");
        }
    };

    if (loading) return <Loading />;

    return (
        <div>
            <PageHeader title="Edit Doctor" />

            <form className="form-container" onSubmit={handleSubmit}>
                {Object.keys(form).map((field) => (
                    <div className="form-group" key={field}>
                        <label>{field.replace(/([A-Z])/g, " $1")}</label>
                        <input
                            name={field}
                            value={form[field] ?? ""}
                            onChange={(e) => setForm({
                                ...form,
                                [field]: e.target.value
                            })}
                            type={field === "email" ? "email" :
                                field === "experience" ? "number" : "text"}
                        />
                    </div>
                ))}

                <button type="submit">Update Doctor</button>
                <button type="button" onClick={() => navigate("/doctors")}>
                    Cancel
                </button>
            </form>
        </div>
    );
}