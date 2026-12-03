package com.campus.service;

import com.campus.model.*;

import java.time.LocalDate;
import java.util.*;

/**
 * Core campus management service holding polymorphic User registry and campus modules.
 * Pre-seeded with 12 Students, 5 Faculty, and 2 Admins.
 */
public class CampusService {
    private final Map<String, User> usersById = new LinkedHashMap<>();
    private final List<Quiz> quizzes = new ArrayList<>();
    private final List<BusRoute> busRoutes = new ArrayList<>();
    private final List<CampusEvent> events = new ArrayList<>();
    private final List<Notice> notices = new ArrayList<>();
    private final ChatbotEngine chatbotEngine;

    public CampusService() {
        seedData();
        this.chatbotEngine = new ChatbotEngine(this);
    }

    private void seedData() {
        seedBuses();
        seedStudents();
        seedFaculty();
        seedAdmins();
        seedQuizzes();
        seedEvents();
        seedNotices();
    }

    private void seedBuses() {
        busRoutes.add(new BusRoute("BUS-R1", "R1", "North Gate Express", "Ramesh Kulkarni", "+91 98450 11001", "07:30 AM", 50, 38, "On Time",
                List.of("North Gate", "Metro Hub", "Library Circle", "Main Academic Block")));
        busRoutes.add(new BusRoute("BUS-R2", "R2", "City Center Shuttle", "Suresh Yadav", "+91 98450 11002", "07:15 AM", 45, 41, "On Time",
                List.of("City Center", "Central Plaza", "Science Park", "Main Academic Block")));
        busRoutes.add(new BusRoute("BUS-R3", "R3", "Tech Park Corridor", "Mahesh Nair", "+91 98450 11003", "07:40 AM", 50, 34, "On Time",
                List.of("IT Tech Park", "Ring Road", "Hostel Junction", "Main Academic Block")));
        busRoutes.add(new BusRoute("BUS-R4", "R4", "Railway Station Link", "Vikram Singh", "+91 98450 11004", "07:20 AM", 40, 29, "Delayed 5m",
                List.of("Railway Station", "Old Town", "Sports Complex", "Main Academic Block")));
    }

