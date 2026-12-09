package com.hospital.service;

import com.hospital.entity.Room;
import com.hospital.repository.RoomRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RoomService {

    private final RoomRepository roomRepository;

    public RoomService(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    public Room saveRoom(Room room) {
        return roomRepository.save(room);
    }

    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    public Room getRoomById(Long id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Room not found with ID: " + id));
    }

    public Room updateRoom(Long id, Room updated) {
        Room existing = getRoomById(id);

        existing.setRoomNumber(updated.getRoomNumber());
        existing.setRoomType(updated.getRoomType());
        existing.setTotalBeds(updated.getTotalBeds());
        existing.setAvailableBeds(updated.getAvailableBeds());
        existing.setDailyCharge(updated.getDailyCharge());
        existing.setStatus(updated.getStatus());

        return roomRepository.save(existing);
    }

    public void deleteRoom(Long id) {
        roomRepository.delete(getRoomById(id));
    }
}