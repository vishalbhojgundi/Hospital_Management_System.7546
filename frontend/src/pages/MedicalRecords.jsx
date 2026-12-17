
import React, { useEffect, useMemo, useState } from "react";
import medicalRecordService from "../services/medicalRecordService";
import patientService from "../services/patientService";
import doctorService from "../services/doctorService";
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
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState("");

    const loadData = async () => {
        setLoading(true);
        try {
            const [recordData, patientData, doctorData] = await Promise.all([
                medicalRecordService.getAll(),
                patientService.getAll(),
                doctorService.getAll()
            ]);

            setRecords(Array.isArray(recordData) ? recordData : []);
            setPatients(Array.isArray(patientData) ? patientData : []);
            setDoctors(Array.isArray(doctorData) ? doctorData : []);
        } catch (err) {
            alert(err.response?.data?.message || "Unable to load medical records.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredRecords = useMemo(() => {
        const term = search.toLowerCase();
        return records.filter(record =>
            `${record.patientName || ""} ${record.doctorName || ""} ${record.diagnosis || ""}`
                .toLowerCase().includes(term)
        );
    }, [records, search]);

    const openAdd = () => {
        setSelectedRecord(null);
        setForm(emptyForm);
        setError("");
        setModalOpen(true);
    };

    const openEdit = (record) => {
        setSelectedRecord(record);
        setForm({
            patientId: record.patientId || "",
            doctorId: record.doctorId || "",
            diagnosis: record.diagnosis || "",
            treatment: record.treatment || "",
            prescription: record.prescription || "",
            notes: record.notes || "",
            recordDate: record.recordDate || new Date().toISOString().slice(0, 10)
        });
        setError("");
        setModalOpen(true);
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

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
            doctorId: form.doctorId ? Number(form.doctorId) : null
        };

        setSaving(true);
        try {
            if (selectedRecord) {
                await medicalRecordService.update(selectedRecord.id, payload);
            } else {
                await medicalRecordService.create(payload);
            }

            setModalOpen(false);
            await loadData();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to save medical record.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this medical record?")) {
            return;
        }

        try {
            await medicalRecordService.delete(id);
            await loadData();
        } catch (err) {
            alert(err.response?.data?.message || "Unable to delete medical record.");
        }
    };

    return (
        <div className="medical-records-page">
            <PageHeader
                title="Medical Records"
                subtitle="Manage patient diagnosis, treatment and medical history"
                action={
                    <button className="mr-primary-btn" onClick={openAdd}>
                        + Add Medical Record
                    </button>
                }
            />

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

            <div className="mr-toolbar">
                <input
                    type="search"
                    placeholder="Search patient, doctor or diagnosis..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            {loading ? <Loading /> : (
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
                                    <td colSpan="6" className="mr-empty">
                                        No medical records found.
                                    </td>
                                </tr>
                            ) : filteredRecords.map(record => (
                                <tr key={record.id}>
                                    <td>#{record.id}</td>
                                    <td>{record.patientName}</td>
                                    <td>{record.doctorName || "Not assigned"}</td>
                                    <td>{record.diagnosis || "—"}</td>
                                    <td>{record.recordDate || "—"}</td>
                                    <td>
                                        <div className="mr-actions">
                                            <button onClick={() =>
                                                alert(
                                                    `Patient: ${record.patientName}\n` +
                                                    `Doctor: ${record.doctorName || "Not assigned"}\n` +
                                                    `Diagnosis: ${record.diagnosis || "—"}\n` +
                                                    `Treatment: ${record.treatment || "—"}\n` +
                                                    `Prescription: ${record.prescription || "—"}\n` +
                                                    `Notes: ${record.notes || "—"}`
                                                )
                                            }>View</button>
                                            <button onClick={() => openEdit(record)}>
                                                Edit
                                            </button>
                                            <button className="mr-delete-btn"
                                                onClick={() => handleDelete(record.id)}>
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {modalOpen && (
                <div className="mr-modal-overlay">
                    <div className="mr-modal">
                        <div className="mr-modal-header">
                            <h2>{selectedRecord ? "Edit Medical Record" : "Add Medical Record"}</h2>
                            <button type="button"
                                onClick={() => setModalOpen(false)}>×</button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="mr-form-grid">
                                <label>
                                    Patient *
                                    <select name="patientId" value={form.patientId}
                                        onChange={handleChange} required>
                                        <option value="">Select patient</option>
                                        {patients.map(patient => (
                                            <option key={patient.id} value={patient.id}>
                                                {patient.firstName} {patient.lastName}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label>
                                    Doctor
                                    <select name="doctorId" value={form.doctorId}
                                        onChange={handleChange}>
                                        <option value="">No doctor assigned</option>
                                        {doctors.map(doctor => (
                                            <option key={doctor.id} value={doctor.id}>
                                                Dr. {doctor.firstName} {doctor.lastName}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label>
                                    Record Date *
                                    <input type="date" name="recordDate"
                                        value={form.recordDate}
                                        onChange={handleChange} required />
                                </label>

                                <label className="mr-full-width">
                                    Diagnosis
                                    <textarea name="diagnosis" value={form.diagnosis}
                                        onChange={handleChange} maxLength="1000" />
                                </label>

                                <label className="mr-full-width">
                                    Treatment
                                    <textarea name="treatment" value={form.treatment}
                                        onChange={handleChange} maxLength="2000" />
                                </label>

                                <label className="mr-full-width">
                                    Prescription
                                    <textarea name="prescription" value={form.prescription}
                                        onChange={handleChange} maxLength="2000" />
                                </label>

                                <label className="mr-full-width">
                                    Notes
                                    <textarea name="notes" value={form.notes}
                                        onChange={handleChange} maxLength="2000" />
                                </label>
                            </div>

                            {error && <p className="mr-error">{error}</p>}

                            <div className="mr-modal-actions">
                                <button type="button" className="mr-cancel-btn"
                                    onClick={() => setModalOpen(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="mr-primary-btn"
                                    disabled={saving}>
                                    {saving ? "Saving..." : selectedRecord ? "Update Record" : "Save Record"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
