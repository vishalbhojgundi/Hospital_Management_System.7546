import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import doctorService from "../services/doctorService";
import PageHeader from "../components/PageHeader";
import SearchBar from "../components/SearchBar";
import Loading from "../components/Loading";

export default function Doctors() {
    const [doctors, setDoctors] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();


const loadDoctors = async () => {
    try {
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
        if (!window.confirm("Delete this doctor?")) return;

        try {
            await doctorService.delete(id);
            loadDoctors();
        } catch (error) {
            alert("Unable to delete doctor.");
        }
    };

    const filtered = doctors.filter((doctor) =>
        `${doctor.firstName} ${doctor.lastName} ${doctor.specialization}`
            .toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <PageHeader
                title="Doctors"
                subtitle="Manage hospital doctors"
                action={
                    <button onClick={() => navigate("/doctors/add")}>
                        Add Doctor
                    </button>
                }
            />

            <SearchBar value={search} onChange={setSearch}
                placeholder="Search doctors..." />

            {loading ? <Loading /> : (
                <div className="table-container">
                    <table>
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
                            {filtered.map((doctor) => (
                                <tr key={doctor.id}>
                                    <td>{doctor.id}</td>
                                    <td>{doctor.firstName} {doctor.lastName}</td>
                                    <td>{doctor.specialization}</td>
                                    <td>{doctor.phone}</td>
                                    <td>{doctor.email}</td>
                                    <td>
                                        <button onClick={() =>
                                            navigate(`/doctors/edit/${doctor.id}`)}>
                                            Edit
                                        </button>
                                        <button onClick={() =>
                                            deleteDoctor(doctor.id)}>
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}