    private void seedStudents() {
        Object[][] rows = {
                {"STU-01", "Aarav Sharma", "aarav@campus.edu", "pass123", "CSE", "9876500101", "24CS001", 4, 8.9, "Dr. Kavita Rao", "O+", "Sector 14, Tech Enclave", "BUS-R1", 26, 30, 62000.0, 88, 165},
                {"STU-02", "Diya Patel", "diya@campus.edu", "pass123", "CSE", "9876500102", "24CS002", 4, 9.2, "Dr. Kavita Rao", "A+", "Green Park Avenue", "BUS-R2", 28, 30, 84000.0, 92, 210},
                {"STU-03", "Rohan Verma", "rohan@campus.edu", "pass123", "AIML", "9876500103", "24AI003", 4, 8.1, "Prof. Arjun Mehta", "B+", "Lakeview Residency", "BUS-R3", 21, 30, 50000.0, 79, 130},
                {"STU-04", "Sneha Iyer", "sneha@campus.edu", "pass123", "ECE", "9876500104", "24EC004", 6, 8.7, "Dr. Meera Nair", "AB+", "Indiranagar Block C", "BUS-R1", 25, 30, 84000.0, 84, 145},
                {"STU-05", "Karthik Reddy", "karthik@campus.edu", "pass123", "CSE", "9876500105", "24CS005", 4, 7.6, "Dr. Kavita Rao", "O-", "Silver Oak Layout", "BUS-R4", 19, 30, 42000.0, 74, 98},
                {"STU-06", "Ananya Gupta", "ananya@campus.edu", "pass123", "IT", "9876500106", "24IT006", 2, 8.8, "Prof. Vikram Joshi", "A-", "Palm Grove Street", "BUS-R2", 27, 30, 84000.0, 86, 175},
                {"STU-07", "Siddharth Nair", "siddharth@campus.edu", "pass123", "MECH", "9876500107", "24ME007", 6, 7.9, "Dr. Rajeshwar Rao", "B-", "Riverside Colony", "BUS-R3", 24, 30, 60000.0, 71, 82},
                {"STU-08", "Meenakshi Das", "meenakshi@campus.edu", "pass123", "AIML", "9876500108", "24AI008", 4, 9.4, "Prof. Arjun Mehta", "O+", "Rosewood Heights", "BUS-R1", 29, 30, 84000.0, 95, 240},
                {"STU-09", "Pranav Kulkarni", "pranav@campus.edu", "pass123", "CSE", "9876500109", "24CS009", 6, 8.3, "Dr. Kavita Rao", "A+", "Maple Gardens", "BUS-R4", 23, 30, 72000.0, 82, 154},
                {"STU-10", "Ishita Bose", "ishita@campus.edu", "pass123", "ECE", "9876500110", "24EC010", 2, 8.5, "Dr. Meera Nair", "AB-", "Central Vista", "BUS-R2", 26, 30, 84000.0, 80, 120},
                {"STU-11", "Vikramaditya Joshi", "vikram@campus.edu", "pass123", "IT", "9876500111", "24IT011", 4, 7.4, "Prof. Vikram Joshi", "B+", "Sunrise Apartments", "BUS-R3", 20, 30, 35000.0, 69, 76},
                {"STU-12", "Niharika Menon", "niharika@campus.edu", "pass123", "CSE", "9876500112", "24CS012", 2, 9.0, "Dr. Kavita Rao", "O+", "Cedar Square", "BUS-R1", 27, 30, 84000.0, 90, 192}
        };

        for (Object[] r : rows) {
            int attended = (int) r[13];
            int total = (int) r[14];
            Map<String, AttendanceRecord.SubjectStats> subj = new LinkedHashMap<>();
            subj.put("Java OOP", new AttendanceRecord.SubjectStats("Java OOP", attended, total));
            subj.put("Data Structures", new AttendanceRecord.SubjectStats("Data Structures", Math.max(15, attended - 1), total));
            subj.put("DBMS", new AttendanceRecord.SubjectStats("DBMS", Math.min(total, attended + 1), total));
            subj.put("Operating Systems", new AttendanceRecord.SubjectStats("Operating Systems", attended, total));

            AttendanceRecord attendance = new AttendanceRecord(subj);
            FeeAccount fees = new FeeAccount(65000.0, 8500.0, 4500.0, 6000.0, (double) r[15]);
            int techScore = (int) r[16];
            Map<String, Integer> skills = new LinkedHashMap<>();
            skills.put("Java OOP", techScore);
            skills.put("DSA", Math.max(55, techScore - 5));
            skills.put("Web & REST APIs", Math.max(60, techScore - 3));
            skills.put("SQL & Databases", Math.max(58, techScore - 6));
            skills.put("Git & Cloud", Math.max(52, techScore - 8));

            TechnicalCompetency comp = new TechnicalCompetency(
                    skills,
                    List.of("Oracle Java Foundations", "NPTEL DSA Silver"),
                    List.of("Campus Utility Microservice", "Smart Attendance Tracker"),
                    (int) r[17],
                    "Endorsed for strong OOP design"
            );

            Student student = new Student(
                    (String) r[0], (String) r[1], (String) r[2], (String) r[3],
                    (String) r[4], (String) r[5], (String) r[6], (int) r[7],
                    (double) r[8], (String) r[9], (String) r[10], (String) r[11],
                    (String) r[12], attendance, fees, comp
            );
            usersById.put(student.getId(), student);
        }
    }

