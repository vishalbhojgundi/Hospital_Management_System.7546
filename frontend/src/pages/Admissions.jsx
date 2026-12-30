import React, { useEffect, useMemo, useState } from "react";
import {
    Plus, Search, RefreshCw, Pencil, Trash2, Eye,
    X, BedDouble, Users, CalendarDays, ClipboardList
} from "lucide-react";

import admissionService from "../services/admissionService";
import patientService from "../services/patientService";
import roomService from "../services/roomService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";
import "../styles/admissions.css";

const emptyForm = {
    patientId: "",
    roomId: "",
    admissionDate: "",
    dischargeDate: "",
    reason: "",
    status: "ADMITTED"
};

const getErrorMessage = (error) =>
    error.response?.data?.message ||
    error.response?.data?.error ||
    "Something went wrong. Please try again.";

const formatDate = (value) => {
    if (!value) return "—";

    return new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

const formatDateTime = (value) => {
    if (!value) return "—";

    return new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
    });
};

export default function Admissions() {
    const [admissions, setAdmissions] = useState([]);
    const [patients, setPatients] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [availableRooms, setAvailableRooms] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [viewAdmission, setViewAdmission] = useState(null);
    const [form, setForm] = useState(emptyForm);


const loadData = async () => {
    try {
        setLoading(true);
        setError("");

        const [
            admissionData,
            patientData,
            roomData,
            availableRoomData
        ] = await Promise.all([
            admissionService.getAll(),
            patientService.getAll(),
            roomService.getAll(),
            roomService.getAvailable()
        ]);

        setAdmissions(Array.isArray(admissionData) ? admissionData : []);
        setPatients(Array.isArray(patientData) ? patientData : []);
        setRooms(Array.isArray(roomData) ? roomData : []);
        setAvailableRooms(
            Array.isArray(availableRoomData) ? availableRoomData : []
        );

    } catch (err) {
        setError(getErrorMessage(err));
    } finally {
        setLoading(false);
    }
};

    useEffect(() => {
        loadData();
    }, []);

const activeAdmissions = admissions.filter(
    (item) => String(item.status || "").toUpperCase() === "ADMITTED"
);

// A patient with an active admission must not be admitted again.
// While editing, keep the patient already linked to that record selectable.
const availablePatients = patients.filter((patient) => {
    const hasActiveAdmission = activeAdmissions.some(
        (admission) => String(admission.patientId) === String(patient.id)
    );

    const isPatientInCurrentRecord =
        editingId !== null &&
        admissions.some(
            (admission) =>
                String(admission.id) === String(editingId) &&
                String(admission.patientId) === String(patient.id)
        );

    return !hasActiveAdmission || isPatientInCurrentRecord;
});

const availablePatientCount = patients.filter(
    (patient) =>
        !activeAdmissions.some(
            (admission) => String(admission.patientId) === String(patient.id)
        )
).length;


    const filteredAdmissions = useMemo(() => {
        const term = search.toLowerCase().trim();

        return admissions.filter((item) => {
            const matchesSearch =
                String(item.id).includes(term) ||
                (item.patientName || "").toLowerCase().includes(term) ||
                (item.roomNumber || "").toLowerCase().includes(term);

            const matchesStatus =
                statusFilter === "ALL" || item.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [admissions, search, statusFilter]);

    const openAddForm = () => {
        setEditingId(null);
        setForm(emptyForm);
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const openEditForm = (item) => {
        setEditingId(item.id);

        setForm({
            patientId: String(item.patientId),
            roomId: String(item.roomId),
            admissionDate: item.admissionDate
                ? item.admissionDate.slice(0, 16)
                : "",
            dischargeDate: item.dischargeDate || "",
            reason: item.reason || "",
            status: item.status || "ADMITTED"
        });

        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setForm(emptyForm);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!form.patientId || !form.roomId || !form.admissionDate) {
            setError("Please select a patient, room and admission date.");
            return;
        }

        if (
            form.dischargeDate &&
            form.dischargeDate < form.admissionDate.slice(0, 10)
        ) {
            setError("Discharge date cannot be before admission date.");
            return;
        }

        // Prevent duplicate active admissions from the UI as well.
        if (form.status === "ADMITTED") {
            const duplicateAdmission = admissions.some(
                (item) =>
                    String(item.patientId) === String(form.patientId) &&
                    String(item.status || "").toUpperCase() === "ADMITTED" &&
                    String(item.id) !== String(editingId)
            );

            if (duplicateAdmission) {
                setError("This patient already has an active admission. Discharge the existing admission before creating another one.");
                return;
            }
        }

        const payload = {
            patientId: Number(form.patientId),
            roomId: Number(form.roomId),
            admissionDate: form.admissionDate,
            dischargeDate: form.dischargeDate || null,
            reason: form.reason.trim(),
            status: form.status
        };

        try {
            setSaving(true);

            if (editingId) {
                await admissionService.update(editingId, payload);
                setSuccess("Admission updated successfully.");
            } else {
                await admissionService.create(payload);
                setSuccess("Patient admitted successfully.");
            }

            closeForm();
            await loadData();

        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this admission?"
        );

        if (!confirmed) return;

        try {
            setError("");
            await admissionService.delete(id);
            setSuccess("Admission deleted successfully.");
            await loadData();
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    const handleDischarge = async (item) => {
        const today = new Date().toISOString().slice(0, 10);

        const confirmed = window.confirm(
            `Discharge ${item.patientName} from room ${item.roomNumber}?`
        );

        if (!confirmed) return;

        try {
            setError("");

            await admissionService.update(item.id, {
                patientId: item.patientId,
                roomId: item.roomId,
                admissionDate: item.admissionDate,
                dischargeDate: today,
                reason: item.reason || "",
                status: "DISCHARGED"
            });

            setSuccess("Patient discharged successfully.");
            await loadData();

        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    return (
        <div className="page-container admissions-page">

            <PageHeader
                title="Patient Admissions"
                subtitle="Manage patient admissions, room allocation and discharge records."
                action={
                    <button
                        className="admission-primary-btn"
                        onClick={openAddForm}
                    >
                        <Plus size={18} />
                        New Admission
                    </button>
                }
            />

            {error && (
                <div className="admission-alert admission-alert-error">
                    <span>{error}</span>
                    <button onClick={() => setError("")}><X size={17} /></button>
                </div>
            )}

            {success && (
                <div className="admission-alert admission-alert-success">
                    <span>{success}</span>
                    <button onClick={() => setSuccess("")}><X size={17} /></button>
                </div>
            )}

            <div className="admission-stats">
                <div className="admission-stat-card">
                    <div className="admission-stat-icon blue">
                        <ClipboardList size={22} />
                    </div>
                    <div>
                        <span>Total Admissions</span>
                        <h2>{admissions.length}</h2>
                    </div>
                </div>

                <div className="admission-stat-card">
                    <div className="admission-stat-icon green">
                        <Users size={22} />
                    </div>
                    <div>
                        <span>Currently Admitted</span>
                        <h2>{activeAdmissions.length}</h2>
                    </div>
                </div>

                <div className="admission-stat-card">
                    <div className="admission-stat-icon purple">
                        <BedDouble size={22} />
                    </div>
                    <div>
                        <span>Available Patients</span>
                        <h2>{availablePatientCount}</h2>
                    </div>
                </div>

                <div className="admission-stat-card">
                    <div className="admission-stat-icon orange">
                        <CalendarDays size={22} />
                    </div>
                    <div>
                        <span>Discharged</span>
                        <h2>
                            {admissions.filter(
                                (item) => item.status === "DISCHARGED"
                            ).length}
                        </h2>
                    </div>
                </div>
            </div>

            <div className="admission-toolbar">
                <div className="admission-search">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search patient, room or admission ID..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                        <button onClick={() => setSearch("")}>
                            <X size={16} />
                        </button>
                    )}
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="ALL">All Status</option>
                    <option value="ADMITTED">Admitted</option>
                    <option value="DISCHARGED">Discharged</option>
                </select>

                <button
                    className="admission-refresh-btn"
                    onClick={loadData}
                    title="Refresh"
                >
                    <RefreshCw size={17} />
                </button>
            </div>

            <div className="admission-table-card">
                <div className="admission-table-heading">
                    <div>
                        <h3>Admission Records</h3>
                        <p>{filteredAdmissions.length} record(s) found</p>
                    </div>
                </div>

                {loading ? (
                    <Loading />
                ) : (
                    <div className="admission-table-scroll">
                        <table className="admission-table">
                            <thead>
                                <tr>
                                    <th>Admission ID</th>
                                    <th>Patient</th>
                                    <th>Room</th>
                                    <th>Admission Date</th>
                                    <th>Discharge Date</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredAdmissions.map((item) => (
                                    <tr key={item.id}>
                                        <td>
                                            <span className="admission-id">
                                                ADM-{String(item.id).padStart(4, "0")}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="admission-patient">
                                                <div className="admission-avatar">
                                                    {(item.patientName || "P")
                                                        .charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <strong>{item.patientName}</strong>
                                                    <small>Patient ID: {item.patientId}</small>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <strong>{item.roomNumber || "—"}</strong>
                                            <small className="admission-room-type">
                                                {item.roomType || "Room"}
                                            </small>
                                        </td>

                                        <td>{formatDateTime(item.admissionDate)}</td>
                                        <td>{formatDate(item.dischargeDate)}</td>

                                        <td>
                                            <span className={`admission-status ${
                                                String(item.status || "").toUpperCase() === "ADMITTED"
                                                    ? "status-admitted"
                                                    : "status-discharged"
                                            }`}>
                                                {item.status}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="admission-actions">
                                                <button
                                                    title="View"
                                                    onClick={() => setViewAdmission(item)}
                                                >
                                                    <Eye size={16} />
                                                </button>

                                                <button
                                                    title="Edit"
                                                    onClick={() => openEditForm(item)}
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                {String(item.status || "").toUpperCase() === "ADMITTED" && (
                                                    <button
                                                        title="Discharge"
                                                        className="discharge-action"
                                                        onClick={() => handleDischarge(item)}
                                                    >
                                                        <CalendarDays size={16} />
                                                    </button>
                                                )}

                                                <button
                                                    title="Delete"
                                                    className="delete-action"
                                                    onClick={() => handleDelete(item.id)}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {filteredAdmissions.length === 0 && (
                                    <tr>
                                        <td colSpan="7">
                                            <div className="admission-empty">
                                                <ClipboardList size={35} />
                                                <h3>No admission records found</h3>
                                                <p>Add a new admission or change your search.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showForm && (
                <div className="admission-modal-backdrop">
                    <div className="admission-modal">
                        <div className="admission-modal-header">
                            <div>
                                <h2>{editingId ? "Edit Admission" : "New Patient Admission"}</h2>
                                <p>Enter the patient and room details below.</p>
                            </div>
                            <button onClick={closeForm} className="modal-close-btn">
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="admission-form-grid">


<div className="admission-form-group">
    <label>Patient *</label>

    <select
        name="patientId"
        value={form.patientId}
        onChange={handleChange}
        required
    >
        <option value="">Select patient</option>

        {availablePatients.map((patient) => (
            <option key={patient.id} value={patient.id}>
                {patient.firstName} {patient.lastName}
                (ID: {patient.id})
            </option>
        ))}
    </select>

    {availablePatients.length === 0 && !editingId && (
        <small className="room-warning">
            All registered patients currently have an active admission.
        </small>
    )}
</div>



<div className="admission-form-group">
    <label>Room *</label>

    <select
        name="roomId"
        value={form.roomId}
        onChange={handleChange}
        required
    >
        <option value="">Select available room</option>

        {availableRooms.map((room) => (
            <option key={room.id} value={room.id}>
                {room.roomNumber} - {room.roomType}
                ({room.availableBeds} beds available)
            </option>
        ))}

        {/* Keep the current room selectable while editing */}
        {editingId &&
            rooms
                .filter(
                    (room) =>
                        String(room.id) === String(form.roomId) &&
                        !availableRooms.some(
                            (available) => available.id === room.id
                        )
                )
                .map((room) => (
                    <option key={room.id} value={room.id}>
                        {room.roomNumber} - {room.roomType}
                        (Current room)
                    </option>
                ))}
    </select>

    {availableRooms.length === 0 && !editingId && (
        <small className="room-warning">
            No rooms currently have available beds.
        </small>
    )}
</div>


                                <div className="admission-form-group">
                                    <label>Admission Date & Time *</label>
                                    <input
                                        type="datetime-local"
                                        name="admissionDate"
                                        value={form.admissionDate}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="admission-form-group">
                                    <label>Discharge Date</label>
                                    <input
                                        type="date"
                                        name="dischargeDate"
                                        value={form.dischargeDate}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="admission-form-group">
                                    <label>Status</label>
                                    <select
                                        name="status"
                                        value={form.status}
                                        onChange={handleChange}
                                    >
                                        <option value="ADMITTED">Admitted</option>
                                        <option value="DISCHARGED">Discharged</option>
                                    </select>
                                </div>

                                <div className="admission-form-group full-width">
                                    <label>Reason for Admission</label>
                                    <textarea
                                        name="reason"
                                        rows="4"
                                        maxLength="1000"
                                        placeholder="Enter reason for admission..."
                                        value={form.reason}
                                        onChange={handleChange}
                                    />
                                    <small>{form.reason.length}/1000 characters</small>
                                </div>
                            </div>

                            <div className="admission-modal-actions">
                                <button
                                    type="button"
                                    className="admission-cancel-btn"
                                    onClick={closeForm}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="admission-primary-btn"
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." : editingId
                                        ? "Update Admission"
                                        : "Save Admission"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {viewAdmission && (
                <div className="admission-modal-backdrop">
                    <div className="admission-modal admission-view-modal">
                        <div className="admission-modal-header">
                            <div>
                                <h2>Admission Details</h2>
                                <p>ADM-{String(viewAdmission.id).padStart(4, "0")}</p>
                            </div>
                            <button
                                onClick={() => setViewAdmission(null)}
                                className="modal-close-btn"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <div className="admission-detail-grid">
                            <div><span>Patient Name</span><strong>{viewAdmission.patientName}</strong></div>
                            <div><span>Patient ID</span><strong>{viewAdmission.patientId}</strong></div>
                            <div><span>Room Number</span><strong>{viewAdmission.roomNumber}</strong></div>
                            <div><span>Room Type</span><strong>{viewAdmission.roomType || "—"}</strong></div>
                            <div><span>Admission Date</span><strong>{formatDateTime(viewAdmission.admissionDate)}</strong></div>
                            <div><span>Discharge Date</span><strong>{formatDate(viewAdmission.dischargeDate)}</strong></div>
                            <div><span>Status</span><strong>{viewAdmission.status}</strong></div>
                            <div className="full-width"><span>Reason</span><strong>{viewAdmission.reason || "Not provided"}</strong></div>
                        </div>

                        <div className="admission-modal-actions">
                            <button
                                className="admission-cancel-btn"
                                onClick={() => setViewAdmission(null)}
                            >
                                Close
                            </button>
                            <button
                                className="admission-primary-btn"
                                onClick={() => {
                                    setViewAdmission(null);
                                    openEditForm(viewAdmission);
                                }}
                            >
                                <Pencil size={16} /> Edit Admission
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
