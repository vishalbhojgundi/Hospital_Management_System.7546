import React, { useEffect, useState } from "react";
import pharmacyService from "../services/pharmacyService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";

export default function Pharmacy() {
    const [medicines, setMedicines] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        pharmacyService.getAll()
            .then((data) => setMedicines(Array.isArray(data) ? data : []))
            .catch(() => alert("Unable to load medicines."))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div>
            <PageHeader title="Pharmacy"
                subtitle="Manage hospital medicines" />

            {loading ? <Loading /> : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Medicine Name</th>
                                <th>Category</th>
                                <th>Quantity</th>
                                <th>Price</th>
                                <th>Expiry Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {medicines.map((medicine) => (
                                <tr key={medicine.id}>
                                    <td>{medicine.id}</td>
                                    <td>{medicine.medicineName}</td>
                                    <td>{medicine.category}</td>
                                    <td>{medicine.quantity}</td>
                                    <td>₹{medicine.price}</td>
                                    <td>{medicine.expiryDate}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}