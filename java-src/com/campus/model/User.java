package com.campus.model;

import java.util.List;

/**
 * Abstract base class representing a campus user.
 * Demonstrates Abstraction and Encapsulation across Student, Faculty, and Admin subclasses.
 */
public abstract class User implements Authenticatable, Reportable {
    private final String id;
    private String name;
    private String email;
    private String password;
    private String department;
    private String phone;

    protected User(String id, String name, String email, String password, String department, String phone) {
        if (id == null || id.isBlank()) {
            throw new IllegalArgumentException("User ID cannot be empty.");
        }
        if (email == null || !email.contains("@")) {
            throw new IllegalArgumentException("Valid email is required.");
        }
        this.id = id;
        this.name = name;
        this.email = email.trim().toLowerCase();
        this.password = password;
        this.department = department;
        this.phone = phone;
    }

    @Override
    public boolean authenticate(String email, String password) {
        if (email == null || password == null) {
            return false;
        }
        return this.email.equalsIgnoreCase(email.trim()) && this.password.equals(password);
    }

    @Override
    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        if (name != null && !name.isBlank()) {
            this.name = name.trim();
        }
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        if (email != null && email.contains("@")) {
            this.email = email.trim().toLowerCase();
        }
    }

    protected String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        if (password != null && password.length() >= 4) {
            this.password = password;
        }
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        if (department != null && !department.isBlank()) {
            this.department = department.trim();
        }
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        if (phone != null && !phone.isBlank()) {
            this.phone = phone.trim();
        }
    }

    /**
     * Subclasses define their own accessible dashboard modules (Polymorphism).
     */
    public abstract List<String> getDashboardModules();

    /**
     * Subclasses provide a human-readable role badge.
     */
    public abstract String getRoleLabel();
}
