package com.campus;

import com.campus.model.Faculty;
import com.campus.model.Student;
import com.campus.model.User;
import com.campus.server.CampusHttpServer;
import com.campus.service.CampusService;

import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.List;

/**
 * Main entry point for the Campus Management Java OOP application.
 * Run without args to start the HTTP server on port 8080, or pass --verify to run OOP domain checks.
 */
public class Main {
    public static void main(String[] args) throws Exception {
        CampusService service = new CampusService();

        if (args.length > 0 && "--verify".equals(args[0])) {
            runOopVerification(service);
            return;
        }

        int port = 8080;
        CampusHttpServer server = new CampusHttpServer(service, Paths.get("web").toAbsolutePath(), port);
        server.start();
    }

    private static void runOopVerification(CampusService service) {
        System.out.println("=== Campus Management Java OOP Verification ===");
        System.out.println("Seeded Students: " + service.getStudents().size());
        System.out.println("Seeded Faculty:  " + service.getFaculty().size());
        System.out.println("Seeded Admins:   " + service.getAdmins().size());

        // Polymorphism check: iterate over abstract User collection and call overridden generateSummaryReport()
        for (User u : service.getAllUsersPolymorphic()) {
            System.out.println("[" + u.getRole().toUpperCase() + "] " + u.generateSummaryReport());
        }

        // Faculty marks attendance on Student
        Faculty fac = service.getFaculty().get(0);
        Student stu = service.getStudents().get(0);
        double before = stu.getAttendanceRecord().getOverallPercentage();
        fac.markStudentAttendance(stu, "Java OOP", true, LocalDate.now().toString());
        double after = stu.getAttendanceRecord().getOverallPercentage();
        System.out.printf("Attendance updated by %s for %s: %.2f%% -> %.2f%%%n",
                fac.getName(), stu.getName(), before, after);

        // Chatbot polymorphic check
        System.out.println("Chatbot (Student): " + service.askChatbot(stu, "What is my attendance and fee?"));
        System.out.println("Chatbot (Faculty): " + service.askChatbot(fac, "attendance status"));

        // Quiz grading check
        var attempt = service.getQuizzes().get(0).gradeAndRecord(stu, List.of(0, 1, 1, 0), LocalDate.now().toString());
        System.out.printf("Quiz '%s' graded: %d/%d%n",
                service.getQuizzes().get(0).getTitle(), attempt.getScore(), attempt.getTotal());
    }
}
