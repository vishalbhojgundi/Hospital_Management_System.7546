import React, { useEffect, useState } from "react";
import admissionService from "../services/admissionService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";

export default function Admissions() {
    const [admissions, setAdmissions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
       admissionService.getAll()
           .then((data) => setAdmissions(Array.isArray(data) ? data : []))
            .catch(() => alert("Unable to load admissions."))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div>
            <PageHeader title="Admissions"
                subtitle="Manage patient admissions" />

            {loading ? <Loading /> : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Patient ID</th>
                                <th>Room ID</th>
                                <th>Admission Date</th>
                                <th>Discharge Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {admissions.map((item) => (
                                <tr key={item.id}>
                                    <td>{item.id}</td>
                                    <td>{item.patientId}</td>
                                    <td>{item.roomId}</td>
                                    <td>{item.admissionDate}</td>
                                    <td>{item.dischargeDate || "Not discharged"}</td>
                                    <td>{item.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}