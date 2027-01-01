
import React, { useEffect, useState } from "react";
import employeeService from "../services/employeeService";
import roleService from "../services/roleService";
import PageHeader from "../components/PageHeader";
import "../styles/access-management.css";

const emptyForm = {
    username: "",
    email: "",
    password: "",
    roleId: ""
};

export default function EmployeeManagement() {
    const [employees, setEmployees] = useState([]);
    const [roles, setRoles] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadData = async () => {
        try {
            setLoading(true);

            const [employeeData, roleData] = await Promise.all([
                employeeService.getAll(),
                roleService.getAll()
            ]);

            setEmployees(Array.isArray(employeeData) ? employeeData : []);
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        try {
            setSaving(true);

            await employeeService.create({
                username: form.username.trim(),
                email: form.email.trim(),
                password: form.password,
                roleId: Number(form.roleId)
            });

            setForm(emptyForm);
            setSuccess("Employee account created successfully.");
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

    const changeRole = async (employee) => {
        const selectedRole = window.prompt(
            `Enter the role ID for ${employee.username}:\n` +
            roles.map(role => `${role.id} - ${role.name}`).join("\n"),
            String(employee.assignedRoleId || "")
        );

        if (selectedRole === null) return;

        const roleId = Number(selectedRole);

        if (!roles.some(role => role.id === roleId)) {
            setError("Please enter a valid enabled role ID.");
            return;
        }

        try {
            setError("");
            setSuccess("");

            await employeeService.assignRole(employee.id, roleId);
            setSuccess("Employee role updated successfully.");
            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update employee role."
            );
        }
    };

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

            await employeeService.updateStatus(employee.id, nextStatus);
            setSuccess("Employee account status updated.");
            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update employee status."
            );
        }
    };

    return (
        <div className="access-page">
            <PageHeader
                title="Employee Management"
                subtitle="Create system employee accounts and assign access roles."
            />

            {error && <div className="access-alert error">{error}</div>}
            {success && <div className="access-alert success">{success}</div>}

            <section className="access-card">
                <h2>Create Employee Account</h2>

                <form onSubmit={handleSubmit}>
                    <div className="access-form-grid">
                        <div className="access-field">
                            <label>Username</label>
                            <input
                                value={form.username}
                                onChange={e =>
                                    setForm({ ...form, username: e.target.value })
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
                                    setForm({ ...form, email: e.target.value })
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
                                    setForm({ ...form, password: e.target.value })
                                }
                                placeholder="Minimum 8 characters"
                                required
                            />
                        </div>

                        <div className="access-field">
                            <label>Assign Role</label>
                            <select
                                value={form.roleId}
                                onChange={e =>
                                    setForm({ ...form, roleId: e.target.value })
                                }
                                required
                            >
                                <option value="">Select Role</option>
                                {roles.map(role => (
                                    <option key={role.id} value={role.id}>
                                        {role.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="access-primary-btn"
                        disabled={saving || roles.length === 0}
                    >
                        {saving ? "Creating..." : "Create Employee"}
                    </button>

                    {roles.length === 0 && (
                        <p className="access-help">
                            Create an enabled role before creating an employee.
                        </p>
                    )}
                </form>
            </section>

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
                                    <th>Assigned Role</th>
                                    <th>Permissions</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {employees.length === 0 ? (
                                    <tr>
                                        <td colSpan="7">No employees found.</td>
                                    </tr>
                                ) : employees.map(employee => (
                                    <tr key={employee.id}>
                                        <td>{employee.id}</td>
                                        <td>{employee.username}</td>
                                        <td>{employee.email}</td>
                                        <td>{employee.assignedRoleName || "-"}</td>
                                        <td>{employee.permissions?.length || 0}</td>
                                        <td>
                                            <span className={
                                                employee.enabled
                                                    ? "access-status active"
                                                    : "access-status inactive"
                                            }>
                                                {employee.enabled ? "Active" : "Disabled"}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="access-actions">
                                                <button
                                                    className="access-small-btn"
                                                    onClick={() => changeRole(employee)}
                                                >
                                                    Change Role
                                                </button>

                                                <button
                                                    className={`access-small-btn ${
                                                        employee.enabled ? "danger" : ""
                                                    }`}
                                                    onClick={() => toggleStatus(employee)}
                                                >
                                                    {employee.enabled ? "Disable" : "Enable"}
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
