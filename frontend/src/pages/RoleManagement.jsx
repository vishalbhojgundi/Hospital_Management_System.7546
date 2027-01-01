
import React, { useEffect, useState } from "react";
import roleService from "../services/roleService";
import PageHeader from "../components/PageHeader";
import "../styles/access-management.css";

const modules = [
    { code: "DASHBOARD", name: "Dashboard" },
    { code: "PATIENTS", name: "Patients" },
    { code: "DOCTORS", name: "Doctors" },
    { code: "APPOINTMENTS", name: "Appointments" },
    { code: "ADMISSIONS", name: "Admissions" },
    { code: "MEDICAL_RECORDS", name: "Medical Records" },
    { code: "BILLING", name: "Billing" },
    { code: "PAYMENTS", name: "Payments" },
    { code: "LABORATORY", name: "Laboratory" },
    { code: "ROOMS", name: "Rooms" },
    { code: "STAFF", name: "Staff" }
];

const actions = ["VIEW", "ADD", "EDIT", "DELETE"];

const emptyForm = {
    name: "",
    description: "",
    permissions: []
};

export default function RoleManagement() {
    const [roles, setRoles] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadRoles = async () => {
        try {
            setLoading(true);
            const data = await roleService.getAll();
            setRoles(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load roles.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRoles();
    }, []);

    const togglePermission = (permission) => {
        setForm(previous => ({
            ...previous,
            permissions: previous.permissions.includes(permission)
                ? previous.permissions.filter(item => item !== permission)
                : [...previous.permissions, permission]
        }));
    };

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
        setError("");
    };

    const editRole = (role) => {
        setEditingId(role.id);
        setForm({
            name: role.name || "",
            description: role.description || "",
            permissions: role.permissions || []
        });
        setSuccess("");
        setError("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!form.name.trim()) {
            setError("Please enter a role name.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                name: form.name.trim(),
                description: form.description.trim(),
                permissions: form.permissions
            };

            if (editingId) {
                await roleService.update(editingId, payload);
                setSuccess("Role updated successfully.");
            } else {
                await roleService.create(payload);
                setSuccess("Role created successfully.");
            }

            resetForm();
            await loadRoles();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save role."
            );
        } finally {
            setSaving(false);
        }
    };

    const deleteRole = async (id) => {
        if (!window.confirm("Are you sure you want to delete this role?")) {
            return;
        }

        try {
            setError("");
            setSuccess("");
            await roleService.delete(id);
            setSuccess("Role deleted successfully.");
            await loadRoles();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete role. Check whether employees are assigned to it."
            );
        }
    };

    return (
        <div className="access-page">
            <PageHeader
                title="Role Management"
                subtitle="Create roles and control employee module permissions."
            />

            {error && <div className="access-alert error">{error}</div>}
            {success && <div className="access-alert success">{success}</div>}

            <section className="access-card">
                <h2>{editingId ? "Edit Role" : "Create New Role"}</h2>

                <form onSubmit={handleSubmit}>
                    <div className="access-form-grid">
                        <div className="access-field">
                            <label>Role Name</label>
                            <input
                                value={form.name}
                                onChange={e =>
                                    setForm({ ...form, name: e.target.value })
                                }
                                placeholder="Example: Patients Operator"
                                maxLength={100}
                                required
                            />
                        </div>

                        <div className="access-field">
                            <label>Description</label>
                            <input
                                value={form.description}
                                onChange={e =>
                                    setForm({
                                        ...form,
                                        description: e.target.value
                                    })
                                }
                                placeholder="Enter role description"
                            />
                        </div>
                    </div>

                    <h3 className="access-subheading">Module Permissions</h3>

                    <div className="access-table-wrap">
                        <table className="access-table">
                            <thead>
                                <tr>
                                    <th>Module</th>
                                    {actions.map(action => (
                                        <th key={action}>{action}</th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>
                                {modules.map(module => (
                                    <tr key={module.code}>
                                        <td>{module.name}</td>

                                        {actions.map(action => {
                                            const permission =
                                                `${module.code}_${action}`;

                                            return (
                                                <td key={permission}>
                                                    <input
                                                        type="checkbox"
                                                        checked={form.permissions.includes(permission)}
                                                        onChange={() =>
                                                            togglePermission(permission)
                                                        }
                                                        aria-label={permission}
                                                    />
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="access-actions">
                        <button
                            className="access-primary-btn"
                            type="submit"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : editingId
                                    ? "Update Role"
                                    : "Create Role"}
                        </button>

                        {editingId && (
                            <button
                                className="access-secondary-btn"
                                type="button"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </section>

            <section className="access-card">
                <h2>Existing Roles</h2>

                {loading ? (
                    <p>Loading roles...</p>
                ) : (
                    <div className="access-table-wrap">
                        <table className="access-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Role Name</th>
                                    <th>Description</th>
                                    <th>Permissions</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {roles.length === 0 ? (
                                    <tr>
                                        <td colSpan="6">No roles found.</td>
                                    </tr>
                                ) : roles.map(role => (
                                    <tr key={role.id}>
                                        <td>{role.id}</td>
                                        <td>{role.name}</td>
                                        <td>{role.description || "-"}</td>
                                        <td>{role.permissions?.length || 0}</td>
                                        <td>
                                            <span className={
                                                role.enabled
                                                    ? "access-status active"
                                                    : "access-status inactive"
                                            }>
                                                {role.enabled ? "Enabled" : "Disabled"}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="access-actions">
                                                <button
                                                    className="access-small-btn"
                                                    onClick={() => editRole(role)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="access-small-btn danger"
                                                    onClick={() => deleteRole(role.id)}
                                                >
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
            </section>
        </div>
    );
}
