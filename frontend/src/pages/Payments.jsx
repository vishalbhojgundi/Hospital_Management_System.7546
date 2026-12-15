import React, { useEffect, useState } from "react";
import paymentService from "../services/paymentService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";

export default function Payments() {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        paymentService.getAll()
            .then((data) => setPayments(Array.isArray(data) ? data : []))
            .catch(() => alert("Unable to load payments."))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div>
            <PageHeader title="Payments"
                subtitle="View hospital payment records" />

            {loading ? <Loading /> : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Payment ID</th>
                                <th>Bill ID</th>
                                <th>Amount</th>
                                <th>Payment Date</th>
                                <th>Payment Method</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payments.map((payment) => (
                                <tr key={payment.id}>
                                    <td>{payment.id}</td>
                                    <td>{payment.billId}</td>
                                    <td>₹{payment.amount}</td>
                                    <td>{payment.paymentDate}</td>
                                    <td>{payment.paymentMethod}</td>
                                    <td>{payment.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}