    private void seedFaculty() {
        Faculty f1 = new Faculty("FAC-01", "Dr. Kavita Rao", "kavita@campus.edu", "pass123", "CSE", "9876511001",
                "FAC101", "Professor & HOD", "Ph.D. Computer Science", "Block A - 304", "Mon-Fri 2:00 PM - 4:00 PM",
                List.of("Java OOP", "Software Architecture"));
        Faculty f2 = new Faculty("FAC-02", "Prof. Arjun Mehta", "arjun@campus.edu", "pass123", "AIML", "9876511002",
                "FAC102", "Associate Professor", "M.Tech AI, Ph.D. Scholar", "Block B - 210", "Tue-Thu 11:00 AM - 1:00 PM",
                List.of("Machine Learning", "Data Structures"));
        Faculty f3 = new Faculty("FAC-03", "Dr. Meera Nair", "meera@campus.edu", "pass123", "ECE", "9876511003",
                "FAC103", "Professor", "Ph.D. VLSI & Embedded", "Block C - 108", "Mon-Wed 3:00 PM - 5:00 PM",
                List.of("Embedded Systems", "Operating Systems"));
        Faculty f4 = new Faculty("FAC-04", "Prof. Vikram Joshi", "vikram.fac@campus.edu", "pass123", "IT", "9876511004",
                "FAC104", "Assistant Professor", "M.Tech Information Systems", "Block A - 215", "Thu-Fri 10:00 AM - 12:00 PM",
                List.of("DBMS", "Web Engineering"));
        Faculty f5 = new Faculty("FAC-05", "Dr. Rajeshwar Rao", "rajeshwar@campus.edu", "pass123", "MECH", "9876511005",
                "FAC105", "Associate Professor", "Ph.D. Robotics & CAD", "Block D - 102", "Mon-Fri 1:00 PM - 2:30 PM",
                List.of("Thermodynamics", "Robotics Systems"));

        for (Faculty f : List.of(f1, f2, f3, f4, f5)) {
            usersById.put(f.getId(), f);
        }
    }

    private void seedAdmins() {
        Admin a1 = new Admin("ADM-01", "Dr. Sanjay Deshmukh", "admin@campus.edu", "admin123", "Administration", "9876599001",
                "ADM001", "Dean of Campus Operations", "Super Admin", "Administrative Block - Floor 2");
        Admin a2 = new Admin("ADM-02", "Priya Subramanian", "registrar@campus.edu", "admin123", "Registrar Office", "9876599002",
                "ADM002", "Campus Registrar", "Operations Admin", "Administrative Block - Floor 1");
        usersById.put(a1.getId(), a1);
        usersById.put(a2.getId(), a2);
    }

    private void seedQuizzes() {
        quizzes.add(new Quiz("QUIZ-1", "Java OOP Mastery", "Java OOP", "Dr. Kavita Rao", 10, List.of(
                new Quiz.Question("Which OOP concept allows a Student and Faculty reference to be stored in a User collection and invoke overridden methods?", List.of("Polymorphism", "Compilation", "Serialization", "Overloading only"), 0),
                new Quiz.Question("What keyword prevents a Java class from being subclassed?", List.of("abstract", "final", "private", "static"), 1),
                new Quiz.Question("Encapsulation in Java is best achieved by:", List.of("Public fields everywhere", "Private fields with validated getters/setters", "Multiple inheritance", "Global variables"), 1),
                new Quiz.Question("Which construct defines a pure contract that unrelated classes like User and Service can implement?", List.of("interface", "package", "enum", "import"), 0)
        )));
        quizzes.add(new Quiz("QUIZ-2", "Data Structures & Algorithms", "Data Structures", "Prof. Arjun Mehta", 12, List.of(
                new Quiz.Question("What is the average lookup complexity of a HashMap in Java?", List.of("O(1)", "O(n log n)", "O(n^2)", "O(log n)"), 0),
                new Quiz.Question("Which traversal of a Binary Search Tree yields sorted order?", List.of("Preorder", "Inorder", "Postorder", "Level-order"), 1),
                new Quiz.Question("Which data structure is used for Breadth-First Search (BFS)?", List.of("Stack", "Queue", "Priority Heap", "Trie"), 1)
        )));
        quizzes.add(new Quiz("QUIZ-3", "Database & SQL Essentials", "DBMS", "Prof. Vikram Joshi", 10, List.of(
                new Quiz.Question("Which normal form eliminates transitive dependencies?", List.of("1NF", "2NF", "3NF", "UNF"), 2),
                new Quiz.Question("Which SQL constraint uniquely identifies each record in a table?", List.of("FOREIGN KEY", "PRIMARY KEY", "CHECK", "DEFAULT"), 1)
        )));
    }

