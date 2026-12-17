
import React, { useEffect, useMemo, useState } from "react";
import {
    Plus, Search, Pencil, Trash2, Eye, X,
    FlaskConical, RefreshCw
} from "lucide-react";

import laboratoryService from "../services/laboratoryService";
import patientService from "../services/patientService";
import doctorService from "../services/doctorService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";
import "../styles/laboratory.css";

const initialForm = {
    patientId: "",
    doctorId: "",
    testName: "",
    testDescription: "",
    result: "",
    testCharge: "",
    testDate: new Date().toISOString().slice(0, 10),
    reportDate: "",
    status: "PENDING"
};

const statuses = ["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"];

export default function Laboratory() {
    const [tests, setTests] = useState([]);
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [selectedTest, setSelectedTest] = useState(null);
    const [viewTest, setViewTest] = useState(null);
    const [form, setForm] = useState(initialForm);

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [testData, patientData, doctorData] = await Promise.all([
                laboratoryService.getAll(),
                patientService.getAll(),
                doctorService.getAll()
            ]);

            setTests(Array.isArray(testData) ? testData : []);
            setPatients(Array.isArray(patientData) ? patientData : []);
            setDoctors(Array.isArray(doctorData) ? doctorData : []);
        } catch (err) {
            console.error("Laboratory loading error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load laboratory records."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredTests = useMemo(() => {
        return tests.filter((test) => {
            const text = [
                test.id,
                test.patientName,
                test.testName,
                test.doctorName,
                test.status
            ].join(" ").toLowerCase();

            return text.includes(search.toLowerCase()) &&
                (!statusFilter || test.status === statusFilter);
        });
    }, [tests, search, statusFilter]);

    const openAdd = () => {
        setSelectedTest(null);
        setForm(initialForm);
        setError("");
        setShowModal(true);
    };

    const openEdit = (test) => {
        setSelectedTest(test);
        setForm({
            patientId: test.patientId || "",
            doctorId: test.doctorId || "",
            testName: test.testName || "",
            testDescription: test.testDescription || "",
            result: test.result || "",
            testCharge: test.testCharge ?? "",
            testDate: test.testDate || "",
            reportDate: test.reportDate || "",
            status: test.status || "PENDING"
        });
        setError("");
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedTest(null);
        setForm(initialForm);
    };

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((previous) => ({ ...previous, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!form.patientId) {
            setError("Please select a patient.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const payload = {
                ...form,
                patientId: Number(form.patientId),
                doctorId: form.doctorId ? Number(form.doctorId) : null,
                testCharge: form.testCharge === ""
                    ? null : Number(form.testCharge),
                reportDate: form.reportDate || null,
                result: form.result.trim() || null,
                testDescription: form.testDescription.trim() || null
            };

            if (selectedTest) {
                await laboratoryService.update(selectedTest.id, payload);
            } else {
                await laboratoryService.create(payload);
            }

            closeModal();
            await loadData();
        } catch (err) {
            console.error("Laboratory save error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to save laboratory test."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (test) => {
        if (!window.confirm(
            `Delete laboratory test "${test.testName}"?`
        )) return;

        try {
            setError("");
            await laboratoryService.delete(test.id);
            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete laboratory test."
            );
        }
    };

    const completed = tests.filter(
        (test) => test.status === "COMPLETED"
    ).length;

    const pending = tests.filter(
        (test) => test.status === "PENDING"
    ).length;

    const inProgress = tests.filter(
        (test) => test.status === "IN_PROGRESS"
    ).length;

    return (
        <div className="page-container laboratory-page">

            <PageHeader
                title="Laboratory Management"
                subtitle="Create, view and manage patient laboratory tests."
                action={
                    <button className="lab-primary-button" onClick={openAdd}>
                        <Plus size={18} /> Add Lab Test
                    </button>
                }
            />

            <div className="lab-stats">
                <div className="lab-stat-card">
                    <FlaskConical />
                    <div><span>Total Tests</span><h2>{tests.length}</h2></div>
                </div>
                <div className="lab-stat-card">
                    <span className="lab-stat-dot pending-dot" />
                    <div><span>Pending</span><h2>{pending}</h2></div>
                </div>
                <div className="lab-stat-card">
                    <span className="lab-stat-dot progress-dot" />
                    <div><span>In Progress</span><h2>{inProgress}</h2></div>
                </div>
                <div className="lab-stat-card">
                    <span className="lab-stat-dot completed-dot" />
                    <div><span>Completed</span><h2>{completed}</h2></div>
                </div>
            </div>

            {error && (
                <div className="lab-error" role="alert">
                    {error}
                    <button onClick={() => setError("")}><X size={16} /></button>
                </div>
            )}

            <div className="lab-toolbar">
                <div className="lab-search">
                    <Search size={18} />
                    <input
                        type="search"
                        placeholder="Search patient, test name or doctor..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="">All Statuses</option>
                    {statuses.map((status) => (
                        <option key={status} value={status}>{status.replace("_", " ")}</option>
                    ))}
                </select>

                <button
                    className="lab-refresh-button"
                    onClick={loadData}
                    disabled={loading}
                    title="Refresh"
                >
                    <RefreshCw size={17} />
                </button>
            </div>

            <div className="lab-table-card">
                <div className="lab-table-heading">
                    <h3>Laboratory Test Records</h3>
                    <span>{filteredTests.length} records</span>
                </div>

                {loading ? <Loading message="Loading laboratory tests..." /> : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Test ID</th>
                                    <th>Patient</th>
                                    <th>Test Name</th>
                                    <th>Doctor</th>
                                    <th>Test Date</th>
                                    <th>Charge</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTests.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="lab-empty">
                                            No laboratory tests found.
                                        </td>
                                    </tr>
                                ) : filteredTests.map((test) => (
                                    <tr key={test.id}>
                                        <td>#{test.id}</td>
                                        <td>{test.patientName || `Patient #${test.patientId}`}</td>
                                        <td className="lab-test-name">{test.testName}</td>
                                        <td>{test.doctorName || "Not assigned"}</td>
                                        <td>{test.testDate || "-"}</td>
                                        <td>
                                            {test.testCharge != null
                                                ? `₹${Number(test.testCharge).toFixed(2)}`
                                                : "-"}
                                        </td>
                                        <td>
                                            <span className={`lab-status ${String(test.status || "PENDING").toLowerCase()}`}>
                                                {(test.status || "PENDING").replace("_", " ")}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="lab-actions">
                                                <button title="View" onClick={() => setViewTest(test)}>
                                                    <Eye size={17} />
                                                </button>
                                                <button title="Edit" onClick={() => openEdit(test)}>
                                                    <Pencil size={17} />
                                                </button>
                                                <button title="Delete" onClick={() => handleDelete(test)}>
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showModal && (
                <div className="lab-modal-overlay">
                    <div className="lab-modal">
                        <div className="lab-modal-header">
                            <div>
                                <h2>{selectedTest ? "Edit Lab Test" : "Add Lab Test"}</h2>
                                <p>Enter the laboratory test information.</p>
                            </div>
                            <button type="button" onClick={closeModal}><X /></button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="lab-form-grid">
                                <label>
                                    Patient *
                                    <select name="patientId" value={form.patientId}
                                        onChange={handleChange} required>
                                        <option value="">Select Patient</option>
                                        {patients.map((patient) => (
                                            <option key={patient.id} value={patient.id}>
                                                {patient.firstName} {patient.lastName} (#{patient.id})
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label>
                                    Doctor
                                    <select name="doctorId" value={form.doctorId}
                                        onChange={handleChange}>
                                        <option value="">No doctor assigned</option>
                                        {doctors.map((doctor) => (
                                            <option key={doctor.id} value={doctor.id}>
                                                {doctor.firstName} {doctor.lastName}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="lab-full-width">
                                    Test Name *
                                    <input name="testName" value={form.testName}
                                        onChange={handleChange} maxLength="150"
                                        placeholder="e.g. Complete Blood Count" required />
                                </label>

                                <label className="lab-full-width">
                                    Test Description
                                    <textarea name="testDescription"
                                        value={form.testDescription}
                                        onChange={handleChange} rows="2"
                                        maxLength="1000" />
                                </label>

                                <label>
                                    Test Date *
                                    <input type="date" name="testDate"
                                        value={form.testDate} onChange={handleChange} required />
                                </label>

                                <label>
                                    Report Date
                                    <input type="date" name="reportDate"
                                        value={form.reportDate} onChange={handleChange} />
                                </label>

                                <label>
                                    Test Charge (₹)
                                    <input type="number" name="testCharge"
                                        value={form.testCharge} onChange={handleChange}
                                        min="0" step="0.01" />
                                </label>

                                <label>
                                    Status
                                    <select name="status" value={form.status}
                                        onChange={handleChange}>
                                        {statuses.map((status) => (
                                            <option key={status} value={status}>
                                                {status.replace("_", " ")}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="lab-full-width">
                                    Test Result
                                    <textarea name="result" value={form.result}
                                        onChange={handleChange} rows="3"
                                        maxLength="2000"
                                        placeholder="Enter test result or report details..." />
                                </label>
                            </div>

                            {error && <p className="lab-form-error">{error}</p>}

                            <div className="lab-modal-footer">
                                <button type="button" className="lab-cancel-button"
                                    onClick={closeModal}>Cancel</button>
                                <button type="submit" className="lab-primary-button"
                                    disabled={saving}>
                                    {saving ? "Saving..." : selectedTest ? "Update Test" : "Save Test"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {viewTest && (
                <div className="lab-modal-overlay">
                    <div className="lab-modal lab-view-modal">
                        <div className="lab-modal-header">
                            <div>
                                <h2>Laboratory Test Details</h2>
                                <p>Test ID: #{viewTest.id}</p>
                            </div>
                            <button onClick={() => setViewTest(null)}><X /></button>
                        </div>

                        <div className="lab-details-grid">
                            <div><span>Patient</span><strong>{viewTest.patientName || "-"}</strong></div>
                            <div><span>Doctor</span><strong>{viewTest.doctorName || "Not assigned"}</strong></div>
                            <div><span>Test Name</span><strong>{viewTest.testName}</strong></div>
                            <div><span>Test Date</span><strong>{viewTest.testDate || "-"}</strong></div>
                            <div><span>Report Date</span><strong>{viewTest.reportDate || "-"}</strong></div>
                            <div><span>Test Charge</span><strong>{viewTest.testCharge != null ? `₹${viewTest.testCharge}` : "-"}</strong></div>
                            <div><span>Status</span><strong>{(viewTest.status || "").replace("_", " ")}</strong></div>
                            <div className="lab-detail-full"><span>Description</span><p>{viewTest.testDescription || "-"}</p></div>
                            <div className="lab-detail-full"><span>Result</span><p>{viewTest.result || "No result entered yet."}</p></div>
                        </div>

                        <div className="lab-modal-footer">
                            <button className="lab-cancel-button"
                                onClick={() => setViewTest(null)}>Close</button>
                            <button className="lab-primary-button" onClick={() => {
                                setViewTest(null);
                                openEdit(viewTest);
                            }}> <Pencil size={16} /> Edit Test</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
