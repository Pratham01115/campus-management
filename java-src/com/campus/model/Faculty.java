package com.campus.model;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Faculty entity extending User with academic teaching details and attendance authority.
 */
public class Faculty extends User {
    private String employeeId;
    private String designation;
    private String qualification;
    private String officeRoom;
    private String officeHours;
    private final List<String> subjects;

    public Faculty(
            String id,
            String name,
            String email,
            String password,
            String department,
            String phone,
            String employeeId,
            String designation,
            String qualification,
            String officeRoom,
            String officeHours,
            List<String> subjects) {
        super(id, name, email, password, department, phone);
        this.employeeId = employeeId;
        this.designation = designation;
        this.qualification = qualification;
        this.officeRoom = officeRoom;
        this.officeHours = officeHours;
        this.subjects = new ArrayList<>(subjects);
    }

    /**
     * Domain method allowing faculty to mark attendance on a Student's AttendanceRecord.
     */
    public void markStudentAttendance(Student student, String subject, boolean present, String dateIso) {
        if (student == null) {
            throw new IllegalArgumentException("Student cannot be null.");
        }
        student.getAttendanceRecord().markSession(subject, present, dateIso);
    }

    @Override
    public String getRole() {
        return "faculty";
    }

    @Override
    public String getRoleLabel() {
        return designation + " (" + getDepartment() + ")";
    }

    @Override
    public List<String> getDashboardModules() {
        return List.of(
                "overview", "details", "attendance-taking", "students",
                "quizzes", "events", "notices", "timetable", "chatbot"
        );
    }

    @Override
    public String generateSummaryReport() {
        return String.format(
                "Faculty[%s | %s | %s | Dept=%s | Subjects=%s]",
                employeeId, getName(), designation, getDepartment(), String.join(", ", subjects)
        );
    }

    public String getEmployeeId() {
        return employeeId;
    }

    public void setEmployeeId(String employeeId) {
        this.employeeId = employeeId;
    }

    public String getDesignation() {
        return designation;
    }

    public void setDesignation(String designation) {
        this.designation = designation;
    }

    public String getQualification() {
        return qualification;
    }

    public void setQualification(String qualification) {
        this.qualification = qualification;
    }

    public String getOfficeRoom() {
        return officeRoom;
    }

    public void setOfficeRoom(String officeRoom) {
        this.officeRoom = officeRoom;
    }

    public String getOfficeHours() {
        return officeHours;
    }

    public void setOfficeHours(String officeHours) {
        this.officeHours = officeHours;
    }

    public List<String> getSubjects() {
        return Collections.unmodifiableList(subjects);
    }

    public void addSubject(String subject) {
        if (subject != null && !subject.isBlank() && !subjects.contains(subject)) {
            subjects.add(subject.trim());
        }
    }
}