    private void seedEvents() {
        events.add(new CampusEvent("EVT-1", "Java OOP & Cloud Hackathon 2026", "Technical", "2026-12-12", "09:30 AM", "Innovation Auditorium", "CSE Department", "24-hour team hackathon building real-world campus & civic Java microservices."));
        events.add(new CampusEvent("EVT-2", "AI & Generative Systems Symposium", "Workshop", "2026-12-16", "02:00 PM", "Seminar Hall B", "AIML Club", "Hands-on workshop on LLM tool integration, RAG, and applied ML pipelines."));
        events.add(new CampusEvent("EVT-3", "Winter Cultural & Music Fest", "Cultural", "2026-12-20", "05:30 PM", "Open Air Amphitheatre", "Student Council", "Live bands, classical showcase, and campus food stalls."));
        events.add(new CampusEvent("EVT-4", "Campus Placement Readiness Drive", "Placement", "2026-12-23", "10:00 AM", "Placement Cell Hall", "Training & Placement", "Mock technical interviews, resume review, and coding challenge."));
    }

    private void seedNotices() {
        notices.add(new Notice("NOT-1", "Minimum 75% Attendance Reminder for End-Sem Exams", "Academic", "Urgent", "Students", "Dr. Sanjay Deshmukh", "2026-12-01", "Students below 75% attendance must meet their faculty mentor before December 15."));
        notices.add(new Notice("NOT-2", "Semester Fee Payment Portal Open (Zero Late Fee till Dec 18)", "Finance", "Important", "Students", "Registrar Office", "2026-11-30", "Use the Fee section on your student dashboard to settle pending tuition or bus dues."));
        notices.add(new Notice("NOT-3", "Bus Route R4 Minor Timing Adjustment", "Transport", "Info", "All", "Transport Cell", "2026-11-29", "Route R4 morning pickup at Railway Station is shifted by 5 minutes due to road work."));
        notices.add(new Notice("NOT-4", "Faculty Grade & Competency Endorsement Window", "Academic", "Important", "Faculty", "Dean of Academics", "2026-12-02", "Faculty are requested to update student technical competency endorsements by Friday."));
    }

    public synchronized User authenticate(String email, String password, String role) {
        for (User u : usersById.values()) {
            if (u.authenticate(email, password)) {
                if (role == null || role.isBlank() || u.getRole().equalsIgnoreCase(role.trim())) {
                    return u;
                }
            }
        }
        return null;
    }

    public synchronized User findById(String id) {
        return usersById.get(id);
    }

    public synchronized Student registerStudent(String name, String email, String password, String department, String phone, String rollNo, int semester, String busRouteId) {
        for (User u : usersById.values()) {
            if (u.getEmail().equalsIgnoreCase(email.trim())) {
                throw new IllegalArgumentException("An account with this email already exists.");
            }
        }
        String id = "STU-" + (100 + usersById.size());
        Map<String, AttendanceRecord.SubjectStats> subj = new LinkedHashMap<>();
        subj.put("Java OOP", new AttendanceRecord.SubjectStats("Java OOP", 10, 10));
        subj.put("Data Structures", new AttendanceRecord.SubjectStats("Data Structures", 10, 10));
        subj.put("DBMS", new AttendanceRecord.SubjectStats("DBMS", 10, 10));
        FeeAccount fees = new FeeAccount(65000.0, 8500.0, 4500.0, busRouteId != null && !busRouteId.isBlank() ? 6000.0 : 0.0, 0.0);
        TechnicalCompetency comp = new TechnicalCompetency(
                Map.of("Java OOP", 70, "DSA", 65, "Web & REST APIs", 68),
                List.of(),
                List.of(),
                25,
                "Newly Enrolled"
        );
        Student s = new Student(id, name, email, password, department, phone, rollNo, semester, 8.0, "Dr. Kavita Rao", "O+", "Campus Hostel / City", busRouteId, new AttendanceRecord(subj), fees, comp);
        usersById.put(s.getId(), s);
        return s;
    }

