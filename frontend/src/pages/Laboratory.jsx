import React, { useEffect, useState } from "react";
import laboratoryService from "../services/laboratoryService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";

export default function Laboratory() {
    const [tests, setTests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        laboratoryService.getAll()
            .then((data) => setTests(Array.isArray(data) ? data : []))
            .catch(() => alert("Unable to load laboratory tests."))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div>
            <PageHeader title="Laboratory"
                subtitle="Manage laboratory test records" />

            {loading ? <Loading /> : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Patient ID</th>
                                <th>Test Name</th>
                                <th>Test Date</th>
                                <th>Result</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tests.map((test) => (
                                <tr key={test.id}>
                                    <td>{test.id}</td>
                                    <td>{test.patientId}</td>
                                    <td>{test.testName}</td>
                                    <td>{test.testDate}</td>
                                    <td>{test.result}</td>
                                    <td>{test.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}