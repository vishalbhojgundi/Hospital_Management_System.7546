
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Save, ArrowLeft } from "lucide-react";

import doctorService from "../services/doctorService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";

export default function EditDoctor() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        specialization: "",
        qualification: "",
        experienceYears: "",
        gender: "",
        phone: "",
        email: "",
        consultationFee: "",
        availabilityStatus: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [errors, setErrors] = useState({});

    // Load existing doctor information
    useEffect(() => {
        const loadDoctor = async () => {
            try {
                setLoading(true);
                setError("");

                // doctorService already returns response.data
                const doctor = await doctorService.getById(id);

                setForm({
                    firstName: doctor.firstName ?? "",
                    lastName: doctor.lastName ?? "",
                    specialization: doctor.specialization ?? "",
                    qualification: doctor.qualification ?? "",
                    experienceYears: doctor.experienceYears ?? "",
                    gender: doctor.gender ?? "",
                    phone: doctor.phone ?? "",
                    email: doctor.email ?? "",
                    consultationFee: doctor.consultationFee ?? "",
                    availabilityStatus: doctor.availabilityStatus ?? ""
                });

            } catch (err) {
                console.error("Load doctor error:", err);
                setError(
                    err.response?.data?.message ||
                    "Unable to load doctor details."
                );
            } finally {
                setLoading(false);
            }
        };

        loadDoctor();
    }, [id]);

    // Handle input changes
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

    // Validate form
    const validateForm = () => {
        const newErrors = {};

        if (!form.firstName.trim()) {
            newErrors.firstName = "First name is required.";
        }

        if (!form.lastName.trim()) {
            newErrors.lastName = "Last name is required.";
        }

        if (!form.specialization.trim()) {
            newErrors.specialization = "Specialization is required.";
        }

        if (!form.qualification.trim()) {
            newErrors.qualification = "Qualification is required.";
        }

        if (
            form.experienceYears !== "" &&
            (!Number.isInteger(Number(form.experienceYears)) ||
                Number(form.experienceYears) < 0)
        ) {
            newErrors.experienceYears =
                "Experience must be a valid non-negative number.";
        }

        if (
            form.email &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
        ) {
            newErrors.email = "Enter a valid email address.";
        }

        if (
            form.phone &&
            !/^[0-9+\-\s]{7,15}$/.test(form.phone)
        ) {
            newErrors.phone = "Enter a valid phone number.";
        }

        if (
            form.consultationFee !== "" &&
            (!Number.isFinite(Number(form.consultationFee)) ||
                Number(form.consultationFee) < 0)
        ) {
            newErrors.consultationFee =
                "Consultation fee must be zero or greater.";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    // Update doctor
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!validateForm()) return;

        try {
            setSaving(true);

            const updatedDoctor = {
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                specialization: form.specialization.trim(),
                qualification: form.qualification.trim(),
                experienceYears:
                    form.experienceYears === ""
                        ? null
                        : Number(form.experienceYears),
                gender: form.gender || null,
                phone: form.phone.trim() || null,
                email: form.email.trim() || null,
                consultationFee:
                    form.consultationFee === ""
                        ? null
                        : Number(form.consultationFee),
                availabilityStatus:
                    form.availabilityStatus.trim() || null
            };

            await doctorService.update(id, updatedDoctor);

            window.alert("Doctor updated successfully.");
            navigate("/doctors");

        } catch (err) {
            console.error("Update doctor error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update doctor. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <Loading />;
    }

    if (error && !form.firstName && !form.lastName) {
        return (
            <div className="page-container">
                <PageHeader title="Edit Doctor" />

                <div className="patient-error" role="alert">
                    {error}
                </div>

                <button
                    type="button"
                    onClick={() => navigate("/doctors")}
                >
                    Back to Doctors
                </button>
            </div>
        );
    }

    return (
        <div className="page-container">

            <PageHeader
                title={`Edit Doctor #${id}`}
                subtitle="Update the doctor's information."
            />

            {error && (
                <div className="patient-error" role="alert">
                    {error}
                </div>
            )}

            <form
                className="form-container"
                onSubmit={handleSubmit}
                noValidate
            >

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
                        <small className="field-error">
                            {errors.firstName}
                        </small>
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
                        <small className="field-error">
                            {errors.lastName}
                        </small>
                    )}
                </div>

                <div className="form-group">
                    <label htmlFor="specialization">Specialization *</label>
                    <input
                        id="specialization"
                        name="specialization"
                        value={form.specialization}
                        onChange={handleChange}
                        required
                    />
                    {errors.specialization && (
                        <small className="field-error">
                            {errors.specialization}
                        </small>
                    )}
                </div>

                <div className="form-group">
                    <label htmlFor="qualification">Qualification *</label>
                    <input
                        id="qualification"
                        name="qualification"
                        value={form.qualification}
                        onChange={handleChange}
                        required
                    />
                    {errors.qualification && (
                        <small className="field-error">
                            {errors.qualification}
                        </small>
                    )}
                </div>

                <div className="form-group">
                    <label htmlFor="experienceYears">
                        Experience (Years)
                    </label>
                    <input
                        id="experienceYears"
                        name="experienceYears"
                        type="number"
                        min="0"
                        value={form.experienceYears}
                        onChange={handleChange}
                    />
                    {errors.experienceYears && (
                        <small className="field-error">
                            {errors.experienceYears}
                        </small>
                    )}
                </div>

                <div className="form-group">
                    <label htmlFor="gender">Gender</label>
                    <select
                        id="gender"
                        name="gender"
                        value={form.gender}
                        onChange={handleChange}
                    >
                        <option value="">Select Gender</option>
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                    </select>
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
                        <small className="field-error">
                            {errors.phone}
                        </small>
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
                    />
                    {errors.email && (
                        <small className="field-error">
                            {errors.email}
                        </small>
                    )}
                </div>

                <div className="form-group">
                    <label htmlFor="consultationFee">
                        Consultation Fee
                    </label>
                    <input
                        id="consultationFee"
                        name="consultationFee"
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.consultationFee}
                        onChange={handleChange}
                    />
                    {errors.consultationFee && (
                        <small className="field-error">
                            {errors.consultationFee}
                        </small>
                    )}
                </div>

                <div className="form-group">
                    <label htmlFor="availabilityStatus">
                        Availability Status
                    </label>
                    <input
                        id="availabilityStatus"
                        name="availabilityStatus"
                        value={form.availabilityStatus}
                        onChange={handleChange}
                        placeholder="Example: AVAILABLE"
                    />
                </div>

                <div className="patient-form-actions">

                    <button
                        type="submit"
                        className="patient-primary-button"
                        disabled={saving}
                    >
                        <Save size={17} />
                        {saving ? "Updating..." : "Update Doctor"}
                    </button>

                    <button
                        type="button"
                        className="patient-secondary-button"
                        onClick={() => navigate("/doctors")}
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
