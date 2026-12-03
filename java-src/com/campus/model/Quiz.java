package com.campus.model;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Represents an interactive MCQ quiz and evaluates student submissions.
 */
public class Quiz {
    public static class Question {
        private final String prompt;
        private final List<String> options;
        private final int correctIndex;

        public Question(String prompt, List<String> options, int correctIndex) {
            this.prompt = prompt;
            this.options = List.copyOf(options);
            this.correctIndex = correctIndex;
        }

        public String getPrompt() { return prompt; }
        public List<String> getOptions() { return options; }
        public int getCorrectIndex() { return correctIndex; }
    }

    public static class Attempt {
        private final String studentId;
        private final String studentName;
        private final int score;
        private final int total;
        private final String submittedAt;

        public Attempt(String studentId, String studentName, int score, int total, String submittedAt) {
            this.studentId = studentId;
            this.studentName = studentName;
            this.score = score;
            this.total = total;
            this.submittedAt = submittedAt;
        }

        public String getStudentId() { return studentId; }
        public String getStudentName() { return studentName; }
        public int getScore() { return score; }
        public int getTotal() { return total; }
        public String getSubmittedAt() { return submittedAt; }
    }

    private final String id;
    private final String title;
    private final String subject;
    private final String createdBy;
    private final int durationMinutes;
    private final List<Question> questions;
    private final List<Attempt> attempts = new ArrayList<>();

    public Quiz(String id, String title, String subject, String createdBy, int durationMinutes, List<Question> questions) {
        this.id = id;
        this.title = title;
        this.subject = subject;
        this.createdBy = createdBy;
        this.durationMinutes = durationMinutes;
        this.questions = new ArrayList<>(questions);
    }

    public Attempt gradeAndRecord(Student student, List<Integer> selectedAnswers, String timestamp) {
        int score = 0;
        for (int i = 0; i < questions.size(); i++) {
            int chosen = i < selectedAnswers.size() ? selectedAnswers.get(i) : -1;
            if (chosen == questions.get(i).getCorrectIndex()) {
                score++;
            }
        }
        Attempt attempt = new Attempt(student.getId(), student.getName(), score, questions.size(), timestamp);
        attempts.add(0, attempt);
        return attempt;
    }

    public String getId() { return id; }
    public String getTitle() { return title; }
    public String getSubject() { return subject; }
    public String getCreatedBy() { return createdBy; }
    public int getDurationMinutes() { return durationMinutes; }
    public List<Question> getQuestions() { return Collections.unmodifiableList(questions); }
    public List<Attempt> getAttempts() { return Collections.unmodifiableList(attempts); }
}
