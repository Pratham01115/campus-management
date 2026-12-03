package com.campus.service;

import com.campus.model.Admin;
import com.campus.model.BusRoute;
import com.campus.model.CampusEvent;
import com.campus.model.Faculty;
import com.campus.model.Notice;
import com.campus.model.Student;
import com.campus.model.User;

import java.util.List;
import java.util.Locale;

/**
 * Context-aware Campus AI Chatbot Engine.
 * Demonstrates Polymorphism by adapting answers based on the runtime User subtype.
 */
public class ChatbotEngine {
    private final CampusService campusService;

    public ChatbotEngine(CampusService campusService) {
        this.campusService = campusService;
    }

    public String reply(User user, String prompt) {
        String q = prompt == null ? "" : prompt.trim().toLowerCase(Locale.ROOT);
        if (q.isEmpty()) {
            return "Ask me anything about attendance, fees, quizzes, technical competency, bus routes, events, notices, or Java OOP!";
        }

        if (q.contains("oops") || q.contains("oop") || q.contains("java") || q.contains("polymorphism") || q.contains("inheritance")) {
            return "This portal is modeled in Java OOP: abstract `User` encapsulates identity & authentication (`Authenticatable`), "
                    + "while `Student`, `Faculty`, and `Admin` inherit from `User` and override `getRole()`, `getDashboardModules()`, "
                    + "and `generateSummaryReport()` (`Reportable`) for runtime polymorphism.";
        }

        if (q.contains("attendance")) {
            if (user instanceof Student s) {
                double pct = s.getAttendanceRecord().getOverallPercentage();
                String status = pct >= 75.0 ? "Safe (above 75% requirement)" : "Warning (below 75% requirement)";
                return String.format("Hi %s, your overall attendance is %.1f%% — %s.", s.getName(), pct, status);
            }
            if (user instanceof Faculty f) {
                long lowCount = campusService.getStudents().stream()
                        .filter(st -> st.getAttendanceRecord().getOverallPercentage() < 75.0)
                        .count();
                return String.format("Prof. %s, there are currently %d students across campus with attendance below 75%%. Open 'Attendance Taking' to mark today's session.", f.getName(), lowCount);
            }
            double avg = campusService.getAverageCampusAttendance();
            return String.format("Campus-wide average attendance across %d students is %.1f%%.", campusService.getStudents().size(), avg);
        }

        if (q.contains("fee") || q.contains("dues") || q.contains("payment")) {
            if (user instanceof Student s) {
                return String.format("Your total fee is INR %.0f, paid INR %.0f, and pending balance is INR %.0f (%s). You can pay directly in the Fee section.",
                        s.getFeeAccount().getTotalFee(),
                        s.getFeeAccount().getPaidAmount(),
                        s.getFeeAccount().getPendingAmount(),
                        s.getFeeAccount().getStatus());
            }
            double totalPending = campusService.getStudents().stream()
                    .mapToDouble(st -> st.getFeeAccount().getPendingAmount())
                    .sum();
            return String.format("Total pending fee dues across all students: INR %.0f.", totalPending);
        }

        if (q.contains("bus") || q.contains("transport") || q.contains("route")) {
            List<BusRoute> routes = campusService.getBusRoutes();
            if (user instanceof Student s && s.getBusRouteId() != null && !s.getBusRouteId().isBlank()) {
                for (BusRoute r : routes) {
                    if (r.getId().equalsIgnoreCase(s.getBusRouteId())) {
                        return String.format("You are assigned to %s (%s), departing at %s. Stops: %s. Driver: %s (%s).",
                                r.getRouteNumber(), r.getRouteName(), r.getDepartureTime(),
                                String.join(" -> ", r.getStops()), r.getDriverName(), r.getDriverPhone());
                    }
                }
            }
            return String.format("Campus operates %d active bus routes (R1 North Gate, R2 City Center, R3 Tech Park, R4 Railway Station). Check the Bus System tab for live stop timings.", routes.size());
        }

        if (q.contains("skill") || q.contains("competency") || q.contains("tech")) {
            if (user instanceof Student s) {
                return String.format("Your Technical Competency Index is %d/100 (%s tier) with %d coding problems solved and %d certifications.",
                        s.getTechnicalCompetency().getOverallScore(),
                        s.getTechnicalCompetency().getTier(),
                        s.getTechnicalCompetency().getCodingProblemsSolved(),
                        s.getTechnicalCompetency().getCertifications().size());
            }
            return "Students track skills (Java OOP, DSA, Web Dev, SQL, Cloud), certifications, and coding problem counts in the Technical Competency module.";
        }

        if (q.contains("quiz") || q.contains("test") || q.contains("exam")) {
            return String.format("There are %d active quizzes available (including Java OOP Mastery, Data Structures, and DBMS). Open the Quiz module to start or review scores!", campusService.getQuizzes().size());
        }

        if (q.contains("event") || q.contains("fest") || q.contains("hackathon")) {
            List<CampusEvent> events = campusService.getEvents();
            if (!events.isEmpty()) {
                CampusEvent next = events.get(0);
                return String.format("Next featured event: '%s' on %s (%s) at %s. Total %d upcoming events in the Events tab!",
                        next.getTitle(), next.getDate(), next.getTime(), next.getVenue(), events.size());
            }
        }

        if (q.contains("notice") || q.contains("announcement")) {
            List<Notice> notices = campusService.getNotices();
            if (!notices.isEmpty()) {
                Notice latest = notices.get(0);
                return String.format("Latest notice [%s]: '%s' (%s) — %s",
                        latest.getPriority(), latest.getTitle(), latest.getDate(), latest.getBody());
            }
        }

        if (user instanceof Admin) {
            return String.format("Admin summary: %d students, %d faculty members, %d bus routes, %d events, and %d notices active.",
                    campusService.getStudents().size(),
                    campusService.getFaculty().size(),
                    campusService.getBusRoutes().size(),
                    campusService.getEvents().size(),
                    campusService.getNotices().size());
        }

        return "I am CampusGenie AI! Try asking about your attendance, fee balance, quiz schedule, technical competency, bus routes, upcoming events, notices, or Java OOP architecture.";
    }
}
