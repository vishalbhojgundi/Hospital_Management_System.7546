import React, { useEffect, useState } from "react";
import medicalRecordService from "../services/medicalRecordService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";

export default function MedicalRecords() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        medicalRecordService.getAll()
            .then((data) => setRecords(Array.isArray(data) ? data : []))
            .catch(() => alert("Unable to load medical records."))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div>
            <PageHeader title="Medical Records"
                subtitle="View patient medical history" />

            {loading ? <Loading /> : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Patient ID</th>
                                <th>Doctor ID</th>
                                <th>Diagnosis</th>
                                <th>Treatment</th>
                                <th>Record Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {records.map((record) => (
                                <tr key={record.id}>
                                    <td>{record.id}</td>
                                    <td>{record.patientId}</td>
                                    <td>{record.doctorId}</td>
                                    <td>{record.diagnosis}</td>
                                    <td>{record.treatment}</td>
                                    <td>{record.recordDate}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}