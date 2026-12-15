import React, { useEffect, useState } from "react";
import roomService from "../services/roomService";
import PageHeader from "../components/PageHeader";
import Loading from "../components/Loading";

export default function Rooms() {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        roomService.getAll()
            .then((data) => setRooms(Array.isArray(data) ? data : []))
            .catch(() => alert("Unable to load rooms."))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div>
            <PageHeader title="Rooms"
                subtitle="Manage hospital rooms" />

            {loading ? <Loading /> : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Room Number</th>
                                <th>Room Type</th>
                                <th>Capacity</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rooms.map((room) => (
                                <tr key={room.id}>
                                    <td>{room.id}</td>
                                    <td>{room.roomNumber}</td>
                                    <td>{room.roomType}</td>
                                    <td>{room.capacity}</td>
                                    <td>{room.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}