package com.campus.model;

import java.util.List;

/**
 * Student entity inheriting common identity/auth behavior from User.
 * Composes AttendanceRecord, FeeAccount, and TechnicalCompetency.
 */
public class Student extends User {
    private String rollNo;
    private int semester;
    private double cgpa;
    private String mentorName;
    private String bloodGroup;
    private String address;
    private String busRouteId;
    private final AttendanceRecord attendanceRecord;
    private final FeeAccount feeAccount;
    private final TechnicalCompetency technicalCompetency;

    public Student(
            String id,
            String name,
            String email,
            String password,
            String department,
            String phone,
            String rollNo,
            int semester,
            double cgpa,
            String mentorName,
            String bloodGroup,
            String address,
            String busRouteId,
            AttendanceRecord attendanceRecord,
            FeeAccount feeAccount,
            TechnicalCompetency technicalCompetency) {
        super(id, name, email, password, department, phone);
        this.rollNo = rollNo;
        this.semester = semester;
        this.cgpa = cgpa;
        this.mentorName = mentorName;
        this.bloodGroup = bloodGroup;
        this.address = address;
        this.busRouteId = busRouteId;
        this.attendanceRecord = attendanceRecord;
        this.feeAccount = feeAccount;
        this.technicalCompetency = technicalCompetency;
    }

    @Override
    public String getRole() {
        return "student";
    }

    @Override
    public String getRoleLabel() {
        return "Student (Sem " + semester + ")";
    }

    @Override
    public List<String> getDashboardModules() {
        return List.of(
                "overview", "details", "attendance", "quiz",
                "competency", "fees", "bus", "events", "notices", "chatbot"
        );
    }

    @Override
    public String generateSummaryReport() {
        return String.format(
                "Student[%s | %s | Dept=%s | Sem=%d | Attendance=%.1f%% | FeeDue=%.2f | TechScore=%d]",
                rollNo, getName(), getDepartment(), semester,
                attendanceRecord.getOverallPercentage(),
                feeAccount.getPendingAmount(),
                technicalCompetency.getOverallScore()
        );
    }

    public String getRollNo() {
        return rollNo;
    }

    public void setRollNo(String rollNo) {
        this.rollNo = rollNo;
    }

    public int getSemester() {
        return semester;
    }

    public void setSemester(int semester) {
        if (semester >= 1 && semester <= 8) {
            this.semester = semester;
        }
    }

    public double getCgpa() {
        return cgpa;
    }

    public void setCgpa(double cgpa) {
        if (cgpa >= 0.0 && cgpa <= 10.0) {
            this.cgpa = cgpa;
        }
    }

    public String getMentorName() {
        return mentorName;
    }

    public void setMentorName(String mentorName) {
        this.mentorName = mentorName;
    }

    public String getBloodGroup() {
        return bloodGroup;
    }

    public void setBloodGroup(String bloodGroup) {
        this.bloodGroup = bloodGroup;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getBusRouteId() {
        return busRouteId;
    }

    public void setBusRouteId(String busRouteId) {
        this.busRouteId = busRouteId;
    }

    public AttendanceRecord getAttendanceRecord() {
        return attendanceRecord;
    }

    public FeeAccount getFeeAccount() {
        return feeAccount;
    }

    public TechnicalCompetency getTechnicalCompetency() {
        return technicalCompetency;
    }
}
