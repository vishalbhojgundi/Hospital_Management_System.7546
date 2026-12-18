
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Pencil, Trash2, X } from "lucide-react";

import doctorService from "../services/doctorService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";
import "../styles/doctors.css";

export default function Doctors() {
    const [doctors, setDoctors] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();

    const loadDoctors = async () => {
        try {
            setLoading(true);
            const doctorsData = await doctorService.getAll();
            setDoctors(Array.isArray(doctorsData) ? doctorsData : []);
        } catch (error) {
            console.error("Doctors API Error:", error);
            alert("Unable to load doctors. Please check the backend.");
            setDoctors([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDoctors();
    }, []);

    const deleteDoctor = async (id) => {
        if (!window.confirm("Are you sure you want to delete this doctor?")) {
            return;
        }

        try {
            await doctorService.delete(id);
            await loadDoctors();
        } catch (error) {
            console.error("Delete Doctor Error:", error);
            alert(
                error.response?.data?.message ||
                "Unable to delete doctor."
            );
        }
    };

    const filtered = doctors.filter((doctor) =>
        `${doctor.firstName} ${doctor.lastName} ${doctor.specialization} ${doctor.email} ${doctor.phone}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="doctors-page">

            <PageHeader
                title="Doctors"
                subtitle="Manage hospital doctors and their information."
                action={
                    <button
                        className="doctor-add-button"
                        onClick={() => navigate("/doctors/add")}
                    >
                        <Plus size={18} />
                        <span>Add Doctor</span>
                    </button>
                }
            />

            <div className="doctors-toolbar">
                <div className="doctor-search-box">
                    <Search size={20} />

                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by doctor name, specialization, phone or email..."
                    />

                    {search && (
                        <button
                            type="button"
                            className="doctor-search-clear"
                            onClick={() => setSearch("")}
                            title="Clear search"
                        >
                            <X size={18} />
                        </button>
                    )}
                </div>

                <span className="doctor-record-count">
                    {filtered.length} doctors
                </span>
            </div>

            <div className="doctors-table-card">

                {loading ? (
                    <Loading />
                ) : (
                    <div className="table-container">
                        <table className="doctors-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Specialization</th>
                                    <th>Phone</th>
                                    <th>Email</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="doctor-empty">
                                            No doctors found.
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map((doctor) => (
                                        <tr key={doctor.id}>
                                            <td>#{doctor.id}</td>

                                            <td className="doctor-name">
                                                {doctor.firstName} {doctor.lastName}
                                            </td>

                                            <td>
                                                <span className="doctor-specialization">
                                                    {doctor.specialization || "-"}
                                                </span>
                                            </td>

                                            <td>{doctor.phone || "-"}</td>
                                            <td>{doctor.email || "-"}</td>

                                            <td>
                                                <div className="doctor-action-buttons">
                                                    <button
                                                        className="doctor-edit-button"
                                                        onClick={() =>
                                                            navigate(`/doctors/edit/${doctor.id}`)
                                                        }
                                                    >
                                                        <Pencil size={14} />
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="doctor-delete-button"
                                                        onClick={() =>
                                                            deleteDoctor(doctor.id)
                                                        }
                                                    >
                                                        <Trash2 size={14} />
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
            </div>
        </div>
    );
}
