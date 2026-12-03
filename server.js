const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 8080;
const WEB_ROOT = path.join(__dirname, "web");
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "campus-data.json");

function createInitialData() {
  const studentRows = [
    ["STU-01", "Aarav Sharma", "aarav@campus.edu", "pass123", "CSE", "9876500101", "24CS001", 4, 8.9, "Dr. Kavita Rao", "O+", "Sector 14, Tech Enclave", "BUS-R1", 26, 30, 62000, 88, 165],
    ["STU-02", "Diya Patel", "diya@campus.edu", "pass123", "CSE", "9876500102", "24CS002", 4, 9.2, "Dr. Kavita Rao", "A+", "Green Park Avenue", "BUS-R2", 28, 30, 84000, 92, 210],
    ["STU-03", "Rohan Verma", "rohan@campus.edu", "pass123", "AIML", "9876500103", "24AI003", 4, 8.1, "Prof. Arjun Mehta", "B+", "Lakeview Residency", "BUS-R3", 21, 30, 50000, 79, 130],
    ["STU-04", "Sneha Iyer", "sneha@campus.edu", "pass123", "ECE", "9876500104", "24EC004", 6, 8.7, "Dr. Meera Nair", "AB+", "Indiranagar Block C", "BUS-R1", 25, 30, 84000, 84, 145],
    ["STU-05", "Karthik Reddy", "karthik@campus.edu", "pass123", "CSE", "9876500105", "24CS005", 4, 7.6, "Dr. Kavita Rao", "O-", "Silver Oak Layout", "BUS-R4", 19, 30, 42000, 74, 98],
    ["STU-06", "Ananya Gupta", "ananya@campus.edu", "pass123", "IT", "9876500106", "24IT006", 2, 8.8, "Prof. Vikram Joshi", "A-", "Palm Grove Street", "BUS-R2", 27, 30, 84000, 86, 175],
    ["STU-07", "Siddharth Nair", "siddharth@campus.edu", "pass123", "MECH", "9876500107", "24ME007", 6, 7.9, "Dr. Rajeshwar Rao", "B-", "Riverside Colony", "BUS-R3", 24, 30, 60000, 71, 82],
    ["STU-08", "Meenakshi Das", "meenakshi@campus.edu", "pass123", "AIML", "9876500108", "24AI008", 4, 9.4, "Prof. Arjun Mehta", "O+", "Rosewood Heights", "BUS-R1", 29, 30, 84000, 95, 240],
    ["STU-09", "Pranav Kulkarni", "pranav@campus.edu", "pass123", "CSE", "9876500109", "24CS009", 6, 8.3, "Dr. Kavita Rao", "A+", "Maple Gardens", "BUS-R4", 23, 30, 72000, 82, 154],
    ["STU-10", "Ishita Bose", "ishita@campus.edu", "pass123", "ECE", "9876500110", "24EC010", 2, 8.5, "Dr. Meera Nair", "AB-", "Central Vista", "BUS-R2", 26, 30, 84000, 80, 120],
    ["STU-11", "Vikramaditya Joshi", "vikram@campus.edu", "pass123", "IT", "9876500111", "24IT011", 4, 7.4, "Prof. Vikram Joshi", "B+", "Sunrise Apartments", "BUS-R3", 20, 30, 35000, 69, 76],
    ["STU-12", "Niharika Menon", "niharika@campus.edu", "pass123", "CSE", "9876500112", "24CS012", 2, 9.0, "Dr. Kavita Rao", "O+", "Cedar Square", "BUS-R1", 27, 30, 84000, 90, 192]
  ];

  const students = studentRows.map((r) => {
    const [id, name, email, password, department, phone, rollNo, semester, cgpa, mentorName, bloodGroup, address, busRouteId, att, total, paidAmount, techScore, problems] = r;
    const subjects = {
      "Java OOP": { attended: att, total },
      "Data Structures": { attended: Math.max(15, att - 1), total },
      "DBMS": { attended: Math.min(total, att + 1), total },
      "Operating Systems": { attended: att, total }
    };
    const tuitionFee = 65000;
    const labFee = 8500;
    const examFee = 4500;
    const busFee = busRouteId ? 6000 : 0;
    const receipts = paidAmount > 0 ? [{ receiptId: `RCPT-${id}`, date: "2026-08-18", amount: paidAmount, method: "Online Portal", note: "Semester Registration" }] : [];

    return {
      id,
      role: "student",
      name,
      email,
      password,
      department,
      phone,
      rollNo,
      semester,
      cgpa,
      mentorName,
      bloodGroup,
      address,
      busRouteId,
      attendance: {
        subjects,
        history: [
          { date: "2026-12-01", subject: "Java OOP", status: "Present" },
          { date: "2026-11-30", subject: "Data Structures", status: att >= 24 ? "Present" : "Absent" }
        ]
      },
      fees: {
        tuitionFee,
        labFee,
        examFee,
        busFee,
        paidAmount,
        receipts
      },
      competency: {
        skills: {
          "Java OOP": techScore,
          "DSA": Math.max(55, techScore - 5),
          "Web & REST APIs": Math.max(60, techScore - 3),
          "SQL & Databases": Math.max(58, techScore - 6),
          "Git & Cloud": Math.max(52, techScore - 8)
        },
        certifications: ["Oracle Java Foundations", "NPTEL DSA Silver"],
        projects: ["Campus Utility Microservice", "Smart Attendance Tracker"],
        codingProblemsSolved: problems,
        facultyEndorsement: "Endorsed for strong OOP design"
      }
    };
  });

  const faculty = [
    {
      id: "FAC-01",
      role: "faculty",
      name: "Dr. Kavita Rao",
      email: "kavita@campus.edu",
      password: "pass123",
      department: "CSE",
      phone: "9876511001",
      employeeId: "FAC101",
      designation: "Professor & HOD",
      qualification: "Ph.D. Computer Science",
      officeRoom: "Block A - 304",
      officeHours: "Mon-Fri 2:00 PM - 4:00 PM",
      subjects: ["Java OOP", "Software Architecture"],
      timetable: [
        { day: "Monday", time: "09:30 AM - 10:30 AM", subject: "Java OOP", room: "LH-101" },
        { day: "Tuesday", time: "11:00 AM - 12:00 PM", subject: "Software Architecture", room: "LH-204" },
        { day: "Wednesday", time: "09:30 AM - 10:30 AM", subject: "Java OOP Lab", room: "Lab-2" },
        { day: "Friday", time: "02:00 PM - 03:00 PM", subject: "Java OOP", room: "LH-101" }
      ]
    },
    {
      id: "FAC-02",
      role: "faculty",
      name: "Prof. Arjun Mehta",
      email: "arjun@campus.edu",
      password: "pass123",
      department: "AIML",
      phone: "9876511002",
      employeeId: "FAC102",
      designation: "Associate Professor",
      qualification: "M.Tech AI, Ph.D. Scholar",
      officeRoom: "Block B - 210",
      officeHours: "Tue-Thu 11:00 AM - 1:00 PM",
      subjects: ["Machine Learning", "Data Structures"],
      timetable: [
        { day: "Monday", time: "10:30 AM - 11:30 AM", subject: "Data Structures", room: "LH-104" },
        { day: "Thursday", time: "01:30 PM - 02:30 PM", subject: "Machine Learning", room: "AI-Lab" }
      ]
    },
    {
      id: "FAC-03",
      role: "faculty",
      name: "Dr. Meera Nair",
      email: "meera@campus.edu",
      password: "pass123",
      department: "ECE",
      phone: "9876511003",
      employeeId: "FAC103",
      designation: "Professor",
      qualification: "Ph.D. VLSI & Embedded",
      officeRoom: "Block C - 108",
      officeHours: "Mon-Wed 3:00 PM - 5:00 PM",
      subjects: ["Embedded Systems", "Operating Systems"],
      timetable: [
        { day: "Tuesday", time: "09:30 AM - 10:30 AM", subject: "Operating Systems", room: "LH-302" },
        { day: "Thursday", time: "11:00 AM - 12:00 PM", subject: "Embedded Systems", room: "ECE-Lab" }
      ]
    },
    {
      id: "FAC-04",
      role: "faculty",
      name: "Prof. Vikram Joshi",
      email: "vikram.fac@campus.edu",
      password: "pass123",
      department: "IT",
      phone: "9876511004",
      employeeId: "FAC104",
      designation: "Assistant Professor",
      qualification: "M.Tech Information Systems",
      officeRoom: "Block A - 215",
      officeHours: "Thu-Fri 10:00 AM - 12:00 PM",
      subjects: ["DBMS", "Web Engineering"],
      timetable: [
        { day: "Monday", time: "02:00 PM - 03:00 PM", subject: "DBMS", room: "LH-202" },
        { day: "Wednesday", time: "11:00 AM - 12:00 PM", subject: "Web Engineering", room: "IT-Lab" }
      ]
    },
    {
      id: "FAC-05",
      role: "faculty",
      name: "Dr. Rajeshwar Rao",
      email: "rajeshwar@campus.edu",
      password: "pass123",
      department: "MECH",
      phone: "9876511005",
      employeeId: "FAC105",
      designation: "Associate Professor",
      qualification: "Ph.D. Robotics & CAD",
      officeRoom: "Block D - 102",
      officeHours: "Mon-Fri 1:00 PM - 2:30 PM",
      subjects: ["Thermodynamics", "Robotics Systems"],
      timetable: [
        { day: "Tuesday", time: "10:30 AM - 11:30 AM", subject: "Robotics Systems", room: "ME-Lab" }
      ]
    }
  ];

  const admins = [
    {
      id: "ADM-01",
      role: "admin",
      name: "Dr. Sanjay Deshmukh",
      email: "admin@campus.edu",
      password: "admin123",
      department: "Administration",
      phone: "9876599001",
      adminId: "ADM001",
      title: "Dean of Campus Operations",
      accessLevel: "Super Admin",
      campusWing: "Administrative Block - Floor 2"
    },
    {
      id: "ADM-02",
      role: "admin",
      name: "Priya Subramanian",
      email: "registrar@campus.edu",
      password: "admin123",
      department: "Registrar Office",
      phone: "9876599002",
      adminId: "ADM002",
      title: "Campus Registrar",
      accessLevel: "Operations Admin",
      campusWing: "Administrative Block - Floor 1"
    }
  ];

  const busRoutes = [
    {
      id: "BUS-R1",
      routeNumber: "R1",
      routeName: "North Gate Express",
      driverName: "Ramesh Kulkarni",
      driverPhone: "+91 98450 11001",
      departureTime: "07:30 AM",
      capacity: 50,
      occupiedSeats: 38,
      status: "On Time",
      stops: ["North Gate (07:30)", "Metro Hub (07:45)", "Library Circle (08:05)", "Main Academic Block (08:20)"]
    },
    {
      id: "BUS-R2",
      routeNumber: "R2",
      routeName: "City Center Shuttle",
      driverName: "Suresh Yadav",
      driverPhone: "+91 98450 11002",
      departureTime: "07:15 AM",
      capacity: 45,
      occupiedSeats: 41,
      status: "On Time",
      stops: ["City Center (07:15)", "Central Plaza (07:35)", "Science Park (07:55)", "Main Academic Block (08:15)"]
    },
    {
      id: "BUS-R3",
      routeNumber: "R3",
      routeName: "Tech Park Corridor",
      driverName: "Mahesh Nair",
      driverPhone: "+91 98450 11003",
      departureTime: "07:40 AM",
      capacity: 50,
      occupiedSeats: 34,
      status: "On Time",
      stops: ["IT Tech Park (07:40)", "Ring Road (07:55)", "Hostel Junction (08:10)", "Main Academic Block (08:22)"]
    },
    {
      id: "BUS-R4",
      routeNumber: "R4",
      routeName: "Railway Station Link",
      driverName: "Vikram Singh",
      driverPhone: "+91 98450 11004",
      departureTime: "07:20 AM",
      capacity: 40,
      occupiedSeats: 29,
      status: "Delayed 5m",
      stops: ["Railway Station (07:20)", "Old Town (07:40)", "Sports Complex (08:00)", "Main Academic Block (08:25)"]
    }
  ];

  const quizzes = [
    {
      id: "QUIZ-1",
      title: "Java OOP Mastery",
      subject: "Java OOP",
      createdBy: "Dr. Kavita Rao",
      durationMinutes: 10,
      questions: [
        { prompt: "Which OOP concept allows a Student and Faculty reference to be stored in a User collection and invoke overridden methods?", options: ["Polymorphism", "Compilation", "Serialization", "Overloading only"], correctIndex: 0 },
        { prompt: "What keyword prevents a Java class from being subclassed?", options: ["abstract", "final", "private", "static"], correctIndex: 1 },
        { prompt: "Encapsulation in Java is best achieved by:", options: ["Public fields everywhere", "Private fields with validated getters/setters", "Multiple inheritance", "Global variables"], correctIndex: 1 },
        { prompt: "Which construct defines a pure contract that unrelated classes can implement?", options: ["interface", "package", "enum", "import"], correctIndex: 0 }
      ],
      attempts: [
        { studentId: "STU-01", studentName: "Aarav Sharma", score: 4, total: 4, submittedAt: "2026-11-28" },
        { studentId: "STU-02", studentName: "Diya Patel", score: 4, total: 4, submittedAt: "2026-11-29" }
      ]
    },
    {
      id: "QUIZ-2",
      title: "Data Structures & Algorithms",
      subject: "Data Structures",
      createdBy: "Prof. Arjun Mehta",
      durationMinutes: 12,
      questions: [
        { prompt: "What is the average lookup complexity of a HashMap in Java?", options: ["O(1)", "O(n log n)", "O(n^2)", "O(log n)"], correctIndex: 0 },
        { prompt: "Which traversal of a Binary Search Tree yields sorted order?", options: ["Preorder", "Inorder", "Postorder", "Level-order"], correctIndex: 1 },
        { prompt: "Which data structure is used for Breadth-First Search (BFS)?", options: ["Stack", "Queue", "Priority Heap", "Trie"], correctIndex: 1 }
      ],
      attempts: []
    },
    {
      id: "QUIZ-3",
      title: "Database & SQL Essentials",
      subject: "DBMS",
      createdBy: "Prof. Vikram Joshi",
      durationMinutes: 10,
      questions: [
        { prompt: "Which normal form eliminates transitive dependencies?", options: ["1NF", "2NF", "3NF", "UNF"], correctIndex: 2 },
        { prompt: "Which SQL constraint uniquely identifies each record in a table?", options: ["FOREIGN KEY", "PRIMARY KEY", "CHECK", "DEFAULT"], correctIndex: 1 }
      ],
      attempts: []
    }
  ];

  const events = [
    { id: "EVT-1", title: "Java OOP & Cloud Hackathon 2026", category: "Technical", date: "2026-12-12", time: "09:30 AM", venue: "Innovation Auditorium", organizer: "CSE Department", description: "24-hour team hackathon building real-world campus & civic Java microservices.", registeredIds: ["STU-01", "STU-02", "STU-08"] },
    { id: "EVT-2", title: "AI & Generative Systems Symposium", category: "Workshop", date: "2026-12-16", time: "02:00 PM", venue: "Seminar Hall B", organizer: "AIML Club", description: "Hands-on workshop on LLM tool integration, RAG, and applied ML pipelines.", registeredIds: ["STU-01", "STU-03"] },
    { id: "EVT-3", title: "Winter Cultural & Music Fest", category: "Cultural", date: "2026-12-20", time: "05:30 PM", venue: "Open Air Amphitheatre", organizer: "Student Council", description: "Live bands, classical showcase, and campus food stalls.", registeredIds: ["STU-02", "STU-04", "STU-06"] },
    { id: "EVT-4", title: "Campus Placement Readiness Drive", category: "Placement", date: "2026-12-23", time: "10:00 AM", venue: "Placement Cell Hall", organizer: "Training & Placement", description: "Mock technical interviews, resume review, and coding challenge.", registeredIds: ["STU-01", "STU-05", "STU-09"] }
  ];

  const notices = [
    { id: "NOT-1", title: "Minimum 75% Attendance Reminder for End-Sem Exams", category: "Academic", priority: "Urgent", audience: "Students", postedBy: "Dr. Sanjay Deshmukh", date: "2026-12-01", body: "Students below 75% attendance must meet their faculty mentor before December 15." },
    { id: "NOT-2", title: "Semester Fee Payment Portal Open (Zero Late Fee till Dec 18)", category: "Finance", priority: "Important", audience: "Students", postedBy: "Registrar Office", date: "2026-11-30", body: "Use the Fee section on your student dashboard to settle pending tuition or bus dues." },
    { id: "NOT-3", title: "Bus Route R4 Minor Timing Adjustment", category: "Transport", priority: "Info", audience: "All", postedBy: "Transport Cell", date: "2026-11-29", body: "Route R4 morning pickup at Railway Station is shifted by 5 minutes due to road work." },
    { id: "NOT-4", title: "Faculty Grade & Competency Endorsement Window", category: "Academic", priority: "Important", audience: "Faculty", postedBy: "Dean of Academics", date: "2026-12-02", body: "Faculty are requested to update student technical competency endorsements by Friday." }
  ];

  return { students, faculty, admins, busRoutes, quizzes, events, notices };
}

function loadStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const initial = createInitialData();
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function saveStore(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function computeAttendancePct(student) {
  const subjects = Object.values(student.attendance.subjects || {});
  let attended = 0;
  let total = 0;
  for (const s of subjects) {
    attended += s.attended;
    total += s.total;
  }
  return total === 0 ? 100 : Number(((attended / total) * 100).toFixed(1));
}

function computeFeeSummary(student) {
  const f = student.fees;
  const totalFee = f.tuitionFee + f.labFee + f.examFee + f.busFee;
  const pendingAmount = Math.max(0, totalFee - f.paidAmount);
  const status = pendingAmount <= 0 ? "Paid" : f.paidAmount > 0 ? "Partial" : "Pending";
  return { totalFee, paidAmount: f.paidAmount, pendingAmount, status };
}

function computeTechScore(student) {
  const c = student.competency;
  const vals = Object.values(c.skills || {});
  if (!vals.length) return 0;
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  const bonus = Math.min(10, (c.certifications?.length || 0) * 2 + (c.projects?.length || 0));
  return Math.min(100, Math.round(avg + bonus));
}

function sanitizeUser(u) {
  const copy = JSON.parse(JSON.stringify(u));
  delete copy.password;
  if (copy.role === "student") {
    copy.attendancePct = computeAttendancePct(copy);
    copy.feeSummary = computeFeeSummary(copy);
    copy.techScore = computeTechScore(copy);
  }
  return copy;
}

function getSafeState(store) {
  return {
    students: store.students.map(sanitizeUser),
    faculty: store.faculty.map(sanitizeUser),
    admins: store.admins.map(sanitizeUser),
    busRoutes: store.busRoutes,
    quizzes: store.quizzes,
    events: store.events,
    notices: store.notices
  };
}

function findUser(store, id) {
  return [...store.students, ...store.faculty, ...store.admins].find((u) => u.id === id);
}

function generateChatbotReply(store, user, prompt) {
  const q = String(prompt || "").trim().toLowerCase();
  if (!q) {
    return "Ask me anything about attendance, fees, quizzes, technical competency, bus routes, events, notices, or Java OOP!";
  }
  if (q.includes("oop") || q.includes("java") || q.includes("polymorphism") || q.includes("inheritance")) {
    return "This portal uses Java OOP design (`java-src/com/campus/`): abstract `User` encapsulates identity & `Authenticatable`, while `Student`, `Faculty`, and `Admin` inherit from `User` and override `getRole()`, `getDashboardModules()`, and `generateSummaryReport()` (`Reportable`) for runtime polymorphism.";
  }
  if (q.includes("attendance")) {
    if (user?.role === "student") {
      const pct = computeAttendancePct(user);
      const status = pct >= 75 ? "Safe (meets 75% criteria)" : "Alert (below 75% criteria — please meet your mentor)";
      return `Hi ${user.name}, your overall attendance is ${pct}% — ${status}.`;
    }
    if (user?.role === "faculty") {
      const low = store.students.filter((s) => computeAttendancePct(s) < 75);
      return `Prof. ${user.name}, ${low.length} student(s) currently have attendance below 75% (${low.map((s) => s.name).join(", ") || "none"}). Use Attendance Taking to record today's session.`;
    }
    const avg = (store.students.reduce((acc, s) => acc + computeAttendancePct(s), 0) / Math.max(1, store.students.length)).toFixed(1);
    return `Campus-wide average attendance across ${store.students.length} students is ${avg}%.`;
  }
  if (q.includes("fee") || q.includes("due") || q.includes("pay")) {
    if (user?.role === "student") {
      const fsumm = computeFeeSummary(user);
      return `Your total semester fee is INR ${fsumm.totalFee.toLocaleString()}, paid INR ${fsumm.paidAmount.toLocaleString()}, and pending balance is INR ${fsumm.pendingAmount.toLocaleString()} (${fsumm.status}).`;
    }
    const pendingTotal = store.students.reduce((acc, s) => acc + computeFeeSummary(s).pendingAmount, 0);
    return `Total pending fee dues across ${store.students.length} students: INR ${pendingTotal.toLocaleString()}.`;
  }
  if (q.includes("bus") || q.includes("route") || q.includes("transport")) {
    if (user?.role === "student" && user.busRouteId) {
      const r = store.busRoutes.find((b) => b.id === user.busRouteId);
      if (r) {
        return `You are assigned to ${r.routeNumber} (${r.routeName}), departing at ${r.departureTime} (${r.status}). Driver: ${r.driverName} (${r.driverPhone}). Stops: ${r.stops.join(" -> ")}.`;
      }
    }
    return `Campus operates ${store.busRoutes.length} bus routes: ${store.busRoutes.map((b) => `${b.routeNumber} ${b.routeName} (${b.departureTime})`).join(", ")}.`;
  }
  if (q.includes("skill") || q.includes("competency") || q.includes("tech")) {
    if (user?.role === "student") {
      const score = computeTechScore(user);
      return `Your Technical Competency Score is ${score}/100 with ${user.competency.codingProblemsSolved} coding problems solved and ${user.competency.certifications.length} certifications. Add more certifications or projects in the Technical Competency tab to boost your score!`;
    }
    return "Students track Java OOP, DSA, Web/REST APIs, SQL, Cloud skills, certifications, and project portfolios in Technical Competency.";
  }
  if (q.includes("quiz") || q.includes("test") || q.includes("exam")) {
    return `There are ${store.quizzes.length} active quizzes available (${store.quizzes.map((qz) => qz.title).join(", ")}). Open the Quiz module to take one now!`;
  }
  if (q.includes("event") || q.includes("hackathon") || q.includes("fest")) {
    const e = store.events[0];
    return e
      ? `Next upcoming event: "${e.title}" on ${e.date} at ${e.time} in ${e.venue}. ${store.events.length} total events listed in the Events tab.`
      : "No upcoming events currently scheduled.";
  }
  if (q.includes("notice") || q.includes("announcement")) {
    const n = store.notices[0];
    return n
      ? `Latest notice [${n.priority}]: "${n.title}" (${n.date}) — ${n.body}`
      : "No active notices.";
  }
  return `I'm CampusGenie AI! I have live access to ${store.students.length} students, ${store.faculty.length} faculty, ${store.busRoutes.length} bus routes, ${store.quizzes.length} quizzes, ${store.events.length} events, and ${store.notices.length} notices. Try asking about attendance, fees, bus routes, quizzes, technical competency, or Java OOP!`;
}

function sendJson(res, status, data) {
  const payload = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(payload);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 2e6) reject(new Error("Payload too large"));
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(new Error("Invalid JSON body"));
      }
    });
  });
}

