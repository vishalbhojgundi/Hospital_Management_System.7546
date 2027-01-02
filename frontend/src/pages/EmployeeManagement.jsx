
import React, { useEffect, useState } from "react";
import employeeService from "../services/employeeService";
import roleService from "../services/roleService";
import PageHeader from "../components/PageHeader";
import "../styles/access-management.css";

const emptyForm = {
    username: "",
    email: "",
    password: "",
    roleIds: []
};

export default function EmployeeManagement() {
    const [employees, setEmployees] = useState([]);
    const [roles, setRoles] = useState([]);
    const [form, setForm] = useState(emptyForm);

    const [editingEmployee, setEditingEmployee] = useState(null);
    const [editingRoleIds, setEditingRoleIds] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Load employees and roles
    const loadData = async () => {
        try {
            setLoading(true);

            const [employeeData, roleData] = await Promise.all([
                employeeService.getAll(),
                roleService.getAll()
            ]);

            setEmployees(
                Array.isArray(employeeData) ? employeeData : []
            );

            setRoles(
                Array.isArray(roleData)
                    ? roleData.filter(role => role.enabled)
                    : []
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load employee information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Multiple role checkbox handler
    const toggleRole = (roleId, selectedIds, setSelectedIds) => {
        const currentIds = Array.isArray(selectedIds)
            ? selectedIds
            : [];

        const nextIds = currentIds.includes(roleId)
            ? currentIds.filter(id => id !== roleId)
            : [...currentIds, roleId];

        setSelectedIds(nextIds);
    };

    // Create employee
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (form.roleIds.length === 0) {
            setError("Please select at least one role.");
            return;
        }

        try {
            setSaving(true);

            await employeeService.create({
                username: form.username.trim(),
                email: form.email.trim(),
                password: form.password,
                roleIds: form.roleIds
            });

            setForm(emptyForm);
            setSuccess(
                "Employee created with assigned roles successfully."
            );

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create employee account."
            );
        } finally {
            setSaving(false);
        }
    };

    // Open role editor
    const openRoleEditor = (employee) => {
        setEditingEmployee(employee);

        setEditingRoleIds(
            Array.isArray(employee.assignedRoleIds)
                ? employee.assignedRoleIds.map(Number)
                : []
        );

        setError("");
        setSuccess("");
    };

    // Save employee roles
    const saveEmployeeRoles = async () => {
        if (!editingEmployee) return;

        if (editingRoleIds.length === 0) {
            setError("An employee must have at least one role.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await employeeService.assignRoles(
                editingEmployee.id,
                editingRoleIds
            );

            setEditingEmployee(null);
            setEditingRoleIds([]);

            setSuccess("Employee roles updated successfully.");

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update employee roles."
            );
        } finally {
            setSaving(false);
        }
    };

    // Enable or disable employee
    const toggleStatus = async (employee) => {
        const nextStatus = !employee.enabled;

        if (!window.confirm(
            `${nextStatus ? "Enable" : "Disable"} ${employee.username}'s account?`
        )) {
            return;
        }

        try {
            setError("");
            setSuccess("");

            await employeeService.updateStatus(
                employee.id,
                nextStatus
            );

            setSuccess("Employee account status updated.");

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update employee status."
            );
        }
    };

    // Permanently delete employee
    const deleteEmployee = async (employee) => {
        const confirmed = window.confirm(
            `Are you sure you want to permanently delete employee "${employee.username}"?\n\nThis action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await employeeService.remove(employee.id);

            if (editingEmployee?.id === employee.id) {
                setEditingEmployee(null);
                setEditingRoleIds([]);
            }

            setSuccess(
                `Employee "${employee.username}" deleted successfully.`
            );

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete employee account."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="access-page">

            <PageHeader
                title="Employee Management"
                subtitle="Create employee accounts and assign multiple access roles."
            />

            {error && (
                <div className="access-alert error">
                    {error}
                </div>
            )}

            {success && (
                <div className="access-alert success">
                    {success}
                </div>
            )}

            {/* CREATE EMPLOYEE */}

            <section className="access-card">

                <h2>Create Employee Account</h2>

                <form onSubmit={handleSubmit}>

                    <div className="access-form-grid">

                        <div className="access-field">
                            <label>Username</label>

                            <input
                                value={form.username}
                                onChange={e =>
                                    setForm(previous => ({
                                        ...previous,
                                        username: e.target.value
                                    }))
                                }
                                placeholder="Enter username"
                                required
                            />
                        </div>

                        <div className="access-field">
                            <label>Email Address</label>

                            <input
                                type="email"
                                value={form.email}
                                onChange={e =>
                                    setForm(previous => ({
                                        ...previous,
                                        email: e.target.value
                                    }))
                                }
                                placeholder="Enter email"
                                required
                            />
                        </div>

                        <div className="access-field">
                            <label>Password</label>

                            <input
                                type="password"
                                minLength={8}
                                value={form.password}
                                onChange={e =>
                                    setForm(previous => ({
                                        ...previous,
                                        password: e.target.value
                                    }))
                                }
                                placeholder="Minimum 8 characters"
                                required
                            />
                        </div>

                    </div>

                    <div className="employee-role-section">

                        <div className="employee-role-heading">
                            <h3>Assign Roles</h3>

                            <span>
                                {form.roleIds.length} selected
                            </span>
                        </div>

                        <div className="employee-role-grid">

                            {roles.map(role => (
                                <label
                                    key={role.id}
                                    className="employee-role-option"
                                >
                                    <input
                                        type="checkbox"
                                        checked={form.roleIds.includes(
                                            Number(role.id)
                                        )}
                                        onChange={() =>
                                            toggleRole(
                                                Number(role.id),
                                                form.roleIds,
                                                ids =>
                                                    setForm(previous => ({
                                                        ...previous,
                                                        roleIds: ids
                                                    }))
                                            )
                                        }
                                    />

                                    <span className="employee-role-info">
                                        <strong>{role.name}</strong>

                                        <small>
                                            {role.description ||
                                                "Custom access role"}
                                        </small>
                                    </span>
                                </label>
                            ))}

                        </div>

                        {roles.length === 0 && (
                            <p className="access-help">
                                Create an enabled role before creating an employee.
                            </p>
                        )}

                    </div>

                    <button
                        type="submit"
                        className="access-primary-btn"
                        disabled={saving || roles.length === 0}
                    >
                        {saving ? "Creating..." : "Create Employee"}
                    </button>

                </form>

            </section>

            {/* EMPLOYEE LIST */}

            <section className="access-card">

                <h2>Employee Accounts</h2>

                {loading ? (
                    <p>Loading employees...</p>
                ) : (

                    <div className="access-table-wrap">

                        <table className="access-table">

                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Username</th>
                                    <th>Email</th>
                                    <th>Assigned Roles</th>
                                    <th>Permissions</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {employees.length === 0 ? (

                                    <tr>
                                        <td colSpan="7">
                                            No employees found.
                                        </td>
                                    </tr>

                                ) : (

                                    employees.map(employee => (

                                        <tr key={employee.id}>

                                            <td>{employee.id}</td>

                                            <td>{employee.username}</td>

                                            <td>{employee.email}</td>

                                            <td>
                                                <div className="employee-assigned-roles">

                                                    {(employee.assignedRoleNames || []).map(
                                                        (name, index) => (
                                                            <span
                                                                key={`${employee.id}-${name}-${index}`}
                                                                className="employee-role-badge"
                                                            >
                                                                {name}
                                                            </span>
                                                        )
                                                    )}

                                                </div>
                                            </td>

                                            <td>
                                                {employee.permissions?.length || 0}
                                            </td>

                                            <td>
                                                <span
                                                    className={
                                                        employee.enabled
                                                            ? "access-status active"
                                                            : "access-status inactive"
                                                    }
                                                >
                                                    {employee.enabled
                                                        ? "Active"
                                                        : "Disabled"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="access-actions">

                                                    <button
                                                        type="button"
                                                        className="access-small-btn"
                                                        onClick={() =>
                                                            openRoleEditor(employee)
                                                        }
                                                    >
                                                        Manage Roles
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className={`access-small-btn ${
                                                            employee.enabled
                                                                ? "danger"
                                                                : ""
                                                        }`}
                                                        onClick={() =>
                                                            toggleStatus(employee)
                                                        }
                                                    >
                                                        {employee.enabled
                                                            ? "Disable"
                                                            : "Enable"}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="access-small-btn employee-delete-btn"
                                                        disabled={saving}
                                                        onClick={() =>
                                                            deleteEmployee(employee)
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

            </section>

            {/* EDIT EMPLOYEE ROLES */}

            {editingEmployee && (

                <div className="employee-modal-overlay">

                    <div className="employee-modal">

                        <div className="employee-modal-header">

                            <div>
                                <h2>Manage Employee Roles</h2>
                                <p>{editingEmployee.username}</p>
                            </div>

                            <button
                                type="button"
                                className="employee-modal-close"
                                onClick={() => setEditingEmployee(null)}
                            >
                                ×
                            </button>

                        </div>

                        <p className="employee-modal-description">
                            Select the roles this employee should have.
                            Permissions from enabled roles will be combined.
                        </p>

                        <div className="employee-role-grid">

                            {roles.map(role => (

                                <label
                                    key={role.id}
                                    className="employee-role-option"
                                >

                                    <input
                                        type="checkbox"
                                        checked={editingRoleIds.includes(
                                            Number(role.id)
                                        )}
                                        onChange={() =>
                                            toggleRole(
                                                Number(role.id),
                                                editingRoleIds,
                                                setEditingRoleIds
                                            )
                                        }
                                    />

                                    <span className="employee-role-info">

                                        <strong>{role.name}</strong>

                                        <small>
                                            {role.description ||
                                                "Custom access role"}
                                        </small>

                                    </span>

                                </label>

                            ))}

                        </div>

                        <div className="employee-modal-footer">

                            <button
                                type="button"
                                className="access-small-btn"
                                onClick={() => setEditingEmployee(null)}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="access-primary-btn"
                                disabled={
                                    saving || editingRoleIds.length === 0
                                }
                                onClick={saveEmployeeRoles}
                            >
                                {saving ? "Saving..." : "Save Roles"}
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
}
