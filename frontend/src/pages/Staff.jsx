import React, { useEffect, useState } from "react";
import staffService from "../services/staffService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";

export default function Staff() {
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        staffService.getAll()
            .then((data) => setStaff(Array.isArray(data) ? data : []))
            .catch(() => alert("Unable to load staff records."))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div>
            <PageHeader title="Staff"
                subtitle="Manage hospital staff information" />

            {loading ? <Loading /> : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Role</th>
                                <th>Department</th>
                                <th>Phone</th>
                                <th>Email</th>
                            </tr>
                        </thead>
                        <tbody>
                            {staff.map((member) => (
                                <tr key={member.id}>
                                    <td>{member.id}</td>
                                    <td>{member.firstName} {member.lastName}</td>
                                    <td>{member.role}</td>
                                    <td>{member.department}</td>
                                    <td>{member.phone}</td>
                                    <td>{member.email}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}