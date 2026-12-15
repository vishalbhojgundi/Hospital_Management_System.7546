import React, { useEffect, useState } from "react";
import billingService from "../services/billingService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";

export default function Billing() {
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        billingService.getAll()
            .then((data) => setBills(Array.isArray(data) ? data : []))
            .catch(() => alert("Unable to load bills."))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div>
            <PageHeader title="Billing"
                subtitle="View and manage hospital bills" />

            {loading ? <Loading /> : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Bill ID</th>
                                <th>Patient ID</th>
                                <th>Amount</th>
                                <th>Bill Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bills.map((bill) => (
                                <tr key={bill.id}>
                                    <td>{bill.id}</td>
                                    <td>{bill.patientId}</td>
                                    <td>₹{bill.amount}</td>
                                    <td>{bill.billingDate}</td>
                                    <td>{bill.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}