
import React, { useEffect, useMemo, useState } from "react";
import paymentService from "../services/paymentService";
import billingService from "../services/billingService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";
import "../styles/payments.css";

const initialForm = {
    billId: "",
    amount: "",
    paymentMethod: "CASH",
    transactionReference: "",
    paymentDate: new Date().toISOString().slice(0, 16),
    status: "PENDING"
};

const money = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;

export default function Payments() {
    const [payments, setPayments] = useState([]);
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("ALL");
    const [form, setForm] = useState(initialForm);
    const [error, setError] = useState("");

    const loadData = async () => {
        setLoading(true);
        try {
            const [paymentData, billData] = await Promise.all([
                paymentService.getAll(),
                billingService.getAll()
            ]);

            setPayments(Array.isArray(paymentData) ? paymentData : []);
            setBills(Array.isArray(billData) ? billData : []);
        } catch (err) {
            alert(err.response?.data?.message || "Unable to load payment data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredPayments = useMemo(() => {
        return payments.filter((payment) => {
            const searchText =
                `${payment.patientName || ""} ${payment.billNumber || ""} ` +
                `${payment.transactionReference || ""} ${payment.paymentMethod || ""}`;

            const matchesSearch =
                searchText.toLowerCase().includes(search.toLowerCase());

            const matchesStatus =
                filter === "ALL" || payment.status === filter;

            return matchesSearch && matchesStatus;
        });
    }, [payments, search, filter]);

    const totals = useMemo(() => ({
        count: payments.length,
        paid: payments
            .filter((p) => p.status === "PAID")
            .reduce((sum, p) => sum + Number(p.amount || 0), 0),
        pending: payments
            .filter((p) => p.status === "PENDING")
            .reduce((sum, p) => sum + Number(p.amount || 0), 0)
    }), [payments]);

    const openAdd = () => {
        setEditingId(null);
        setForm(initialForm);
        setError("");
        setModalOpen(true);
    };

    const openEdit = (payment) => {
        setEditingId(payment.id);
        setForm({
            billId: String(payment.billId),
            amount: String(payment.amount),
            paymentMethod: payment.paymentMethod || "CASH",
            transactionReference: payment.transactionReference || "",
            paymentDate: payment.paymentDate
                ? payment.paymentDate.slice(0, 16)
                : initialForm.paymentDate,
            status: payment.status || "PENDING"
        });
        setError("");
        setModalOpen(true);
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const selectedBill = bills.find(
        (bill) => String(bill.id) === String(form.billId)
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const amount = Number(form.amount);

        if (!form.billId) {
            setError("Please select a bill.");
            return;
        }

        if (!Number.isFinite(amount) || amount <= 0) {
            setError("Enter a valid payment amount.");
            return;
        }

        const payload = {
            billId: Number(form.billId),
            amount,
            paymentMethod: form.paymentMethod,
            transactionReference: form.transactionReference.trim() || null,
            paymentDate: form.paymentDate
                ? form.paymentDate + ":00"
                : null,
            status: form.status
        };

        setSaving(true);

        try {
            if (editingId) {
                await paymentService.update(editingId, payload);
            } else {
                await paymentService.create(payload);
            }

            setModalOpen(false);
            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to save payment."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (payment) => {
        if (!window.confirm(`Delete payment #${payment.id}?`)) return;

        try {
            await paymentService.delete(payment.id);
            await loadData();
        } catch (err) {
            alert(err.response?.data?.message || "Unable to delete payment.");
        }
    };

    return (
        <div className="payments-page">
            <PageHeader
                title="Payments Management"
                subtitle="Record and manage hospital payments"
            />

            <div className="payments-top-action">
                <button className="payments-primary-btn" onClick={openAdd}>
                    + Record Payment
                </button>
            </div>

            {loading ? <Loading /> : (
                <>
                    <div className="payments-stats">
                        <div className="payments-stat">
                            <span>Total Payments</span>
                            <strong>{totals.count}</strong>
                        </div>
                        <div className="payments-stat">
                            <span>Successful Payments</span>
                            <strong>{money(totals.paid)}</strong>
                        </div>
                        <div className="payments-stat">
                            <span>Pending Payments</span>
                            <strong>{money(totals.pending)}</strong>
                        </div>
                    </div>

                    <div className="payments-toolbar">
                        <input
                            type="search"
                            placeholder="Search patient, bill or reference..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        >
                            <option value="ALL">All statuses</option>
                            <option value="PENDING">Pending</option>
                            <option value="PAID">Paid</option>
                            <option value="FAILED">Failed</option>
                            <option value="REFUNDED">Refunded</option>
                        </select>
                    </div>

                    <div className="payments-table-wrap">
                        <table className="payments-table">
                            <thead>
                                <tr>
                                    <th>Payment ID</th>
                                    <th>Bill Number</th>
                                    <th>Patient</th>
                                    <th>Amount</th>
                                    <th>Method</th>
                                    <th>Payment Date</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredPayments.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="payments-empty">
                                            No payment records found.
                                        </td>
                                    </tr>
                                ) : filteredPayments.map((payment) => (
                                    <tr key={payment.id}>
                                        <td>#{payment.id}</td>
                                        <td>{payment.billNumber}</td>
                                        <td>{payment.patientName}</td>
                                        <td>{money(payment.amount)}</td>
                                        <td>{payment.paymentMethod}</td>
                                        <td>
                                            {payment.paymentDate
                                                ? new Date(payment.paymentDate)
                                                    .toLocaleString("en-IN")
                                                : "-"}
                                        </td>
                                        <td>
                                            <span className={`payment-status ${payment.status?.toLowerCase()}`}>
                                                {payment.status}
                                            </span>
                                        </td>
                                        <td className="payment-actions">
                                            <button onClick={() => openEdit(payment)}>
                                                Edit
                                            </button>
                                            <button
                                                className="payment-delete"
                                                onClick={() => handleDelete(payment)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {modalOpen && (
                <div className="payment-modal-backdrop">
                    <div className="payment-modal">
                        <div className="payment-modal-heading">
                            <h2>{editingId ? "Update Payment" : "Record Payment"}</h2>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <label>Select Bill *</label>
                            <select
                                name="billId"
                                value={form.billId}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Choose a bill</option>
                                {bills.map((bill) => (
                                    <option key={bill.id} value={bill.id}>
                                        {bill.billNumber} - {bill.patientName}
                                        {" (Balance: "}{money(bill.balanceAmount)}{")"}
                                    </option>
                                ))}
                            </select>

                            {selectedBill && (
                                <div className="payment-bill-info">
                                    <p>Total: <strong>{money(selectedBill.totalAmount)}</strong></p>
                                    <p>Paid: <strong>{money(selectedBill.paidAmount)}</strong></p>
                                    <p>Balance: <strong>{money(selectedBill.balanceAmount)}</strong></p>
                                </div>
                            )}

                            <label>Payment Amount (₹) *</label>
                            <input
                                type="number"
                                name="amount"
                                min="0.01"
                                step="0.01"
                                value={form.amount}
                                onChange={handleChange}
                                required
                            />

                            <label>Payment Method</label>
                            <select
                                name="paymentMethod"
                                value={form.paymentMethod}
                                onChange={handleChange}
                            >
                                <option value="CASH">Cash</option>
                                <option value="CARD">Card</option>
                                <option value="UPI">UPI</option>
                                <option value="NET_BANKING">Net Banking</option>
                                <option value="INSURANCE">Insurance</option>
                            </select>

                            <label>Transaction Reference</label>
                            <input
                                name="transactionReference"
                                maxLength="100"
                                value={form.transactionReference}
                                onChange={handleChange}
                                placeholder="Optional transaction ID"
                            />

                            <label>Payment Date</label>
                            <input
                                type="datetime-local"
                                name="paymentDate"
                                value={form.paymentDate}
                                onChange={handleChange}
                            />

                            <label>Payment Status *</label>
                            <select
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                            >
                                <option value="PENDING">Pending</option>
                                <option value="PAID">Paid</option>
                                <option value="FAILED">Failed</option>
                                <option value="REFUNDED">Refunded</option>
                            </select>

                            {error && (
                                <p className="payment-error">{error}</p>
                            )}

                            <div className="payment-modal-actions">
                                <button
                                    type="button"
                                    className="payment-cancel-btn"
                                    onClick={() => setModalOpen(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="payments-primary-btn"
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." :
                                        editingId ? "Update Payment" : "Save Payment"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
