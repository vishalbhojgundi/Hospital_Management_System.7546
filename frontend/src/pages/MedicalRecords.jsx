
import React, { useEffect, useMemo, useState } from "react";

import medicalRecordService from "../services/medicalRecordService";
import patientService from "../services/patientService";
import doctorService from "../services/doctorService";
import appointmentService from "../services/appointmentService";
import admissionService from "../services/admissionService";

import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";

import "../styles/medical-records.css";

const emptyForm = {
    patientId: "",
    doctorId: "",
    diagnosis: "",
    treatment: "",
    prescription: "",
    notes: "",
    recordDate: new Date().toISOString().slice(0, 10)
};

export default function MedicalRecords() {
    const [records, setRecords] = useState([]);
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [admissions, setAdmissions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState(null);

    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState("");

    // Load all required data
    const loadData = async () => {
        setLoading(true);

        try {
            const [
                recordData,
                patientData,
                doctorData,
                appointmentData,
                admissionData
            ] = await Promise.all([
                medicalRecordService.getAll(),
                patientService.getAll(),
                doctorService.getAll(),
                appointmentService.getAll(),
                admissionService.getAll()
            ]);

            setRecords(Array.isArray(recordData) ? recordData : []);
            setPatients(Array.isArray(patientData) ? patientData : []);
            setDoctors(Array.isArray(doctorData) ? doctorData : []);
            setAppointments(
                Array.isArray(appointmentData) ? appointmentData : []
            );
            setAdmissions(
                Array.isArray(admissionData) ? admissionData : []
            );

        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to load medical records."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Collect patient IDs from appointments and admissions
    const eligiblePatientIds = useMemo(() => {
        const ids = new Set();

        appointments.forEach((appointment) => {
            if (appointment.patientId != null) {
                ids.add(Number(appointment.patientId));
            }
        });

        admissions.forEach((admission) => {
            if (admission.patientId != null) {
                ids.add(Number(admission.patientId));
            }
        });

        return ids;
    }, [appointments, admissions]);

    // Only show patients who have an appointment or admission
    const eligiblePatients = useMemo(() => {
        return patients.filter((patient) =>
            eligiblePatientIds.has(Number(patient.id))
        );
    }, [patients, eligiblePatientIds]);

    // Search medical records
    const filteredRecords = useMemo(() => {
        const term = search.toLowerCase().trim();

        return records.filter((record) =>
            `${record.patientName || ""} ${
                record.doctorName || ""
            } ${record.diagnosis || ""}`
                .toLowerCase()
                .includes(term)
        );
    }, [records, search]);

    // Open Add form
    const openAdd = () => {
        setSelectedRecord(null);
        setForm({
            ...emptyForm,
            recordDate: new Date().toISOString().slice(0, 10)
        });
        setError("");
        setModalOpen(true);
    };

    // Open Edit form
    const openEdit = (record) => {
        setSelectedRecord(record);

        setForm({
            patientId: record.patientId || "",
            doctorId: record.doctorId || "",
            diagnosis: record.diagnosis || "",
            treatment: record.treatment || "",
            prescription: record.prescription || "",
            notes: record.notes || "",
            recordDate:
                record.recordDate ||
                new Date().toISOString().slice(0, 10)
        });

        setError("");
        setModalOpen(true);
    };

    // Handle form changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Save or update medical record
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!form.patientId) {
            setError("Please select a patient.");
            return;
        }

        const payload = {
            ...form,
            patientId: Number(form.patientId),
            doctorId: form.doctorId
                ? Number(form.doctorId)
                : null
        };

        setSaving(true);

        try {
            if (selectedRecord) {
                await medicalRecordService.update(
                    selectedRecord.id,
                    payload
                );
            } else {
                await medicalRecordService.create(payload);
            }

            setModalOpen(false);
            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save medical record."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete medical record
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this medical record?"
        );

        if (!confirmed) return;

        try {
            await medicalRecordService.delete(id);
            await loadData();

        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to delete medical record."
            );
        }
    };

    // View medical record
    const handleView = (record) => {
        alert(
            `Patient: ${record.patientName}\n` +
            `Doctor: ${record.doctorName || "Not assigned"}\n` +
            `Diagnosis: ${record.diagnosis || "—"}\n` +
            `Treatment: ${record.treatment || "—"}\n` +
            `Prescription: ${record.prescription || "—"}\n` +
            `Notes: ${record.notes || "—"}`
        );
    };

    return (
        <div className="medical-records-page">

            <PageHeader
                title="Medical Records"
                subtitle="Manage patient diagnosis, treatment and medical history"
                action={
                    <button
                        className="mr-primary-btn"
                        onClick={openAdd}
                    >
                        + Add Medical Record
                    </button>
                }
            />

            {/* Summary Cards */}
            <div className="mr-summary">

                <div className="mr-summary-card">
                    <span>Total Medical Records</span>
                    <strong>{records.length}</strong>
                </div>

                <div className="mr-summary-card">
                    <span>Registered Patients</span>
                    <strong>{patients.length}</strong>
                </div>

                <div className="mr-summary-card">
                    <span>Available Doctors</span>
                    <strong>{doctors.length}</strong>
                </div>

            </div>

            {/* Search */}
            <div className="mr-toolbar">
                <input
                    type="search"
                    placeholder="Search patient, doctor or diagnosis..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {/* Medical Records Table */}
            {loading ? (
                <Loading />
            ) : (
                <div className="mr-table-wrapper">

                    <table className="mr-table">

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Patient</th>
                                <th>Doctor</th>
                                <th>Diagnosis</th>
                                <th>Record Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredRecords.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="mr-empty"
                                    >
                                        No medical records found.
                                    </td>
                                </tr>
                            ) : (
                                filteredRecords.map((record) => (
                                    <tr key={record.id}>

                                        <td>#{record.id}</td>

                                        <td>
                                            {record.patientName}
                                        </td>

                                        <td>
                                            {record.doctorName ||
                                                "Not assigned"}
                                        </td>

                                        <td>
                                            {record.diagnosis || "—"}
                                        </td>

                                        <td>
                                            {record.recordDate || "—"}
                                        </td>

                                        <td>
                                            <div className="mr-actions">

                                                <button
                                                    onClick={() =>
                                                        handleView(record)
                                                    }
                                                >
                                                    View
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        openEdit(record)
                                                    }
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="mr-delete-btn"
                                                    onClick={() =>
                                                        handleDelete(record.id)
                                                    }
                                                >
                                                    Delete
                                                </button>

                                            </div>
                                        </td>

                                    </tr>
                                ))
                            )}

                        </tbody>

                    </table>

                </div>
            )}

            {/* Add / Edit Modal */}
            {modalOpen && (
                <div className="mr-modal-overlay">

                    <div className="mr-modal">

                        <div className="mr-modal-header">

                            <h2>
                                {selectedRecord
                                    ? "Edit Medical Record"
                                    : "Add Medical Record"}
                            </h2>

                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                            >
                                ×
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="mr-form-grid">

                                {/* Patient Dropdown */}
                                <label>
                                    Patient *

                                    <select
                                        name="patientId"
                                        value={form.patientId}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">
                                            Select patient
                                        </option>

                                        {eligiblePatients.map((patient) => (
                                            <option
                                                key={patient.id}
                                                value={patient.id}
                                            >
                                                {patient.firstName}{" "}
                                                {patient.lastName}
                                                {" "} (ID: {patient.id})
                                            </option>
                                        ))}

                                        {/* Preserve patient during editing */}
                                        {selectedRecord &&
                                            !eligiblePatients.some(
                                                (patient) =>
                                                    Number(patient.id) ===
                                                    Number(form.patientId)
                                            ) && (
                                                <option value={form.patientId}>
                                                    {selectedRecord.patientName}
                                                    {" "} (ID: {form.patientId})
                                                </option>
                                            )}
                                    </select>

                                    {eligiblePatients.length === 0 && (
                                        <small>
                                            No patients have an appointment
                                            or admission yet.
                                        </small>
                                    )}

                                </label>

                                {/* Doctor Dropdown */}
                                <label>
                                    Doctor

                                    <select
                                        name="doctorId"
                                        value={form.doctorId}
                                        onChange={handleChange}
                                    >
                                        <option value="">
                                            No doctor assigned
                                        </option>

                                        {doctors.map((doctor) => (
                                            <option
                                                key={doctor.id}
                                                value={doctor.id}
                                            >
                                                Dr. {doctor.firstName}{" "}
                                                {doctor.lastName}
                                            </option>
                                        ))}
                                    </select>

                                </label>

                                {/* Record Date */}
                                <label>
                                    Record Date *

                                    <input
                                        type="date"
                                        name="recordDate"
                                        value={form.recordDate}
                                        onChange={handleChange}
                                        required
                                    />
                                </label>

                                {/* Diagnosis */}
                                <label className="mr-full-width">
                                    Diagnosis

                                    <textarea
                                        name="diagnosis"
                                        value={form.diagnosis}
                                        onChange={handleChange}
                                        maxLength="1000"
                                    />
                                </label>

                                {/* Treatment */}
                                <label className="mr-full-width">
                                    Treatment

                                    <textarea
                                        name="treatment"
                                        value={form.treatment}
                                        onChange={handleChange}
                                        maxLength="2000"
                                    />
                                </label>

                                {/* Prescription */}
                                <label className="mr-full-width">
                                    Prescription

                                    <textarea
                                        name="prescription"
                                        value={form.prescription}
                                        onChange={handleChange}
                                        maxLength="2000"
                                    />
                                </label>

                                {/* Notes */}
                                <label className="mr-full-width">
                                    Notes

                                    <textarea
                                        name="notes"
                                        value={form.notes}
                                        onChange={handleChange}
                                        maxLength="2000"
                                    />
                                </label>

                            </div>

                            {error && (
                                <p className="mr-error">
                                    {error}
                                </p>
                            )}

                            <div className="mr-modal-actions">

                                <button
                                    type="button"
                                    className="mr-cancel-btn"
                                    onClick={() => setModalOpen(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="mr-primary-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : selectedRecord
                                            ? "Update Record"
                                            : "Save Record"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
}
