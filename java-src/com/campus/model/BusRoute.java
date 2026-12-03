package com.campus.model;

import java.util.List;

/**
 * Campus bus route model with driver metadata, stops, timings, and seat capacity.
 */
public class BusRoute {
    private final String id;
    private final String routeNumber;
    private final String routeName;
    private final String driverName;
    private final String driverPhone;
    private final String departureTime;
    private final int capacity;
    private int occupiedSeats;
    private String status;
    private final List<String> stops;

    public BusRoute(
            String id,
            String routeNumber,
            String routeName,
            String driverName,
            String driverPhone,
            String departureTime,
            int capacity,
            int occupiedSeats,
            String status,
            List<String> stops) {
        this.id = id;
        this.routeNumber = routeNumber;
        this.routeName = routeName;
        this.driverName = driverName;
        this.driverPhone = driverPhone;
        this.departureTime = departureTime;
        this.capacity = capacity;
        this.occupiedSeats = occupiedSeats;
        this.status = status;
        this.stops = List.copyOf(stops);
    }

    public String getId() { return id; }
    public String getRouteNumber() { return routeNumber; }
    public String getRouteName() { return routeName; }
    public String getDriverName() { return driverName; }
    public String getDriverPhone() { return driverPhone; }
    public String getDepartureTime() { return departureTime; }
    public int getCapacity() { return capacity; }
    public int getOccupiedSeats() { return occupiedSeats; }
    public void setOccupiedSeats(int occupiedSeats) { this.occupiedSeats = Math.max(0, Math.min(capacity, occupiedSeats)); }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public List<String> getStops() { return stops; }
}
