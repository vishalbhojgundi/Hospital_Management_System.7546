
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import patientService from "../services/patientService";
import DataTable from "../components/DataTable";
import SearchBar from "../components/SearchBar";
import PageHeader from "../components/PageHeader";

const Patients = () => {
    const [patients, setPatients] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const loadPatients = async () => {
        try {
            setPatients(await patientService.getAll());
        } catch (error) {
            alert("Unable to load patients.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPatients();
    }, []);

    const filtered = patients.filter((p) =>
        `${p.firstName} ${p.lastName} ${p.email}`
            .toLowerCase().includes(search.toLowerCase())
    );

    const columns = [
        { key: "id", label: "ID" },
        { key: "firstName", label: "First Name" },
        { key: "lastName", label: "Last Name" },
        { key: "gender", label: "Gender" },
        { key: "phone", label: "Phone" },
        { key: "email", label: "Email" }
    ];

    const deletePatient = async (patient) => {
        if (!window.confirm("Delete this patient?")) return;

        try {
            await patientService.delete(patient.id);
            loadPatients();
        } catch {
            alert("Unable to delete patient.");
        }
    };

    return (
        <div className="page-container">
            <PageHeader
                title="Patients"
                subtitle="Manage hospital patients"
                action={
                    <button onClick={() => navigate("/patients/add")}>
                        Add Patient
                    </button>
                }
            />

            <SearchBar value={search} onChange={setSearch} />
            <DataTable
                columns={columns}
                data={filtered}
                loading={loading}
                onView={(p) => navigate(`/patients/${p.id}`)}
                onEdit={(p) => navigate(`/patients/edit/${p.id}`)}
                onDelete={deletePatient}
            />
        </div>
    );
};

export default Patients;
