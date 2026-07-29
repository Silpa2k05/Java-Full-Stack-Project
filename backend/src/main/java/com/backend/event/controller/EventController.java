package com.backend.event.controller;

import com.backend.event.entity.Event;
import com.backend.event.repository.EventRepository;
import com.backend.social.entity.UpdateUpvote;
import com.backend.social.repository.UpdateUpvoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class EventController {

    private final EventRepository eventRepository;
    private final UpdateUpvoteRepository upvoteRepository;

    @GetMapping
    public ResponseEntity<List<Event>> getAllEvents() {
        return ResponseEntity.ok(eventRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<?> createEvent(@RequestBody Event event) {
        return ResponseEntity.ok(eventRepository.save(event));
    }

    @PostMapping("/{eventId}/like")
    public ResponseEntity<Event> toggleUpvote(
            @PathVariable Long eventId,
            @RequestBody Map<String, Object> body) {
        String userId = body.get("userId").toString();
        String userRole = body.getOrDefault("userRole", "STUDENT").toString();

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));

        Optional<UpdateUpvote> existing = upvoteRepository.findByPostIdAndUserIdStrAndUserRole(eventId, userId, userRole);
        if (existing.isPresent()) {
            upvoteRepository.delete(existing.get());
            event.setUpvotesCount(Math.max(0, (event.getUpvotesCount() == null ? 1 : event.getUpvotesCount()) - 1));
        } else {
            UpdateUpvote upvote = new UpdateUpvote();
            upvote.setPostId(eventId);
            upvote.setUserIdStr(userId);
            upvote.setUserRole(userRole);
            upvoteRepository.save(upvote);
            event.setUpvotesCount((event.getUpvotesCount() == null ? 0 : event.getUpvotesCount()) + 1);
        }

        return ResponseEntity.ok(eventRepository.save(event));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Event> updateEvent(@PathVariable Long id, @RequestBody Event eventDetails) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found"));

        if (eventDetails.getTitle() != null) event.setTitle(eventDetails.getTitle());
        if (eventDetails.getDescription() != null) event.setDescription(eventDetails.getDescription());
        if (eventDetails.getEventType() != null) event.setEventType(eventDetails.getEventType());
        if (eventDetails.getEventDate() != null) event.setEventDate(eventDetails.getEventDate());
        if (eventDetails.getOrganizer() != null) event.setOrganizer(eventDetails.getOrganizer());

        return ResponseEntity.ok(eventRepository.save(event));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteEvent(@PathVariable Long id) {
        eventRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Event deleted successfully"));
    }
}
