
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Search, Plus, Eye, Pencil, Trash2, RefreshCw,
    Users, Filter, X
} from "lucide-react";

import patientService from "../services/patientService";
import PageHeader from "../components/PageHeader";

export default function Patients() {
    const navigate = useNavigate();

    const [patients, setPatients] = useState([]);
    const [search, setSearch] = useState("");
    const [genderFilter, setGenderFilter] = useState("");
    const [bloodGroupFilter, setBloodGroupFilter] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadPatients = async () => {
        try {
            setLoading(true);
            setError("");

            const result = await patientService.getAll();
            setPatients(Array.isArray(result) ? result : []);

        } catch (err) {
            console.error("Patient loading error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load patients. Check your backend connection and login session."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPatients();
    }, []);

    const filteredPatients = useMemo(() => {
        return patients.filter((patient) => {
            const searchText = [
                patient.id,
                patient.firstName,
                patient.lastName,
                patient.phone,
                patient.email,
                patient.address
            ].join(" ").toLowerCase();

            const matchesSearch = searchText.includes(search.toLowerCase());

            const matchesGender =
                !genderFilter || patient.gender === genderFilter;

            const matchesBloodGroup =
                !bloodGroupFilter || patient.bloodGroup === bloodGroupFilter;

            return matchesSearch && matchesGender && matchesBloodGroup;
        });
    }, [patients, search, genderFilter, bloodGroupFilter]);

    const handleDelete = async (patient) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${patient.firstName} ${patient.lastName}?`
        );

        if (!confirmed) return;

        try {
            await patientService.delete(patient.id);

            setPatients((previous) =>
                previous.filter((item) => item.id !== patient.id)
            );

        } catch (err) {
            console.error("Patient delete error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to delete this patient."
            );
        }
    };

    const clearFilters = () => {
        setSearch("");
        setGenderFilter("");
        setBloodGroupFilter("");
    };

    return (
        <div className="page-container patients-page">

            <PageHeader
                title="Patient Management"
                subtitle="Add, view, update and manage hospital patients."
                action={
                    <button
                        type="button"
                        className="patient-primary-button"
                        onClick={() => navigate("/patients/add")}
                    >
                        <Plus size={18} />
                        Add Patient
                    </button>
                }
            />

            <div className="patient-summary">
                <div className="patient-summary-icon">
                    <Users size={25} />
                </div>

                <div>
                    <span>Total Patients</span>
                    <h2>{patients.length}</h2>
                </div>

                <button
                    type="button"
                    className="patient-refresh-button"
                    onClick={loadPatients}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="patient-error" role="alert">
                    <span>{error}</span>
                    <button type="button" onClick={loadPatients}>
                        Retry
                    </button>
                </div>
            )}

            <div className="patient-filter-panel">

                <div className="patient-search">
                    <Search size={19} />

                    <input
                        type="search"
                        placeholder="Search by name, ID, phone or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    {search && (
                        <button
                            type="button"
                            onClick={() => setSearch("")}
                            aria-label="Clear search"
                        >
                            <X size={17} />
                        </button>
                    )}
                </div>

                <div className="patient-filter">
                    <Filter size={17} />

                    <select
                        value={genderFilter}
                        onChange={(e) => setGenderFilter(e.target.value)}
                    >
                        <option value="">All Genders</option>
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                    </select>

                    <select
                        value={bloodGroupFilter}
                        onChange={(e) => setBloodGroupFilter(e.target.value)}
                    >
                        <option value="">All Blood Groups</option>
                        {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                            (group) => (
                                <option key={group} value={group}>
                                    {group}
                                </option>
                            )
                        )}
                    </select>

                    <button
                        type="button"
                        className="patient-clear-button"
                        onClick={clearFilters}
                    >
                        Clear
                    </button>
                </div>

            </div>

            <div className="patient-table-card">

                <div className="patient-table-heading">
                    <h3>Patient Records</h3>
                    <span>
                        Showing {filteredPatients.length} of {patients.length}
                    </span>
                </div>

                {loading ? (
                    <div className="patient-empty-state">
                        Loading patient records...
                    </div>
                ) : (
                    <div className="table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Patient Name</th>
                                    <th>Gender</th>
                                    <th>Phone</th>
                                    <th>Email</th>
                                    <th>Blood Group</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredPatients.length === 0 ? (
                                    <tr>
                                        <td colSpan="7">
                                            <div className="patient-empty-state">
                                                {patients.length === 0
                                                    ? "No patients registered yet."
                                                    : "No patients match your search or filters."}
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredPatients.map((patient) => (
                                        <tr key={patient.id}>
                                            <td>#{patient.id}</td>

                                            <td className="patient-name-cell">
                                                {patient.firstName} {patient.lastName}
                                            </td>

                                            <td>{patient.gender || "-"}</td>
                                            <td>{patient.phone || "-"}</td>
                                            <td>{patient.email || "-"}</td>

                                            <td>
                                                <span className="blood-group-badge">
                                                    {patient.bloodGroup || "-"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="patient-actions">
                                                    <button
                                                        type="button"
                                                        title="View patient"
                                                        onClick={() =>
                                                            navigate(`/patients/${patient.id}`)
                                                        }
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        title="Edit patient"
                                                        onClick={() =>
                                                            navigate(`/patients/edit/${patient.id}`)
                                                        }
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        title="Delete patient"
                                                        onClick={() => handleDelete(patient)}
                                                    >
                                                        <Trash2 size={17} />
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

            </div>
        </div>
    );
}
