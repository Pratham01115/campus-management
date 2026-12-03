package com.campus.model;

import java.util.LinkedHashSet;
import java.util.Set;

/**
 * Represents a campus event with registration/RSVP tracking.
 */
public class CampusEvent {
    private final String id;
    private final String title;
    private final String category;
    private final String date;
    private final String time;
    private final String venue;
    private final String organizer;
    private final String description;
    private final Set<String> registeredUserIds = new LinkedHashSet<>();

    public CampusEvent(
            String id,
            String title,
            String category,
            String date,
            String time,
            String venue,
            String organizer,
            String description) {
        this.id = id;
        this.title = title;
        this.category = category;
        this.date = date;
        this.time = time;
        this.venue = venue;
        this.organizer = organizer;
        this.description = description;
    }

    public boolean toggleRegistration(String userId) {
        if (registeredUserIds.contains(userId)) {
            registeredUserIds.remove(userId);
            return false;
        }
        registeredUserIds.add(userId);
        return true;
    }

    public String getId() { return id; }
    public String getTitle() { return title; }
    public String getCategory() { return category; }
    public String getDate() { return date; }
    public String getTime() { return time; }
    public String getVenue() { return venue; }
    public String getOrganizer() { return organizer; }
    public String getDescription() { return description; }
    public Set<String> getRegisteredUserIds() { return Set.copyOf(registeredUserIds); }
}
