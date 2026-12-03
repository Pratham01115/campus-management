package com.campus.server;

import com.campus.model.*;
import com.campus.service.CampusService;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Pure JDK embedded HTTP server serving the web UI and REST JSON API.
 */
public class CampusHttpServer {
    private final CampusService service;
    private final Path webRoot;
    private final int port;

    public CampusHttpServer(CampusService service, Path webRoot, int port) {
        this.service = service;
        this.webRoot = webRoot;
        this.port = port;
    }

    public void start() throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/api/", this::handleApi);
        server.createContext("/", this::handleStatic);
        server.setExecutor(null);
        server.start();
        System.out.println("Campus Management Java OOP Server running at http://localhost:" + port);
    }

    private void handleStatic(HttpExchange exchange) throws IOException {
        String path = exchange.getRequestURI().getPath();
        if (path.equals("/") || path.isEmpty()) {
            path = "/index.html";
        }
        Path resolved = webRoot.resolve(path.substring(1)).normalize();
        if (!resolved.startsWith(webRoot) || !Files.exists(resolved) || Files.isDirectory(resolved)) {
            resolved = webRoot.resolve("index.html");
        }
        byte[] bytes = Files.readAllBytes(resolved);
        String contentType = guessContentType(resolved.toString());
        exchange.getResponseHeaders().set("Content-Type", contentType);
        exchange.sendResponseHeaders(200, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private void handleApi(HttpExchange exchange) throws IOException {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");
        if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            return;
        }

        String path = exchange.getRequestURI().getPath();
        String method = exchange.getRequestMethod().toUpperCase(Locale.ROOT);
        String body = readBody(exchange.getRequestBody());

        try {
            if (path.equals("/api/health") && method.equals("GET")) {
                sendJson(exchange, 200, "{\"ok\":true,\"engine\":\"Java OOP HttpServer\"}");
            } else if (path.equals("/api/state") && method.equals("GET")) {
                sendJson(exchange, 200, serializeFullState());
            } else if (path.equals("/api/auth/login") && method.equals("POST")) {
                String email = extractJsonString(body, "email");
                String password = extractJsonString(body, "password");
                String role = extractJsonString(body, "role");
                User u = service.authenticate(email, password, role);
                if (u == null) {
                    sendJson(exchange, 401, "{\"error\":\"Invalid email, password, or role.\"}");
                } else {
                    sendJson(exchange, 200, "{\"user\":" + serializeUser(u) + "}");
                }
            } else if (path.equals("/api/auth/signup") && method.equals("POST")) {
                String role = extractJsonString(body, "role");
                String name = extractJsonString(body, "name");
                String email = extractJsonString(body, "email");
                String password = extractJsonString(body, "password");
                String department = extractJsonString(body, "department");
                String phone = extractJsonString(body, "phone");
                User created;
                if ("faculty".equalsIgnoreCase(role)) {
                    String empId = extractJsonString(body, "employeeId");
                    String designation = extractJsonString(body, "designation");
                    String subject = extractJsonString(body, "subject");
                    created = service.registerFaculty(name, email, password, department, phone,
                            empId.isBlank() ? "FAC" + System.currentTimeMillis() % 1000 : empId,
                            designation.isBlank() ? "Assistant Professor" : designation,
                            List.of(subject.isBlank() ? "Computer Science" : subject));
                } else if ("admin".equalsIgnoreCase(role)) {
                    String adminId = extractJsonString(body, "adminId");
                    String title = extractJsonString(body, "title");
                    created = service.registerAdmin(name, email, password, department, phone,
                            adminId.isBlank() ? "ADM" + System.currentTimeMillis() % 1000 : adminId,
                            title.isBlank() ? "Campus Administrator" : title);
                } else {
                    String rollNo = extractJsonString(body, "rollNo");
                    String semStr = extractJsonString(body, "semester");
                    int sem = semStr.isBlank() ? 1 : Integer.parseInt(semStr);
                    String busRouteId = extractJsonString(body, "busRouteId");
                    created = service.registerStudent(name, email, password, department, phone,
                            rollNo.isBlank() ? "24CS" + (100 + service.getStudents().size()) : rollNo,
                            sem, busRouteId);
                }
                sendJson(exchange, 201, "{\"user\":" + serializeUser(created) + ",\"state\":" + serializeFullState() + "}");
            } else if (path.equals("/api/chatbot") && method.equals("POST")) {
                String userId = extractJsonString(body, "userId");
                String prompt = extractJsonString(body, "prompt");
                User user = service.findById(userId);
                String reply = service.askChatbot(user, prompt);
                sendJson(exchange, 200, "{\"reply\":\"" + esc(reply) + "\"}");
            } else if (path.equals("/api/notices") && method.equals("POST")) {
                service.addNotice(
                        extractJsonString(body, "title"),
                        extractJsonString(body, "category"),
                        extractJsonString(body, "priority"),
                        extractJsonString(body, "audience"),
                        extractJsonString(body, "postedBy"),
                        extractJsonString(body, "body")
                );
                sendJson(exchange, 201, serializeFullState());
            } else if (path.equals("/api/events") && method.equals("POST")) {
                service.addEvent(
                        extractJsonString(body, "title"),
                        extractJsonString(body, "category"),
                        extractJsonString(body, "date"),
                        extractJsonString(body, "time"),
                        extractJsonString(body, "venue"),
                        extractJsonString(body, "organizer"),
                        extractJsonString(body, "description")
                );
                sendJson(exchange, 201, serializeFullState());
            } else if (path.equals("/api/fees/pay") && method.equals("POST")) {
                String studentId = extractJsonString(body, "studentId");
                double amount = Double.parseDouble(extractJsonString(body, "amount"));
                String methodPay = extractJsonString(body, "method");
                User u = service.findById(studentId);
                if (u instanceof Student s) {
                    s.getFeeAccount().recordPayment(amount, methodPay, LocalDate.now().toString(), "Online Campus Portal");
                    sendJson(exchange, 200, serializeFullState());
                } else {
                    sendJson(exchange, 404, "{\"error\":\"Student not found\"}");
                }
            } else {
                sendJson(exchange, 404, "{\"error\":\"Endpoint not found: " + esc(path) + "\"}");
            }
        } catch (Exception ex) {
            sendJson(exchange, 400, "{\"error\":\"" + esc(ex.getMessage()) + "\"}");
        }
    }

    private String serializeFullState() {
        StringBuilder sb = new StringBuilder("{");
        sb.append("\"students\":[");
        List<Student> students = service.getStudents();
        for (int i = 0; i < students.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(serializeUser(students.get(i)));
        }
        sb.append("],\"faculty\":[");
        List<Faculty> faculty = service.getFaculty();
        for (int i = 0; i < faculty.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(serializeUser(faculty.get(i)));
        }
        sb.append("],\"admins\":[");
        List<Admin> admins = service.getAdmins();
        for (int i = 0; i < admins.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(serializeUser(admins.get(i)));
        }
        sb.append("],\"busRoutes\":[");
        List<BusRoute> buses = service.getBusRoutes();
        for (int i = 0; i < buses.size(); i++) {
            if (i > 0) sb.append(",");
            BusRoute b = buses.get(i);
            sb.append(String.format(Locale.ROOT,
                    "{\"id\":\"%s\",\"routeNumber\":\"%s\",\"routeName\":\"%s\",\"driverName\":\"%s\",\"driverPhone\":\"%s\",\"departureTime\":\"%s\",\"capacity\":%d,\"occupiedSeats\":%d,\"status\":\"%s\",\"stops\":%s}",
                    esc(b.getId()), esc(b.getRouteNumber()), esc(b.getRouteName()), esc(b.getDriverName()),
                    esc(b.getDriverPhone()), esc(b.getDepartureTime()), b.getCapacity(), b.getOccupiedSeats(),
                    esc(b.getStatus()), serializeStringList(b.getStops())));
        }
        sb.append("],\"events\":[");
        List<CampusEvent> events = service.getEvents();
        for (int i = 0; i < events.size(); i++) {
            if (i > 0) sb.append(",");
            CampusEvent e = events.get(i);
            sb.append(String.format(Locale.ROOT,
                    "{\"id\":\"%s\",\"title\":\"%s\",\"category\":\"%s\",\"date\":\"%s\",\"time\":\"%s\",\"venue\":\"%s\",\"organizer\":\"%s\",\"description\":\"%s\",\"registeredIds\":%s}",
                    esc(e.getId()), esc(e.getTitle()), esc(e.getCategory()), esc(e.getDate()), esc(e.getTime()),
                    esc(e.getVenue()), esc(e.getOrganizer()), esc(e.getDescription()), serializeStringList(e.getRegisteredUserIds())));
        }
        sb.append("],\"notices\":[");
        List<Notice> notices = service.getNotices();
        for (int i = 0; i < notices.size(); i++) {
            if (i > 0) sb.append(",");
            Notice n = notices.get(i);
            sb.append(String.format(Locale.ROOT,
                    "{\"id\":\"%s\",\"title\":\"%s\",\"category\":\"%s\",\"priority\":\"%s\",\"audience\":\"%s\",\"postedBy\":\"%s\",\"date\":\"%s\",\"body\":\"%s\"}",
                    esc(n.getId()), esc(n.getTitle()), esc(n.getCategory()), esc(n.getPriority()),
                    esc(n.getAudience()), esc(n.getPostedBy()), esc(n.getDate()), esc(n.getBody())));
        }
        sb.append("]}");
        return sb.toString();
    }

    private String serializeUser(User u) {
        StringBuilder sb = new StringBuilder("{");
        sb.append(String.format(Locale.ROOT,
                "\"id\":\"%s\",\"role\":\"%s\",\"roleLabel\":\"%s\",\"name\":\"%s\",\"email\":\"%s\",\"department\":\"%s\",\"phone\":\"%s\",\"modules\":%s",
                esc(u.getId()), esc(u.getRole()), esc(u.getRoleLabel()), esc(u.getName()),
                esc(u.getEmail()), esc(u.getDepartment()), esc(u.getPhone()), serializeStringList(u.getDashboardModules())));
        if (u instanceof Student s) {
            sb.append(String.format(Locale.ROOT,
                    ",\"rollNo\":\"%s\",\"semester\":%d,\"cgpa\":%.2f,\"mentorName\":\"%s\",\"bloodGroup\":\"%s\",\"address\":\"%s\",\"busRouteId\":\"%s\",\"attendancePct\":%.1f,\"feeTotal\":%.0f,\"feePaid\":%.0f,\"feePending\":%.0f,\"feeStatus\":\"%s\",\"techScore\":%d,\"techTier\":\"%s\"",
                    esc(s.getRollNo()), s.getSemester(), s.getCgpa(), esc(s.getMentorName()),
                    esc(s.getBloodGroup()), esc(s.getAddress()), esc(s.getBusRouteId()),
                    s.getAttendanceRecord().getOverallPercentage(),
                    s.getFeeAccount().getTotalFee(), s.getFeeAccount().getPaidAmount(),
                    s.getFeeAccount().getPendingAmount(), esc(s.getFeeAccount().getStatus()),
                    s.getTechnicalCompetency().getOverallScore(), esc(s.getTechnicalCompetency().getTier())));
        } else if (u instanceof Faculty f) {
            sb.append(String.format(Locale.ROOT,
                    ",\"employeeId\":\"%s\",\"designation\":\"%s\",\"qualification\":\"%s\",\"officeRoom\":\"%s\",\"officeHours\":\"%s\",\"subjects\":%s",
                    esc(f.getEmployeeId()), esc(f.getDesignation()), esc(f.getQualification()),
                    esc(f.getOfficeRoom()), esc(f.getOfficeHours()), serializeStringList(f.getSubjects())));
        } else if (u instanceof Admin a) {
            sb.append(String.format(Locale.ROOT,
                    ",\"adminId\":\"%s\",\"title\":\"%s\",\"accessLevel\":\"%s\",\"campusWing\":\"%s\"",
                    esc(a.getAdminId()), esc(a.getTitle()), esc(a.getAccessLevel()), esc(a.getCampusWing())));
        }
        sb.append("}");
        return sb.toString();
    }

    private static String serializeStringList(Collection<String> items) {
        StringBuilder sb = new StringBuilder("[");
        int i = 0;
        for (String item : items) {
            if (i++ > 0) sb.append(",");
            sb.append("\"").append(esc(item)).append("\"");
        }
        sb.append("]");
        return sb.toString();
    }

    private static String esc(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "");
    }

    private static String readBody(InputStream is) throws IOException {
        return new String(is.readAllBytes(), StandardCharsets.UTF_8);
    }

    private static String extractJsonString(String json, String key) {
        Pattern p = Pattern.compile("\"" + Pattern.quote(key) + "\"\\s*:\\s*(?:\"([^\"]*)\"|([0-9.]+))");
        Matcher m = p.matcher(json);
        if (m.find()) {
            return m.group(1) != null ? m.group(1) : m.group(2);
        }
        return "";
    }

    private static void sendJson(HttpExchange exchange, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static String guessContentType(String filename) {
        if (filename.endsWith(".html")) return "text/html; charset=utf-8";
        if (filename.endsWith(".css")) return "text/css; charset=utf-8";
        if (filename.endsWith(".js")) return "application/javascript; charset=utf-8";
        if (filename.endsWith(".json")) return "application/json; charset=utf-8";
        if (filename.endsWith(".svg")) return "image/svg+xml";
        return "application/octet-stream";
    }
}
