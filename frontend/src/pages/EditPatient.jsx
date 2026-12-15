
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Save, ArrowLeft } from "lucide-react";

import patientService from "../services/patientService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";

export default function EditPatient() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [errors, setErrors] = useState({});

    useEffect(() => {
        const loadPatient = async () => {
            try {
                setLoading(true);
                setError("");

                const patient = await patientService.getById(id);
                setForm({
                    firstName: patient.firstName || "",
                    lastName: patient.lastName || "",
                    gender: patient.gender || "",
                    dateOfBirth: patient.dateOfBirth || "",
                    phone: patient.phone || "",
                    email: patient.email || "",
                    bloodGroup: patient.bloodGroup || "",
                    address: patient.address || ""
                });
            } catch (err) {
                console.error("Load patient error:", err);
                setError("Unable to load this patient. The record may not exist.");
            } finally {
                setLoading(false);
            }
        };

        loadPatient();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));

        setErrors((previous) => ({
            ...previous,
            [name]: ""
        }));
    };

    const validateForm = () => {
        const newErrors = {};

        if (!form.firstName.trim()) {
            newErrors.firstName = "First name is required.";
        }

        if (!form.lastName.trim()) {
            newErrors.lastName = "Last name is required.";
        }

        if (!form.gender) {
            newErrors.gender = "Please select gender.";
        }

        if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
            newErrors.email = "Enter a valid email address.";
        }

        if (form.phone && !/^[0-9+\-\s]{7,15}$/.test(form.phone)) {
            newErrors.phone = "Enter a valid phone number.";
        }

        if (form.dateOfBirth &&
            form.dateOfBirth > new Date().toISOString().split("T")[0]) {
            newErrors.dateOfBirth = "Date of birth cannot be in the future.";
        }

        if (form.address.length > 500) {
            newErrors.address = "Address cannot exceed 500 characters.";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!validateForm()) return;

        try {
            setSaving(true);

            await patientService.update(id, {
                ...form,
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                email: form.email.trim() || null,
                phone: form.phone.trim() || null,
                dateOfBirth: form.dateOfBirth || null,
                address: form.address.trim() || null
            });

            window.alert("Patient updated successfully.");
            navigate("/patients");

        } catch (err) {
            console.error("Update patient error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to update patient. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <Loading />;

    if (!form) {
        return (
            <div className="page-container">
                <PageHeader title="Edit Patient" />
                <div className="patient-error">{error}</div>
                <button
                    type="button"
                    onClick={() => navigate("/patients")}
                >
                    Back to Patients
                </button>
            </div>
        );
    }

    return (
        <div className="page-container">

            <PageHeader
                title={`Edit Patient #${id}`}
                subtitle="Update the patient's information."
            />

            {error && (
                <div className="patient-error" role="alert">
                    {error}
                </div>
            )}

            <form className="form-container" onSubmit={handleSubmit} noValidate>

                <div className="patient-form-grid">

                    <div className="form-group">
                        <label htmlFor="firstName">First Name *</label>
                        <input
                            id="firstName"
                            name="firstName"
                            value={form.firstName}
                            onChange={handleChange}
                            maxLength="100"
                            required
                        />
                        {errors.firstName && (
                            <small className="field-error">{errors.firstName}</small>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="lastName">Last Name *</label>
                        <input
                            id="lastName"
                            name="lastName"
                            value={form.lastName}
                            onChange={handleChange}
                            maxLength="100"
                            required
                        />
                        {errors.lastName && (
                            <small className="field-error">{errors.lastName}</small>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="gender">Gender *</label>
                        <select
                            id="gender"
                            name="gender"
                            value={form.gender}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select gender</option>
                            <option value="MALE">Male</option>
                            <option value="FEMALE">Female</option>
                            <option value="OTHER">Other</option>
                        </select>
                        {errors.gender && (
                            <small className="field-error">{errors.gender}</small>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="dateOfBirth">Date of Birth</label>
                        <input
                            id="dateOfBirth"
                            name="dateOfBirth"
                            type="date"
                            max={new Date().toISOString().split("T")[0]}
                            value={form.dateOfBirth}
                            onChange={handleChange}
                        />
                        {errors.dateOfBirth && (
                            <small className="field-error">{errors.dateOfBirth}</small>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="phone">Phone Number</label>
                        <input
                            id="phone"
                            name="phone"
                            type="tel"
                            maxLength="15"
                            value={form.phone}
                            onChange={handleChange}
                        />
                        {errors.phone && (
                            <small className="field-error">{errors.phone}</small>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            maxLength="255"
                            value={form.email}
                            onChange={handleChange}
                        />
                        {errors.email && (
                            <small className="field-error">{errors.email}</small>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="bloodGroup">Blood Group</label>
                        <select
                            id="bloodGroup"
                            name="bloodGroup"
                            value={form.bloodGroup}
                            onChange={handleChange}
                        >
                            <option value="">Select blood group</option>
                            {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                                (group) => (
                                    <option key={group} value={group}>
                                        {group}
                                    </option>
                                )
                            )}
                        </select>
                    </div>

                    <div className="form-group patient-address-group">
                        <label htmlFor="address">Address</label>
                        <textarea
                            id="address"
                            name="address"
                            rows="3"
                            maxLength="500"
                            value={form.address}
                            onChange={handleChange}
                        />
                        {errors.address && (
                            <small className="field-error">{errors.address}</small>
                        )}
                    </div>

                </div>

                <div className="patient-form-actions">
                    <button
                        type="submit"
                        className="patient-primary-button"
                        disabled={saving}
                    >
                        <Save size={17} />
                        {saving ? "Updating..." : "Update Patient"}
                    </button>

                    <button
                        type="button"
                        className="patient-secondary-button"
                        onClick={() => navigate("/patients")}
                        disabled={saving}
                    >
                        <ArrowLeft size={17} />
                        Cancel
                    </button>
                </div>

            </form>
        </div>
    );
}
