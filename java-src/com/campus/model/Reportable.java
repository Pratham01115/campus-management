package com.campus.model;

/**
 * Polymorphic reporting contract implemented by Students, Faculty, and Admins.
 */
public interface Reportable {
    String generateSummaryReport();
}
