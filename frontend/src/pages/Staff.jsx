
import React, { useEffect, useMemo, useState } from "react";
import {
    Plus, Search, Pencil, Trash2, Eye, X, Users, RefreshCw
} from "lucide-react";

import staffService from "../services/staffService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";
import "../styles/staff.css";

const initialForm = {
    firstName: "",
    lastName: "",
    designation: "",
    department: "",
    phone: "",
    email: "",
    joiningDate: "",
    salary: "",
    employmentStatus: "ACTIVE"
};

const statuses = ["ACTIVE", "INACTIVE", "ON_LEAVE"];

export default function Staff() {
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [selectedStaff, setSelectedStaff] = useState(null);
    const [viewStaff, setViewStaff] = useState(null);
    const [form, setForm] = useState(initialForm);

    const loadStaff = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await staffService.getAll();
            setStaff(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Staff loading error:", err);
            setError(
                err.response?.data?.message || "Unable to load staff records."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadStaff();
    }, []);

    const filteredStaff = useMemo(() => {
        return staff.filter((member) => {
            const text = [
                member.firstName,
                member.lastName,
                member.designation,
                member.department,
                member.email,
                member.phone
            ].join(" ").toLowerCase();

            return text.includes(search.toLowerCase()) &&
                (!statusFilter ||
                    member.employmentStatus === statusFilter);
        });
    }, [staff, search, statusFilter]);

    const activeCount = staff.filter(
        (member) => member.employmentStatus === "ACTIVE"
    ).length;

    const inactiveCount = staff.filter(
        (member) => member.employmentStatus === "INACTIVE"
    ).length;

    const leaveCount = staff.filter(
        (member) => member.employmentStatus === "ON_LEAVE"
    ).length;

    const openAdd = () => {
        setSelectedStaff(null);
        setForm(initialForm);
        setError("");
        setShowModal(true);
    };

    const openEdit = (member) => {
        setSelectedStaff(member);
        setForm({
            firstName: member.firstName || "",
            lastName: member.lastName || "",
            designation: member.designation || "",
            department: member.department || "",
            phone: member.phone || "",
            email: member.email || "",
            joiningDate: member.joiningDate || "",
            salary: member.salary ?? "",
            employmentStatus: member.employmentStatus || "ACTIVE"
        });
        setError("");
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedStaff(null);
        setForm(initialForm);
    };

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (form.salary !== "" && Number(form.salary) < 0) {
            setError("Salary cannot be negative.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const payload = {
                ...form,
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                designation: form.designation.trim() || null,
                department: form.department.trim() || null,
                phone: form.phone.trim() || null,
                email: form.email.trim() || null,
                joiningDate: form.joiningDate || null,
                salary: form.salary === "" ? null : Number(form.salary)
            };

            if (selectedStaff) {
                await staffService.update(selectedStaff.id, payload);
            } else {
                await staffService.create(payload);
            }

            closeModal();
            await loadStaff();
        } catch (err) {
            console.error("Staff save error:", err);
            setError(
                err.response?.data?.message || "Unable to save staff details."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (member) => {
        const name = `${member.firstName} ${member.lastName}`;

        if (!window.confirm(`Are you sure you want to delete ${name}?`)) {
            return;
        }

        try {
            setError("");
            await staffService.delete(member.id);
            await loadStaff();
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to delete staff member."
            );
        }
    };

    return (
        <div className="page-container staff-page">
            <PageHeader
                title="Staff Management"
                subtitle="Manage hospital employees and their employment details."
                action={
                    <button className="staff-primary-button" onClick={openAdd}>
                        <Plus size={18} /> Add Staff
                    </button>
                }
            />

            <div className="staff-stats">
                <div className="staff-stat-card">
                    <Users />
                    <div>
                        <span>Total Staff</span>
                        <h2>{staff.length}</h2>
                    </div>
                </div>

                <div className="staff-stat-card">
                    <span className="staff-dot active-dot" />
                    <div>
                        <span>Active</span>
                        <h2>{activeCount}</h2>
                    </div>
                </div>

                <div className="staff-stat-card">
                    <span className="staff-dot inactive-dot" />
                    <div>
                        <span>Inactive</span>
                        <h2>{inactiveCount}</h2>
                    </div>
                </div>

                <div className="staff-stat-card">
                    <span className="staff-dot leave-dot" />
                    <div>
                        <span>On Leave</span>
                        <h2>{leaveCount}</h2>
                    </div>
                </div>
            </div>

            {error && (
                <div className="staff-error" role="alert">
                    {error}
                    <button onClick={() => setError("")}>
                        <X size={16} />
                    </button>
                </div>
            )}

            <div className="staff-toolbar">
                <div className="staff-search">
                    <Search size={18} />
                    <input
                        placeholder="Search name, department, designation..."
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
                        <option key={status} value={status}>
                            {status.replace("_", " ")}
                        </option>
                    ))}
                </select>

                <button
                    className="staff-refresh-button"
                    onClick={loadStaff}
                    disabled={loading}
                    title="Refresh"
                >
                    <RefreshCw size={17} />
                </button>
            </div>

            <div className="staff-table-card">
                <div className="staff-table-heading">
                    <h3>Hospital Staff</h3>
                    <span>{filteredStaff.length} records</span>
                </div>

                {loading ? <Loading /> : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Designation</th>
                                    <th>Department</th>
                                    <th>Phone</th>
                                    <th>Email</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredStaff.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="staff-empty">
                                            No staff records found.
                                        </td>
                                    </tr>
                                ) : filteredStaff.map((member) => (
                                    <tr key={member.id}>
                                        <td>#{member.id}</td>
                                        <td className="staff-name">
                                            {member.firstName} {member.lastName}
                                        </td>
                                        <td>{member.designation || "-"}</td>
                                        <td>{member.department || "-"}</td>
                                        <td>{member.phone || "-"}</td>
                                        <td>{member.email || "-"}</td>
                                        <td>
                                            <span className={`staff-status ${String(member.employmentStatus || "").toLowerCase()}`}>
                                                {(member.employmentStatus || "UNKNOWN").replace("_", " ")}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="staff-actions">
                                                <button
                                                    title="View"
                                                    onClick={() => setViewStaff(member)}
                                                >
                                                    <Eye size={17} />
                                                </button>
                                                <button
                                                    title="Edit"
                                                    onClick={() => openEdit(member)}
                                                >
                                                    <Pencil size={17} />
                                                </button>
                                                <button
                                                    title="Delete"
                                                    onClick={() => handleDelete(member)}
                                                >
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
                <div className="staff-modal-overlay">
                    <div className="staff-modal">
                        <div className="staff-modal-header">
                            <div>
                                <h2>
                                    {selectedStaff ? "Edit Staff" : "Add Staff"}
                                </h2>
                                <p>Enter employee information.</p>
                            </div>
                            <button onClick={closeModal}><X /></button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="staff-form-grid">
                                <label>
                                    First Name *
                                    <input
                                        name="firstName"
                                        value={form.firstName}
                                        onChange={handleChange}
                                        maxLength="100"
                                        required
                                    />
                                </label>

                                <label>
                                    Last Name *
                                    <input
                                        name="lastName"
                                        value={form.lastName}
                                        onChange={handleChange}
                                        maxLength="100"
                                        required
                                    />
                                </label>

                                <label>
                                    Designation
                                    <input
                                        name="designation"
                                        value={form.designation}
                                        onChange={handleChange}
                                        placeholder="e.g. Nurse"
                                        maxLength="100"
                                    />
                                </label>

                                <label>
                                    Department
                                    <input
                                        name="department"
                                        value={form.department}
                                        onChange={handleChange}
                                        placeholder="e.g. Emergency"
                                        maxLength="100"
                                    />
                                </label>

                                <label>
                                    Phone
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                        maxLength="15"
                                    />
                                </label>

                                <label>
                                    Email
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        maxLength="255"
                                    />
                                </label>

                                <label>
                                    Joining Date
                                    <input
                                        type="date"
                                        name="joiningDate"
                                        value={form.joiningDate}
                                        onChange={handleChange}
                                    />
                                </label>

                                <label>
                                    Salary (₹)
                                    <input
                                        type="number"
                                        name="salary"
                                        value={form.salary}
                                        onChange={handleChange}
                                        min="0"
                                        step="0.01"
                                    />
                                </label>

                                <label className="staff-full-width">
                                    Employment Status
                                    <select
                                        name="employmentStatus"
                                        value={form.employmentStatus}
                                        onChange={handleChange}
                                    >
                                        {statuses.map((status) => (
                                            <option key={status} value={status}>
                                                {status.replace("_", " ")}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            </div>

                            {error && <p className="staff-form-error">{error}</p>}

                            <div className="staff-modal-footer">
                                <button
                                    type="button"
                                    className="staff-cancel-button"
                                    onClick={closeModal}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="staff-primary-button"
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." :
                                        selectedStaff ? "Update Staff" : "Save Staff"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {viewStaff && (
                <div className="staff-modal-overlay">
                    <div className="staff-modal staff-view-modal">
                        <div className="staff-modal-header">
                            <div>
                                <h2>Staff Details</h2>
                                <p>Employee ID: #{viewStaff.id}</p>
                            </div>
                            <button onClick={() => setViewStaff(null)}><X /></button>
                        </div>

                        <div className="staff-details-grid">
                            <div>
                                <span>Full Name</span>
                                <strong>{viewStaff.firstName} {viewStaff.lastName}</strong>
                            </div>
                            <div>
                                <span>Designation</span>
                                <strong>{viewStaff.designation || "-"}</strong>
                            </div>
                            <div>
                                <span>Department</span>
                                <strong>{viewStaff.department || "-"}</strong>
                            </div>
                            <div>
                                <span>Phone</span>
                                <strong>{viewStaff.phone || "-"}</strong>
                            </div>
                            <div>
                                <span>Email</span>
                                <strong>{viewStaff.email || "-"}</strong>
                            </div>
                            <div>
                                <span>Joining Date</span>
                                <strong>{viewStaff.joiningDate || "-"}</strong>
                            </div>
                            <div>
                                <span>Salary</span>
                                <strong>
                                    {viewStaff.salary != null
                                        ? `₹${Number(viewStaff.salary).toFixed(2)}`
                                        : "-"}
                                </strong>
                            </div>
                            <div>
                                <span>Employment Status</span>
                                <strong>
                                    {(viewStaff.employmentStatus || "").replace("_", " ")}
                                </strong>
                            </div>
                        </div>

                        <div className="staff-modal-footer">
                            <button
                                className="staff-cancel-button"
                                onClick={() => setViewStaff(null)}
                            >
                                Close
                            </button>
                            <button
                                className="staff-primary-button"
                                onClick={() => {
                                    setViewStaff(null);
                                    openEdit(viewStaff);
                                }}
                            >
                                <Pencil size={16} /> Edit Staff
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
