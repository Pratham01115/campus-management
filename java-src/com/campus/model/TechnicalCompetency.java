package com.campus.model;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Tracks a student's technical skills, certifications, coding problems solved, and projects.
 */
public class TechnicalCompetency {
    private final Map<String, Integer> skillRatings = new LinkedHashMap<>();
    private final List<String> certifications = new ArrayList<>();
    private final List<String> projects = new ArrayList<>();
    private int codingProblemsSolved;
    private String facultyEndorsement;

    public TechnicalCompetency(
            Map<String, Integer> initialSkills,
            List<String> initialCertifications,
            List<String> initialProjects,
            int codingProblemsSolved,
            String facultyEndorsement) {
        if (initialSkills != null) {
            skillRatings.putAll(initialSkills);
        }
        if (initialCertifications != null) {
            certifications.addAll(initialCertifications);
        }
        if (initialProjects != null) {
            projects.addAll(initialProjects);
        }
        this.codingProblemsSolved = Math.max(0, codingProblemsSolved);
        this.facultyEndorsement = facultyEndorsement;
    }

    public void updateSkill(String skill, int score) {
        int clamped = Math.max(0, Math.min(100, score));
        skillRatings.put(skill.trim(), clamped);
    }

    public void addCertification(String cert) {
        if (cert != null && !cert.isBlank() && !certifications.contains(cert.trim())) {
            certifications.add(cert.trim());
        }
    }

    public void addProject(String project) {
        if (project != null && !project.isBlank() && !projects.contains(project.trim())) {
            projects.add(project.trim());
        }
    }

    public int getOverallScore() {
        if (skillRatings.isEmpty()) {
            return 0;
        }
        int sum = 0;
        for (int v : skillRatings.values()) {
            sum += v;
        }
        int avg = sum / skillRatings.size();
        int bonus = Math.min(10, certifications.size() * 2 + projects.size());
        return Math.min(100, avg + bonus);
    }

    public String getTier() {
        int score = getOverallScore();
        if (score >= 85) return "Architect";
        if (score >= 70) return "Proficient";
        if (score >= 50) return "Developing";
        return "Foundation";
    }

    public Map<String, Integer> getSkillRatings() { return Collections.unmodifiableMap(skillRatings); }
    public List<String> getCertifications() { return Collections.unmodifiableList(certifications); }
    public List<String> getProjects() { return Collections.unmodifiableList(projects); }
    public int getCodingProblemsSolved() { return codingProblemsSolved; }
    public void setCodingProblemsSolved(int count) { this.codingProblemsSolved = Math.max(0, count); }
    public String getFacultyEndorsement() { return facultyEndorsement; }
    public void setFacultyEndorsement(String endorsement) { this.facultyEndorsement = endorsement; }
}
