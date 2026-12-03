package com.campus.model;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Encapsulates subject-wise attendance counters and recent session history for a Student.
 */
public class AttendanceRecord {
    public static class SubjectStats {
        private final String subject;
        private int attended;
        private int total;

        public SubjectStats(String subject, int attended, int total) {
            this.subject = subject;
            this.attended = Math.max(0, attended);
            this.total = Math.max(this.attended, total);
        }

        public String getSubject() {
            return subject;
        }

        public int getAttended() {
            return attended;
        }

        public int getTotal() {
            return total;
        }

        public void record(boolean present) {
            total += 1;
            if (present) {
                attended += 1;
            }
        }

        public double getPercentage() {
            return total == 0 ? 100.0 : (attended * 100.0) / total;
        }
    }

    public static class SessionLog {
        private final String date;
        private final String subject;
        private final String status;

        public SessionLog(String date, String subject, String status) {
            this.date = date;
            this.subject = subject;
            this.status = status;
        }

        public String getDate() {
            return date;
        }

        public String getSubject() {
            return subject;
        }

        public String getStatus() {
            return status;
        }
    }

    private final Map<String, SubjectStats> subjects = new LinkedHashMap<>();
    private final List<SessionLog> history = new ArrayList<>();

    public AttendanceRecord(Map<String, SubjectStats> initialSubjects) {
        if (initialSubjects != null) {
            subjects.putAll(initialSubjects);
        }
    }

    public void markSession(String subject, boolean present, String dateIso) {
        SubjectStats stats = subjects.computeIfAbsent(subject, s -> new SubjectStats(s, 0, 0));
        stats.record(present);
        history.add(0, new SessionLog(dateIso, subject, present ? "Present" : "Absent"));
        if (history.size() > 30) {
            history.remove(history.size() - 1);
        }
    }

    public Map<String, SubjectStats> getSubjects() {
        return Collections.unmodifiableMap(subjects);
    }

    public List<SessionLog> getHistory() {
        return Collections.unmodifiableList(history);
    }

    public double getOverallPercentage() {
        int attended = 0;
        int total = 0;
        for (SubjectStats s : subjects.values()) {
            attended += s.getAttended();
            total += s.getTotal();
        }
        return total == 0 ? 100.0 : (attended * 100.0) / total;
    }
}
