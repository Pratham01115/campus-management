package com.campus.model;

/**
 * Interface defining authentication behavior for all campus system accounts.
 */
public interface Authenticatable {
    boolean authenticate(String email, String password);
    String getRole();
    String getId();
}
