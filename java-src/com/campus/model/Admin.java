package com.campus.model;

import java.util.List;

/**
 * Admin entity extending User with full campus governance capabilities.
 */
public class Admin extends User {
    private String adminId;
    private String title;
    private String accessLevel;
    private String campusWing;

    public Admin(
            String id,
            String name,
            String email,
            String password,
            String department,
            String phone,
            String adminId,
            String title,
            String accessLevel,
            String campusWing) {
        super(id, name, email, password, department, phone);
        this.adminId = adminId;
        this.title = title;
        this.accessLevel = accessLevel;
        this.campusWing = campusWing;
    }

    @Override
    public String getRole() {
        return "admin";
    }

    @Override
    public String getRoleLabel() {
        return title + " (" + accessLevel + ")";
    }

    @Override
    public List<String> getDashboardModules() {
        return List.of(
                "overview", "details", "manage-students", "manage-faculty",
                "fees", "bus", "attendance", "events", "notices", "oop-architecture", "chatbot"
        );
    }

    @Override
    public String generateSummaryReport() {
        return String.format(
                "Admin[%s | %s | Title=%s | Level=%s | Wing=%s]",
                adminId, getName(), title, accessLevel, campusWing
        );
    }

    public String getAdminId() {
        return adminId;
    }

    public void setAdminId(String adminId) {
        this.adminId = adminId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getAccessLevel() {
        return accessLevel;
    }

    public void setAccessLevel(String accessLevel) {
        this.accessLevel = accessLevel;
    }

    public String getCampusWing() {
        return campusWing;
    }

    public void setCampusWing(String campusWing) {
        this.campusWing = campusWing;
    }
}