function serveStatic(req, res) {
  const reqPath = req.url.split("?")[0];
  let filePath = path.join(WEB_ROOT, reqPath === "/" ? "index.html" : reqPath);
  if (!filePath.startsWith(WEB_ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(WEB_ROOT, "index.html");
  }
  const ext = path.extname(filePath).toLowerCase();
  const mime = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png"
  }[ext] || "application/octet-stream";

  res.writeHead(200, { "Content-Type": mime });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    return res.end();
  }

  const urlPath = req.url.split("?")[0];
  if (!urlPath.startsWith("/api/")) {
    return serveStatic(req, res);
  }

  try {
    const store = loadStore();

    if (urlPath === "/api/health" && req.method === "GET") {
      return sendJson(res, 200, { ok: true, students: store.students.length, faculty: store.faculty.length, admins: store.admins.length });
    }

    if (urlPath === "/api/state" && req.method === "GET") {
      return sendJson(res, 200, getSafeState(store));
    }

    if (urlPath === "/api/reset" && req.method === "POST") {
      const fresh = createInitialData();
      saveStore(fresh);
      return sendJson(res, 200, getSafeState(fresh));
    }

    if (urlPath === "/api/auth/login" && req.method === "POST") {
      const { email, password, role } = await readJsonBody(req);
      const pool = role === "student" ? store.students : role === "faculty" ? store.faculty : role === "admin" ? store.admins : [...store.students, ...store.faculty, ...store.admins];
      const user = pool.find((u) => u.email.toLowerCase() === String(email || "").trim().toLowerCase() && u.password === password);
      if (!user) {
        return sendJson(res, 401, { error: "Invalid email, password, or selected role." });
      }
      return sendJson(res, 200, { user: sanitizeUser(user), state: getSafeState(store) });
    }

    if (urlPath === "/api/auth/signup" && req.method === "POST") {
      const body = await readJsonBody(req);
      const role = String(body.role || "student").toLowerCase();
      const email = String(body.email || "").trim().toLowerCase();
      const name = String(body.name || "").trim();
      const password = String(body.password || "");
      if (!name || !email.includes("@") || password.length < 4) {
        return sendJson(res, 400, { error: "Name, valid email, and password (min 4 chars) are required." });
      }
      const exists = [...store.students, ...store.faculty, ...store.admins].some((u) => u.email.toLowerCase() === email);
      if (exists) {
        return sendJson(res, 409, { error: "An account with this email already exists." });
      }

      let created;
      if (role === "faculty") {
        created = {
          id: `FAC-${Date.now().toString().slice(-4)}`,
          role: "faculty",
          name,
          email,
          password,
          department: body.department || "CSE",
          phone: body.phone || "9876500000",
          employeeId: body.employeeId || `FAC${100 + store.faculty.length + 1}`,
          designation: body.designation || "Assistant Professor",
          qualification: body.qualification || "M.Tech / Ph.D.",
          officeRoom: body.officeRoom || "Block A - 205",
          officeHours: body.officeHours || "Mon-Fri 2:00 PM - 4:00 PM",
          subjects: body.subject ? [body.subject] : ["Java OOP"],
          timetable: [{ day: "Monday", time: "10:00 AM - 11:00 AM", subject: body.subject || "Java OOP", room: "LH-105" }]
        };
        store.faculty.push(created);
      } else if (role === "admin") {
        created = {
          id: `ADM-${Date.now().toString().slice(-4)}`,
          role: "admin",
          name,
          email,
          password,
          department: body.department || "Administration",
          phone: body.phone || "9876599999",
          adminId: body.adminId || `ADM00${store.admins.length + 1}`,
          title: body.title || "Campus Administrator",
          accessLevel: "Operations Admin",
          campusWing: "Administrative Block"
        };
        store.admins.push(created);
      } else {
        const busRouteId = body.busRouteId || "";
        created = {
          id: `STU-${Date.now().toString().slice(-4)}`,
          role: "student",
          name,
          email,
          password,
          department: body.department || "CSE",
          phone: body.phone || "9876500999",
          rollNo: body.rollNo || `24CS${100 + store.students.length + 1}`,
          semester: Number(body.semester) || 1,
          cgpa: 8.2,
          mentorName: "Dr. Kavita Rao",
          bloodGroup: body.bloodGroup || "O+",
          address: body.address || "Campus Residency",
          busRouteId,
          attendance: {
            subjects: {
              "Java OOP": { attended: 10, total: 10 },
              "Data Structures": { attended: 10, total: 10 },
              "DBMS": { attended: 10, total: 10 }
            },
            history: []
          },
          fees: {
            tuitionFee: 65000,
            labFee: 8500,
            examFee: 4500,
            busFee: busRouteId ? 6000 : 0,
            paidAmount: 0,
            receipts: []
          },
          competency: {
            skills: { "Java OOP": 72, "DSA": 68, "Web & REST APIs": 70, "SQL & Databases": 66 },
            certifications: [],
            projects: [],
            codingProblemsSolved: 20,
            facultyEndorsement: "Newly Registered"
          }
        };
        store.students.push(created);
      }
      saveStore(store);
      return sendJson(res, 201, { user: sanitizeUser(created), state: getSafeState(store) });
    }

    if (urlPath === "/api/students" && req.method === "POST") {
      const body = await readJsonBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      if (!body.name || !email.includes("@")) {
        return sendJson(res, 400, { error: "Student name and valid email are required." });
      }
      if ([...store.students, ...store.faculty, ...store.admins].some((u) => u.email.toLowerCase() === email)) {
        return sendJson(res, 409, { error: "Email already exists." });
      }
      const busRouteId = body.busRouteId || "";
      const created = {
        id: `STU-${Date.now().toString().slice(-4)}`,
        role: "student",
        name: body.name.trim(),
        email,
        password: body.password || "pass123",
        department: body.department || "CSE",
        phone: body.phone || "9876500888",
        rollNo: body.rollNo || `24CS${100 + store.students.length + 1}`,
        semester: Number(body.semester) || 2,
        cgpa: Number(body.cgpa) || 8.0,
        mentorName: body.mentorName || "Dr. Kavita Rao",
        bloodGroup: body.bloodGroup || "B+",
        address: body.address || "Main Hostel",
        busRouteId,
        attendance: {
          subjects: {
            "Java OOP": { attended: 12, total: 14 },
            "Data Structures": { attended: 11, total: 14 },
            "DBMS": { attended: 13, total: 14 }
          },
          history: []
        },
        fees: {
          tuitionFee: 65000,
          labFee: 8500,
          examFee: 4500,
          busFee: busRouteId ? 6000 : 0,
          paidAmount: Number(body.paidAmount) || 0,
          receipts: []
        },
        competency: {
          skills: { "Java OOP": 75, "DSA": 70, "Web & REST APIs": 68, "SQL & Databases": 72 },
          certifications: [],
          projects: [],
          codingProblemsSolved: 30,
          facultyEndorsement: "Added by Faculty/Admin"
        }
      };
      store.students.push(created);
      saveStore(store);
      return sendJson(res, 201, { student: sanitizeUser(created), state: getSafeState(store) });
    }

    if (urlPath.startsWith("/api/students/") && req.method === "DELETE") {
      const id = decodeURIComponent(urlPath.replace("/api/students/", ""));
      store.students = store.students.filter((s) => s.id !== id);
      saveStore(store);
      return sendJson(res, 200, getSafeState(store));
    }

    if (urlPath === "/api/students/update" && req.method === "POST") {
      const body = await readJsonBody(req);
      const stu = store.students.find((s) => s.id === body.id);
      if (!stu) return sendJson(res, 404, { error: "Student not found." });
      if (body.phone) stu.phone = body.phone;
      if (body.address) stu.address = body.address;
      if (body.bloodGroup) stu.bloodGroup = body.bloodGroup;
      if (body.department) stu.department = body.department;
      if (body.semester) stu.semester = Number(body.semester);
      if (body.cgpa !== undefined) stu.cgpa = Number(body.cgpa);
      saveStore(store);
      return sendJson(res, 200, { user: sanitizeUser(stu), state: getSafeState(store) });
    }

    if (urlPath === "/api/faculty" && req.method === "POST") {
      const body = await readJsonBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      if (!body.name || !email.includes("@")) {
        return sendJson(res, 400, { error: "Faculty name and valid email are required." });
      }
      if ([...store.students, ...store.faculty, ...store.admins].some((u) => u.email.toLowerCase() === email)) {
        return sendJson(res, 409, { error: "Email already exists." });
      }
      const subjects = Array.isArray(body.subjects)
        ? body.subjects
        : String(body.subjects || "Java OOP").split(",").map((s) => s.trim()).filter(Boolean);
      const created = {
        id: `FAC-${Date.now().toString().slice(-4)}`,
        role: "faculty",
        name: body.name.trim(),
        email,
        password: body.password || "pass123",
        department: body.department || "CSE",
        phone: body.phone || "9876511999",
        employeeId: body.employeeId || `FAC${100 + store.faculty.length + 1}`,
        designation: body.designation || "Assistant Professor",
        qualification: body.qualification || "Ph.D.",
        officeRoom: body.officeRoom || "Block A - 110",
        officeHours: body.officeHours || "Mon-Fri 2:00 PM - 4:00 PM",
        subjects,
        timetable: []
      };
      store.faculty.push(created);
      saveStore(store);
      return sendJson(res, 201, { faculty: sanitizeUser(created), state: getSafeState(store) });
    }

    if (urlPath.startsWith("/api/faculty/") && req.method === "DELETE") {
      const id = decodeURIComponent(urlPath.replace("/api/faculty/", ""));
      store.faculty = store.faculty.filter((f) => f.id !== id);
      saveStore(store);
      return sendJson(res, 200, getSafeState(store));
    }

    if (urlPath === "/api/attendance/mark" && req.method === "POST") {
      const { subject, date, records } = await readJsonBody(req);
      if (!subject || !Array.isArray(records)) {
        return sendJson(res, 400, { error: "Subject and attendance records array are required." });
      }
      const sessionDate = date || new Date().toISOString().slice(0, 10);
      for (const rec of records) {
        const stu = store.students.find((s) => s.id === rec.studentId);
        if (!stu) continue;
        if (!stu.attendance.subjects[subject]) {
          stu.attendance.subjects[subject] = { attended: 0, total: 0 };
        }
        stu.attendance.subjects[subject].total += 1;
        if (rec.present) {
          stu.attendance.subjects[subject].attended += 1;
        }
        stu.attendance.history.unshift({
          date: sessionDate,
          subject,
          status: rec.present ? "Present" : "Absent"
        });
        stu.attendance.history = stu.attendance.history.slice(0, 25);
      }
      saveStore(store);
      return sendJson(res, 200, getSafeState(store));
    }

    if (urlPath === "/api/quizzes" && req.method === "POST") {
      const { title, subject, createdBy, durationMinutes, questions } = await readJsonBody(req);
      if (!title || !subject || !Array.isArray(questions) || !questions.length) {
        return sendJson(res, 400, { error: "Title, subject, and at least one question are required." });
      }
      store.quizzes.unshift({
        id: `QUIZ-${Date.now().toString().slice(-4)}`,
        title,
        subject,
        createdBy: createdBy || "Faculty",
        durationMinutes: Number(durationMinutes) || 10,
        questions,
        attempts: []
      });
      saveStore(store);
      return sendJson(res, 201, getSafeState(store));
    }

    if (urlPath === "/api/quizzes/submit" && req.method === "POST") {
      const { quizId, studentId, answers } = await readJsonBody(req);
      const quiz = store.quizzes.find((q) => q.id === quizId);
      const student = store.students.find((s) => s.id === studentId);
      if (!quiz || !student) return sendJson(res, 404, { error: "Quiz or Student not found." });
      let score = 0;
      quiz.questions.forEach((q, idx) => {
        if (answers[idx] === q.correctIndex) score += 1;
      });
      const attempt = {
        studentId: student.id,
        studentName: student.name,
        score,
        total: quiz.questions.length,
        submittedAt: new Date().toISOString().slice(0, 10)
      };
      quiz.attempts.unshift(attempt);
      saveStore(store);
      return sendJson(res, 200, { attempt, state: getSafeState(store) });
    }

    if (urlPath === "/api/competency/update" && req.method === "POST") {
      const { studentId, skillName, skillScore, certification, project, codingProblemsSolved, endorsement } = await readJsonBody(req);
      const stu = store.students.find((s) => s.id === studentId);
      if (!stu) return sendJson(res, 404, { error: "Student not found." });
      if (skillName && skillScore !== undefined) {
        stu.competency.skills[skillName] = Math.max(0, Math.min(100, Number(skillScore)));
      }
      if (certification && !stu.competency.certifications.includes(certification)) {
        stu.competency.certifications.push(certification);
      }
      if (project && !stu.competency.projects.includes(project)) {
        stu.competency.projects.push(project);
      }
      if (codingProblemsSolved !== undefined && codingProblemsSolved !== "") {
        stu.competency.codingProblemsSolved = Math.max(0, Number(codingProblemsSolved));
      }
      if (endorsement) {
        stu.competency.facultyEndorsement = endorsement;
      }
      saveStore(store);
      return sendJson(res, 200, { user: sanitizeUser(stu), state: getSafeState(store) });
    }

    if (urlPath === "/api/fees/pay" && req.method === "POST") {
      const { studentId, amount, method, note } = await readJsonBody(req);
      const stu = store.students.find((s) => s.id === studentId);
      if (!stu) return sendJson(res, 404, { error: "Student not found." });
      const fsumm = computeFeeSummary(stu);
      const pay = Math.min(Number(amount) || 0, fsumm.pendingAmount);
      if (pay <= 0) return sendJson(res, 400, { error: "Invalid payment amount or no dues remaining." });
      stu.fees.paidAmount += pay;
      const receipt = {
        receiptId: `RCPT-${Date.now().toString().slice(-6)}`,
        date: new Date().toISOString().slice(0, 10),
        amount: pay,
        method: method || "UPI",
        note: note || "Campus Portal Payment"
      };
      stu.fees.receipts.unshift(receipt);
      saveStore(store);
      return sendJson(res, 200, { receipt, user: sanitizeUser(stu), state: getSafeState(store) });
    }

    if (urlPath === "/api/bus/assign" && req.method === "POST") {
      const { studentId, busRouteId } = await readJsonBody(req);
      const stu = store.students.find((s) => s.id === studentId);
      if (!stu) return sendJson(res, 404, { error: "Student not found." });
      stu.busRouteId = busRouteId || "";
      stu.fees.busFee = busRouteId ? 6000 : 0;
      saveStore(store);
      return sendJson(res, 200, { user: sanitizeUser(stu), state: getSafeState(store) });
    }

    if (urlPath === "/api/bus/route" && req.method === "POST") {
      const { id, status, occupiedSeats } = await readJsonBody(req);
      const route = store.busRoutes.find((r) => r.id === id);
      if (!route) return sendJson(res, 404, { error: "Bus route not found." });
      if (status) route.status = status;
      if (occupiedSeats !== undefined) route.occupiedSeats = Math.max(0, Math.min(route.capacity, Number(occupiedSeats)));
      saveStore(store);
      return sendJson(res, 200, getSafeState(store));
    }

    if (urlPath === "/api/events" && req.method === "POST") {
      const { title, category, date, time, venue, organizer, description } = await readJsonBody(req);
      if (!title || !date || !venue) return sendJson(res, 400, { error: "Title, date, and venue are required." });
      store.events.unshift({
        id: `EVT-${Date.now().toString().slice(-4)}`,
        title,
        category: category || "Technical",
        date,
        time: time || "10:00 AM",
        venue,
        organizer: organizer || "Campus Committee",
        description: description || "",
        registeredIds: []
      });
      saveStore(store);
      return sendJson(res, 201, getSafeState(store));
    }

    if (urlPath === "/api/events/rsvp" && req.method === "POST") {
      const { eventId, userId } = await readJsonBody(req);
      const evt = store.events.find((e) => e.id === eventId);
      if (!evt) return sendJson(res, 404, { error: "Event not found." });
      if (evt.registeredIds.includes(userId)) {
        evt.registeredIds = evt.registeredIds.filter((id) => id !== userId);
      } else {
        evt.registeredIds.push(userId);
      }
      saveStore(store);
      return sendJson(res, 200, getSafeState(store));
    }

    if (urlPath === "/api/notices" && req.method === "POST") {
      const { title, category, priority, audience, postedBy, body } = await readJsonBody(req);
      if (!title || !body) return sendJson(res, 400, { error: "Title and message body are required." });
      store.notices.unshift({
        id: `NOT-${Date.now().toString().slice(-4)}`,
        title,
        category: category || "General",
        priority: priority || "Info",
        audience: audience || "All",
        postedBy: postedBy || "Administration",
        date: new Date().toISOString().slice(0, 10),
        body
      });
      saveStore(store);
      return sendJson(res, 201, getSafeState(store));
    }

    if (urlPath.startsWith("/api/notices/") && req.method === "DELETE") {
      const id = decodeURIComponent(urlPath.replace("/api/notices/", ""));
      store.notices = store.notices.filter((n) => n.id !== id);
      saveStore(store);
      return sendJson(res, 200, getSafeState(store));
    }

    if (urlPath === "/api/chatbot" && req.method === "POST") {
      const { userId, prompt } = await readJsonBody(req);
      const user = findUser(store, userId);
      const reply = generateChatbotReply(store, user, prompt);
      return sendJson(res, 200, { reply });
    }

    return sendJson(res, 404, { error: `Unknown endpoint: ${urlPath}` });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || "Internal server error" });
  }
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Campus Management Portal running at http://localhost:${PORT}`);
  });
}

module.exports = { server, createInitialData };