    public synchronized Faculty registerFaculty(String name, String email, String password, String department, String phone, String employeeId, String designation, List<String> subjects) {
        for (User u : usersById.values()) {
            if (u.getEmail().equalsIgnoreCase(email.trim())) {
                throw new IllegalArgumentException("An account with this email already exists.");
            }
        }
        String id = "FAC-" + (100 + usersById.size());
        Faculty f = new Faculty(id, name, email, password, department, phone, employeeId, designation, "M.Tech / Ph.D.", "Block A - New", "Mon-Fri 2:00 PM - 4:00 PM", subjects);
        usersById.put(f.getId(), f);
        return f;
    }

    public synchronized Admin registerAdmin(String name, String email, String password, String department, String phone, String adminId, String title) {
        for (User u : usersById.values()) {
            if (u.getEmail().equalsIgnoreCase(email.trim())) {
                throw new IllegalArgumentException("An account with this email already exists.");
            }
        }
        String id = "ADM-" + (100 + usersById.size());
        Admin a = new Admin(id, name, email, password, department, phone, adminId, title, "Campus Admin", "Administrative Block");
        usersById.put(a.getId(), a);
        return a;
    }

    public synchronized boolean deleteUser(String id) {
        return usersById.remove(id) != null;
    }

    public synchronized List<Student> getStudents() {
        List<Student> list = new ArrayList<>();
        for (User u : usersById.values()) {
            if (u instanceof Student s) list.add(s);
        }
        return list;
    }

    public synchronized List<Faculty> getFaculty() {
        List<Faculty> list = new ArrayList<>();
        for (User u : usersById.values()) {
            if (u instanceof Faculty f) list.add(f);
        }
        return list;
    }

    public synchronized List<Admin> getAdmins() {
        List<Admin> list = new ArrayList<>();
        for (User u : usersById.values()) {
            if (u instanceof Admin a) list.add(a);
        }
        return list;
    }

    public synchronized Collection<User> getAllUsersPolymorphic() {
        return Collections.unmodifiableCollection(usersById.values());
    }

    public synchronized double getAverageCampusAttendance() {
        List<Student> students = getStudents();
        if (students.isEmpty()) return 100.0;
        return students.stream().mapToDouble(s -> s.getAttendanceRecord().getOverallPercentage()).average().orElse(100.0);
    }

    public synchronized List<Quiz> getQuizzes() { return quizzes; }
    public synchronized List<BusRoute> getBusRoutes() { return busRoutes; }
    public synchronized List<CampusEvent> getEvents() { return events; }
    public synchronized List<Notice> getNotices() { return notices; }

    public synchronized void addNotice(String title, String category, String priority, String audience, String postedBy, String body) {
        notices.add(0, new Notice("NOT-" + (notices.size() + 1), title, category, priority, audience, postedBy, LocalDate.now().toString(), body));
    }

    public synchronized void addEvent(String title, String category, String date, String time, String venue, String organizer, String description) {
        events.add(0, new CampusEvent("EVT-" + (events.size() + 1), title, category, date, time, venue, organizer, description));
    }

    public synchronized String askChatbot(User user, String prompt) {
        return chatbotEngine.reply(user, prompt);
    }
}
