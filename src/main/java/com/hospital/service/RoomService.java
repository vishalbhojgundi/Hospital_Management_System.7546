
package com.hospital.service;

import com.hospital.entity.Room;
import com.hospital.repository.RoomRepository;
import com.hospital.repository.AdmissionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class RoomService {

    private final RoomRepository roomRepository;
    private final AdmissionRepository admissionRepository;

    public RoomService(
            RoomRepository roomRepository,
            AdmissionRepository admissionRepository) {

        this.roomRepository = roomRepository;
        this.admissionRepository = admissionRepository;
    }

    // CREATE ROOM
    public Room saveRoom(Room room) {

        validateRoom(room);

        String roomNumber = room.getRoomNumber().trim();

        if (roomRepository.existsByRoomNumber(roomNumber)) {
            throw new IllegalArgumentException(
                    "Room number already exists: " + roomNumber);
        }

        room.setRoomNumber(roomNumber);

        int totalBeds = room.getTotalBeds();

        // A new room has no admissions.
        room.setAvailableBeds(totalBeds);

        if (room.getStatus() == null || room.getStatus().isBlank()) {
            room.setStatus("AVAILABLE");
        }

        return roomRepository.save(room);
    }

    // GET ALL ROOMS
    public List<Room> getAllRooms() {

        List<Room> rooms = roomRepository.findAll();

        rooms.forEach(this::synchronizeAvailability);

        return rooms;
    }

    // GET AVAILABLE ROOMS
    public List<Room> getAvailableRooms() {

        return getAllRooms()
                .stream()
                .filter(room -> room.getAvailableBeds() != null)
                .filter(room -> room.getAvailableBeds() > 0)
                .filter(room -> !"MAINTENANCE".equalsIgnoreCase(
                        room.getStatus()))
                .toList();
    }

    // GET ROOM BY ID
    public Room getRoomById(Long id) {

        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Room not found with ID: " + id));

        synchronizeAvailability(room);

        return room;
    }

    // UPDATE ROOM
    public Room updateRoom(Long id, Room updated) {

        Room existing = roomRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Room not found with ID: " + id));

        validateRoom(updated);

        String roomNumber = updated.getRoomNumber().trim();

        if (roomRepository.existsByRoomNumberAndIdNot(roomNumber, id)) {
            throw new IllegalArgumentException(
                    "Room number already exists: " + roomNumber);
        }

        long occupiedBeds = admissionRepository
                .countByRoom_IdAndStatusIgnoreCase(id, "ADMITTED");

        int totalBeds = updated.getTotalBeds();

        if (totalBeds < occupiedBeds) {
            throw new IllegalArgumentException(
                    "Total beds cannot be less than occupied beds: "
                            + occupiedBeds);
        }

        existing.setRoomNumber(roomNumber);
        existing.setRoomType(updated.getRoomType());
        existing.setTotalBeds(totalBeds);
        existing.setDailyCharge(updated.getDailyCharge());

        // Never accept availableBeds from the frontend.
        existing.setAvailableBeds(
                totalBeds - (int) occupiedBeds);

        if (updated.getStatus() != null &&
                updated.getStatus().equalsIgnoreCase("MAINTENANCE")) {

            existing.setStatus("MAINTENANCE");
        } else {
            updateRoomStatus(existing);
        }

        return roomRepository.save(existing);
    }

    // DELETE ROOM
    public void deleteRoom(Long id) {

        Room room = getRoomById(id);

        long occupiedBeds = admissionRepository
                .countByRoom_IdAndStatusIgnoreCase(id, "ADMITTED");

        if (occupiedBeds > 0) {
            throw new IllegalArgumentException(
                    "Cannot delete a room that has admitted patients.");
        }

        admissionRepository.findAll().stream()
                .filter(admission ->
                        admission.getRoom().getId().equals(id))
                .findAny()
                .ifPresent(admission -> {
                    throw new IllegalArgumentException(
                            "Cannot delete a room linked to admission records.");
                });

        roomRepository.delete(room);
    }

    // SYNCHRONIZE AVAILABLE BEDS FROM ADMISSIONS
    public void synchronizeAvailability(Room room) {

        long occupiedBeds = admissionRepository
                .countByRoom_IdAndStatusIgnoreCase(
                        room.getId(), "ADMITTED");

        int totalBeds = room.getTotalBeds() == null
                ? 0 : room.getTotalBeds();

        int availableBeds = Math.max(
                0, totalBeds - (int) occupiedBeds);

        room.setAvailableBeds(availableBeds);

        if (!"MAINTENANCE".equalsIgnoreCase(room.getStatus())) {
            updateRoomStatus(room);
        }

        roomRepository.save(room);
    }

    private void updateRoomStatus(Room room) {

        if (room.getAvailableBeds() != null
                && room.getAvailableBeds() == 0) {

            room.setStatus("OCCUPIED");
        } else {
            room.setStatus("AVAILABLE");
        }
    }

    private void validateRoom(Room room) {

        if (room.getRoomNumber() == null ||
                room.getRoomNumber().isBlank()) {

            throw new IllegalArgumentException(
                    "Room number is required.");
        }

        if (room.getTotalBeds() == null ||
                room.getTotalBeds() <= 0) {

            throw new IllegalArgumentException(
                    "Total beds must be greater than zero.");
        }

        if (room.getDailyCharge() != null &&
                room.getDailyCharge().compareTo(BigDecimal.ZERO) < 0) {

            throw new IllegalArgumentException(
                    "Daily charge cannot be negative.");
        }
    }
}
