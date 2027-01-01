
package com.hospital.controller;

import com.hospital.entity.Room;
import com.hospital.service.RoomService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rooms")
@CrossOrigin(origins = "http://localhost:5173")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    // Add room
    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROOMS_ADD')")
    public ResponseEntity<Room> saveRoom(@RequestBody Room room) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(roomService.saveRoom(room));
    }

    // Get rooms with available beds
    @GetMapping("/available")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROOMS_VIEW')")
    public ResponseEntity<List<Room>> getAvailableRooms() {

        return ResponseEntity.ok(roomService.getAvailableRooms());
    }

    // Get all rooms
    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROOMS_VIEW')")
    public ResponseEntity<List<Room>> getAllRooms() {

        return ResponseEntity.ok(roomService.getAllRooms());
    }

    // Get room by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROOMS_VIEW')")
    public ResponseEntity<Room> getRoomById(@PathVariable Long id) {

        return ResponseEntity.ok(roomService.getRoomById(id));
    }

    // Update room
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROOMS_EDIT')")
    public ResponseEntity<Room> updateRoom(
            @PathVariable Long id,
            @RequestBody Room room) {

        return ResponseEntity.ok(roomService.updateRoom(id, room));
    }

    // Delete room
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROOMS_DELETE')")
    public ResponseEntity<Void> deleteRoom(@PathVariable Long id) {

        roomService.deleteRoom(id);
        return ResponseEntity.noContent().build();
    }
}
