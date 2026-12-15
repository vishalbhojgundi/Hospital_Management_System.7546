
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Save, ArrowLeft } from "lucide-react";

import patientService from "../services/patientService";
import PageHeader from "../components/PageHeader";

const initialForm = {
    firstName: "",
    lastName: "",
    gender: "",
    dateOfBirth: "",
    phone: "",
    email: "",
    bloodGroup: "",
    address: ""
};

export default function AddPatient() {
    const navigate = useNavigate();

    const [form, setForm] = useState(initialForm);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [serverError, setServerError] = useState("");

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
        } else if (form.firstName.trim().length > 100) {
            newErrors.firstName = "First name cannot exceed 100 characters.";
        }

        if (!form.lastName.trim()) {
            newErrors.lastName = "Last name is required.";
        } else if (form.lastName.trim().length > 100) {
            newErrors.lastName = "Last name cannot exceed 100 characters.";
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
        setServerError("");

        if (!validateForm()) return;

        try {
            setLoading(true);

            const payload = {
                ...form,
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                email: form.email.trim() || null,
                phone: form.phone.trim() || null,
                dateOfBirth: form.dateOfBirth || null,
                address: form.address.trim() || null
            };

            await patientService.create(payload);

            window.alert("Patient registered successfully.");
            navigate("/patients");

        } catch (error) {
            console.error("Add patient error:", error);

            setServerError(
                error.response?.data?.message ||
                "Unable to save patient. Please check the information and try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">

            <PageHeader
                title="Add New Patient"
                subtitle="Enter the patient's personal and contact information."
            />

            {serverError && (
                <div className="patient-error" role="alert">
                    {serverError}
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
                            value={form.phone}
                            onChange={handleChange}
                            maxLength="15"
                            placeholder="Enter phone number"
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
                            value={form.email}
                            onChange={handleChange}
                            maxLength="255"
                            placeholder="example@email.com"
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
                            placeholder="Enter residential address"
                        />
                        {errors.address && (
                            <small className="field-error">{errors.address}</small>
                        )}
                    </div>

                </div>

                <div className="patient-form-actions">
                    <button
                        type="submit"
                        disabled={loading}
                        className="patient-primary-button"
                    >
                        <Save size={17} />
                        {loading ? "Saving..." : "Save Patient"}
                    </button>

                    <button
                        type="button"
                        className="patient-secondary-button"
                        onClick={() => navigate("/patients")}
                        disabled={loading}
                    >
                        <ArrowLeft size={17} />
                        Cancel
                    </button>
                </div>

            </form>
        </div>
    );
}
