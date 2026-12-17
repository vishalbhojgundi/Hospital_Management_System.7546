
package com.hospital.service;

import com.hospital.entity.Room;
import com.hospital.repository.RoomRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class RoomService {

    private final RoomRepository roomRepository;

    public RoomService(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    public Room saveRoom(Room room) {
        validateRoom(room);

        String roomNumber = room.getRoomNumber().trim();

        if (roomRepository.existsByRoomNumber(roomNumber)) {
            throw new IllegalArgumentException(
                    "Room number already exists: " + roomNumber);
        }

        room.setRoomNumber(roomNumber);

        if (room.getAvailableBeds() == null) {
            room.setAvailableBeds(room.getTotalBeds());
        }

        if (room.getStatus() == null || room.getStatus().isBlank()) {
            room.setStatus("AVAILABLE");
        }

        return roomRepository.save(room);
    }

    @Transactional(readOnly = true)
    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Room getRoomById(Long id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Room not found with ID: " + id));
    }

    public Room updateRoom(Long id, Room updated) {
        Room existing = getRoomById(id);

        validateRoom(updated);

        String roomNumber = updated.getRoomNumber().trim();

        if (roomRepository.existsByRoomNumberAndIdNot(roomNumber, id)) {
            throw new IllegalArgumentException(
                    "Room number already exists: " + roomNumber);
        }

        existing.setRoomNumber(roomNumber);
        existing.setRoomType(updated.getRoomType());
        existing.setTotalBeds(updated.getTotalBeds());
        existing.setAvailableBeds(updated.getAvailableBeds());
        existing.setDailyCharge(updated.getDailyCharge());
        existing.setStatus(updated.getStatus());

        if (existing.getStatus() == null || existing.getStatus().isBlank()) {
            existing.setStatus("AVAILABLE");
        }

        return roomRepository.save(existing);
    }

    public void deleteRoom(Long id) {
        roomRepository.delete(getRoomById(id));
    }

    private void validateRoom(Room room) {

        if (room.getRoomNumber() == null ||
                room.getRoomNumber().isBlank()) {
            throw new IllegalArgumentException("Room number is required");
        }

        if (room.getTotalBeds() == null || room.getTotalBeds() <= 0) {
            throw new IllegalArgumentException(
                    "Total beds must be greater than zero");
        }

        if (room.getAvailableBeds() != null &&
                (room.getAvailableBeds() < 0 ||
                        room.getAvailableBeds() > room.getTotalBeds())) {
            throw new IllegalArgumentException(
                    "Available beds must be between zero and total beds");
        }

        if (room.getDailyCharge() != null &&
                room.getDailyCharge().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "Daily charge cannot be negative");
        }
    }
}
