
import React, { useEffect, useMemo, useState } from "react";
import billingService from "../services/billingService";
import patientService from "../services/patientService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";
import "../styles/billing.css";

const initialForm = {
    patientId: "",
    billNumber: "",
    totalAmount: "",
    paidAmount: "0",
    billDate: new Date().toISOString().slice(0, 10)
};

const money = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;

export default function Billing() {
    const [bills, setBills] = useState([]);
    const [patients, setPatients] = useState([]);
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
            const [billData, patientData] = await Promise.all([
                billingService.getAll(),
                patientService.getAll()
            ]);
            setBills(Array.isArray(billData) ? billData : []);
            setPatients(Array.isArray(patientData) ? patientData : []);
        } catch (err) {
            alert(err.response?.data?.message || "Unable to load billing data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredBills = useMemo(() => {
        return bills.filter((bill) => {
            const text = `${bill.billNumber} ${bill.patientName || ""} ${bill.status}`
                .toLowerCase();
            const matchesSearch = text.includes(search.toLowerCase());
            const matchesStatus = filter === "ALL" || bill.status === filter;
            return matchesSearch && matchesStatus;
        });
    }, [bills, search, filter]);

    const totals = useMemo(() => ({
        total: bills.reduce((sum, bill) => sum + Number(bill.totalAmount || 0), 0),
        paid: bills.reduce((sum, bill) => sum + Number(bill.paidAmount || 0), 0),
        balance: bills.reduce((sum, bill) => sum + Number(bill.balanceAmount || 0), 0)
    }), [bills]);

    const openAdd = () => {
        setEditingId(null);
        setForm(initialForm);
        setError("");
        setModalOpen(true);
    };

    const openEdit = (bill) => {
        setEditingId(bill.id);
        setForm({
            patientId: String(bill.patientId),
            billNumber: bill.billNumber || "",
            totalAmount: String(bill.totalAmount ?? ""),
            paidAmount: String(bill.paidAmount ?? "0"),
            billDate: bill.billDate || initialForm.billDate
        });
        setError("");
        setModalOpen(true);
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const total = Number(form.totalAmount);
        const paid = Number(form.paidAmount);

        if (!form.patientId || !form.billNumber.trim()) {
            setError("Please select a patient and enter a bill number.");
            return;
        }
        if (!Number.isFinite(total) || total <= 0) {
            setError("Enter a valid total amount greater than zero.");
            return;
        }
        if (!Number.isFinite(paid) || paid < 0 || paid > total) {
            setError("Paid amount must be between zero and the total amount.");
            return;
        }

        const payload = {
            patientId: Number(form.patientId),
            billNumber: form.billNumber.trim(),
            totalAmount: total,
            paidAmount: paid,
            billDate: form.billDate || null
        };

        setSaving(true);
        try {
            if (editingId) {
                await billingService.update(editingId, payload);
            } else {
                await billingService.create(payload);
            }
            setModalOpen(false);
            await loadData();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to save bill.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (bill) => {
        if (!window.confirm(`Delete bill ${bill.billNumber}?`)) return;

        try {
            await billingService.delete(bill.id);
            await loadData();
        } catch (err) {
            alert(err.response?.data?.message || "Unable to delete bill.");
        }
    };

    return (
        <div className="billing-page">
            <PageHeader
                title="Billing Management"
                subtitle="Create, view and manage patient bills"
            />

            <div className="billing-top-action">
                <button className="billing-primary-btn" onClick={openAdd}>
                    + Create New Bill
                </button>
            </div>

            {loading ? <Loading /> : (
                <>
                    <div className="billing-stats">
                        <div className="billing-stat">
                            <span>Total Bills</span>
                            <strong>{bills.length}</strong>
                        </div>
                        <div className="billing-stat">
                            <span>Total Amount</span>
                            <strong>{money(totals.total)}</strong>
                        </div>
                        <div className="billing-stat">
                            <span>Amount Paid</span>
                            <strong>{money(totals.paid)}</strong>
                        </div>
                        <div className="billing-stat">
                            <span>Outstanding Balance</span>
                            <strong>{money(totals.balance)}</strong>
                        </div>
                    </div>

                    <div className="billing-toolbar">
                        <input
                            type="search"
                            placeholder="Search bill number or patient..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                            <option value="ALL">All statuses</option>
                            <option value="PAID">Paid</option>
                            <option value="PARTIALLY_PAID">Partially Paid</option>
                            <option value="UNPAID">Unpaid</option>
                        </select>
                    </div>

                    <div className="billing-table-wrap">
                        <table className="billing-table">
                            <thead>
                                <tr>
                                    <th>Bill No.</th>
                                    <th>Patient</th>
                                    <th>Date</th>
                                    <th>Total</th>
                                    <th>Paid</th>
                                    <th>Balance</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredBills.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="billing-empty">
                                            No bills found.
                                        </td>
                                    </tr>
                                ) : filteredBills.map((bill) => (
                                    <tr key={bill.id}>
                                        <td>{bill.billNumber}</td>
                                        <td>{bill.patientName}</td>
                                        <td>{bill.billDate}</td>
                                        <td>{money(bill.totalAmount)}</td>
                                        <td>{money(bill.paidAmount)}</td>
                                        <td>{money(bill.balanceAmount)}</td>
                                        <td>
                                            <span className={`billing-status ${bill.status?.toLowerCase()}`}>
                                                {bill.status?.replaceAll("_", " ")}
                                            </span>
                                        </td>
                                        <td className="billing-actions">
                                            <button onClick={() => openEdit(bill)}>Edit</button>
                                            <button className="billing-delete"
                                                onClick={() => handleDelete(bill)}>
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
                <div className="billing-modal-backdrop">
                    <div className="billing-modal">
                        <div className="billing-modal-heading">
                            <h2>{editingId ? "Update Bill" : "Create Bill"}</h2>
                            <button type="button"
                                onClick={() => setModalOpen(false)}>×</button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <label>Patient *</label>
                            <select name="patientId" value={form.patientId}
                                onChange={handleChange} required>
                                <option value="">Select patient</option>
                                {patients.map((patient) => (
                                    <option key={patient.id} value={patient.id}>
                                        {patient.firstName} {patient.lastName}
                                    </option>
                                ))}
                            </select>

                            <label>Bill Number *</label>
                            <input name="billNumber" value={form.billNumber}
                                onChange={handleChange} placeholder="Example: BILL-001"
                                maxLength="50" required />

                            <label>Total Amount (₹) *</label>
                            <input name="totalAmount" type="number" min="0.01"
                                step="0.01" value={form.totalAmount}
                                onChange={handleChange} required />

                            <label>Paid Amount (₹) *</label>
                            <input name="paidAmount" type="number" min="0"
                                step="0.01" value={form.paidAmount}
                                onChange={handleChange} required />

                            <label>Bill Date</label>
                            <input name="billDate" type="date"
                                value={form.billDate} onChange={handleChange} />

                            {error && <p className="billing-error">{error}</p>}

                            <div className="billing-modal-actions">
                                <button type="button"
                                    className="billing-cancel-btn"
                                    onClick={() => setModalOpen(false)}>
                                    Cancel
                                </button>
                                <button type="submit"
                                    className="billing-primary-btn"
                                    disabled={saving}>
                                    {saving ? "Saving..." : editingId ? "Update Bill" : "Create Bill"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
