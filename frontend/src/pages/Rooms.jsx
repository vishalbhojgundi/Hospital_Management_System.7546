
import React, { useEffect, useMemo, useState } from "react";
import {
    Plus, Search, Pencil, Trash2, Eye, X, BedDouble, RefreshCw
} from "lucide-react";

import roomService from "../services/roomService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";
import "../styles/rooms.css";

const initialForm = {
    roomNumber: "",
    roomType: "GENERAL",
    totalBeds: 1,
    availableBeds: 1,
    dailyCharge: "",
    status: "AVAILABLE"
};

const roomStatuses = ["AVAILABLE", "OCCUPIED", "MAINTENANCE"];

export default function Rooms() {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [viewRoom, setViewRoom] = useState(null);
    const [form, setForm] = useState(initialForm);

    const loadRooms = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await roomService.getAll();
            setRooms(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Rooms loading error:", err);
            setError(err.response?.data?.message || "Unable to load rooms.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRooms();
    }, []);

    const filteredRooms = useMemo(() => {
        return rooms.filter((room) => {
            const text = [
                room.roomNumber,
                room.roomType,
                room.status
            ].join(" ").toLowerCase();

            return text.includes(search.toLowerCase()) &&
                (!statusFilter || room.status === statusFilter);
        });
    }, [rooms, search, statusFilter]);

    const totalBeds = rooms.reduce(
        (sum, room) => sum + Number(room.totalBeds || 0), 0
    );

    const availableBeds = rooms.reduce(
        (sum, room) => sum + Number(room.availableBeds || 0), 0
    );

    const openAdd = () => {
        setSelectedRoom(null);
        setForm(initialForm);
        setError("");
        setShowModal(true);
    };

    const openEdit = (room) => {
        setSelectedRoom(room);
        setForm({
            roomNumber: room.roomNumber || "",
            roomType: room.roomType || "GENERAL",
            totalBeds: room.totalBeds ?? 1,
            availableBeds: room.availableBeds ?? 0,
            dailyCharge: room.dailyCharge ?? "",
            status: room.status || "AVAILABLE"
        });
        setError("");
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedRoom(null);
        setForm(initialForm);
    };

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => {
            const next = { ...previous, [name]: value };

            if (name === "totalBeds" && Number(next.availableBeds) > Number(value)) {
                next.availableBeds = value;
            }

            return next;
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const total = Number(form.totalBeds);
        const available = Number(form.availableBeds);

        if (total <= 0 || available < 0 || available > total) {
            setError("Check the total beds and available beds values.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const payload = {
                roomNumber: form.roomNumber.trim(),
                roomType: form.roomType,
                totalBeds: total,
                availableBeds: available,
                dailyCharge: form.dailyCharge === ""
                    ? null : Number(form.dailyCharge),
                status: form.status
            };

            if (selectedRoom) {
                await roomService.update(selectedRoom.id, payload);
            } else {
                await roomService.create(payload);
            }

            closeModal();
            await loadRooms();
        } catch (err) {
            console.error("Room save error:", err);
            setError(err.response?.data?.message || "Unable to save room.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (room) => {
        if (!window.confirm(
            `Are you sure you want to delete room ${room.roomNumber}?`
        )) return;

        try {
            setError("");
            await roomService.delete(room.id);
            await loadRooms();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete room. It may be linked to an admission."
            );
        }
    };

    return (
        <div className="page-container rooms-page">
            <PageHeader
                title="Room Management"
                subtitle="Manage hospital rooms, bed capacity and availability."
                action={
                    <button className="room-primary-button" onClick={openAdd}>
                        <Plus size={18} /> Add Room
                    </button>
                }
            />

            <div className="room-stats">
                <div className="room-stat-card">
                    <BedDouble />
                    <div><span>Total Rooms</span><h2>{rooms.length}</h2></div>
                </div>
                <div className="room-stat-card">
                    <BedDouble />
                    <div><span>Total Beds</span><h2>{totalBeds}</h2></div>
                </div>
                <div className="room-stat-card">
                    <BedDouble />
                    <div><span>Available Beds</span><h2>{availableBeds}</h2></div>
                </div>
                <div className="room-stat-card">
                    <BedDouble />
                    <div>
                        <span>Occupied Beds</span>
                        <h2>{Math.max(0, totalBeds - availableBeds)}</h2>
                    </div>
                </div>
            </div>

            {error && (
                <div className="room-error" role="alert">
                    {error}
                    <button onClick={() => setError("")}><X size={16} /></button>
                </div>
            )}

            <div className="room-toolbar">
                <div className="room-search">
                    <Search size={18} />
                    <input
                        placeholder="Search room number or type..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="">All Statuses</option>
                    {roomStatuses.map((status) => (
                        <option key={status} value={status}>
                            {status.replace("_", " ")}
                        </option>
                    ))}
                </select>

                <button className="room-refresh-button"
                    onClick={loadRooms} disabled={loading} title="Refresh">
                    <RefreshCw size={17} />
                </button>
            </div>

            <div className="room-table-card">
                <div className="room-table-heading">
                    <h3>Hospital Rooms</h3>
                    <span>{filteredRooms.length} records</span>
                </div>

                {loading ? <Loading /> : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Room Number</th>
                                    <th>Room Type</th>
                                    <th>Total Beds</th>
                                    <th>Available Beds</th>
                                    <th>Daily Charge</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredRooms.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="room-empty">
                                            No rooms found.
                                        </td>
                                    </tr>
                                ) : filteredRooms.map((room) => (
                                    <tr key={room.id}>
                                        <td>#{room.id}</td>
                                        <td className="room-number">{room.roomNumber}</td>
                                        <td>{room.roomType || "-"}</td>
                                        <td>{room.totalBeds ?? 0}</td>
                                        <td>{room.availableBeds ?? 0}</td>
                                        <td>
                                            {room.dailyCharge != null
                                                ? `₹${Number(room.dailyCharge).toFixed(2)}`
                                                : "-"}
                                        </td>
                                        <td>
                                            <span className={`room-status ${String(room.status || "").toLowerCase()}`}>
                                                {(room.status || "UNKNOWN").replace("_", " ")}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="room-actions">
                                                <button title="View"
                                                    onClick={() => setViewRoom(room)}>
                                                    <Eye size={17} />
                                                </button>
                                                <button title="Edit"
                                                    onClick={() => openEdit(room)}>
                                                    <Pencil size={17} />
                                                </button>
                                                <button title="Delete"
                                                    onClick={() => handleDelete(room)}>
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showModal && (
                <div className="room-modal-overlay">
                    <div className="room-modal">
                        <div className="room-modal-header">
                            <div>
                                <h2>{selectedRoom ? "Edit Room" : "Add Room"}</h2>
                                <p>Enter room and bed information.</p>
                            </div>
                            <button onClick={closeModal}><X /></button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="room-form-grid">
                                <label>
                                    Room Number *
                                    <input name="roomNumber"
                                        value={form.roomNumber}
                                        onChange={handleChange}
                                        placeholder="e.g. R-101"
                                        maxLength="30" required />
                                </label>

                                <label>
                                    Room Type *
                                    <select name="roomType" value={form.roomType}
                                        onChange={handleChange} required>
                                        <option value="GENERAL">General</option>
                                        <option value="PRIVATE">Private</option>
                                        <option value="SEMI_PRIVATE">Semi Private</option>
                                        <option value="ICU">ICU</option>
                                        <option value="EMERGENCY">Emergency</option>
                                        <option value="DELUXE">Deluxe</option>
                                    </select>
                                </label>

                                <label>
                                    Total Beds *
                                    <input type="number" name="totalBeds"
                                        value={form.totalBeds} onChange={handleChange}
                                        min="1" required />
                                </label>

                                <label>
                                    Available Beds *
                                    <input type="number" name="availableBeds"
                                        value={form.availableBeds} onChange={handleChange}
                                        min="0" max={form.totalBeds} required />
                                </label>

                                <label>
                                    Daily Charge (₹)
                                    <input type="number" name="dailyCharge"
                                        value={form.dailyCharge} onChange={handleChange}
                                        min="0" step="0.01" />
                                </label>

                                <label>
                                    Status
                                    <select name="status" value={form.status}
                                        onChange={handleChange}>
                                        {roomStatuses.map((status) => (
                                            <option key={status} value={status}>
                                                {status.replace("_", " ")}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            </div>

                            {error && <p className="room-form-error">{error}</p>}

                            <div className="room-modal-footer">
                                <button type="button" className="room-cancel-button"
                                    onClick={closeModal}>Cancel</button>
                                <button type="submit" className="room-primary-button"
                                    disabled={saving}>
                                    {saving ? "Saving..." :
                                        selectedRoom ? "Update Room" : "Save Room"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {viewRoom && (
                <div className="room-modal-overlay">
                    <div className="room-modal room-view-modal">
                        <div className="room-modal-header">
                            <div>
                                <h2>Room Details</h2>
                                <p>Room ID: #{viewRoom.id}</p>
                            </div>
                            <button onClick={() => setViewRoom(null)}><X /></button>
                        </div>

                        <div className="room-details-grid">
                            <div><span>Room Number</span><strong>{viewRoom.roomNumber}</strong></div>
                            <div><span>Room Type</span><strong>{viewRoom.roomType}</strong></div>
                            <div><span>Total Beds</span><strong>{viewRoom.totalBeds}</strong></div>
                            <div><span>Available Beds</span><strong>{viewRoom.availableBeds}</strong></div>
                            <div><span>Daily Charge</span><strong>{viewRoom.dailyCharge != null ? `₹${viewRoom.dailyCharge}` : "-"}</strong></div>
                            <div><span>Status</span><strong>{viewRoom.status}</strong></div>
                        </div>

                        <div className="room-modal-footer">
                            <button className="room-cancel-button"
                                onClick={() => setViewRoom(null)}>Close</button>
                            <button className="room-primary-button" onClick={() => {
                                setViewRoom(null);
                                openEdit(viewRoom);
                            }}>
                                <Pencil size={16} /> Edit Room
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
