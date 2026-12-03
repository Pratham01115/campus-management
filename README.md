# CampusSphere — College Campus Management System

A full-stack College Campus Management Website featuring **Sign Up & Sign In** for **Students, Faculty, and Admin**, interactive role-based dashboards, **12 preloaded students**, **5 preloaded faculty**, **2 admins**, an **AI Chatbot (`CampusGenie AI`)**, and a **Java OOP domain architecture**.

## Project Structure

- `java-src/com/campus/` — Pure Java 17+ OOP implementation:
  - `model/Authenticatable.java`, `model/Reportable.java` (Interfaces)
  - `model/User.java` (Abstract base class demonstrating Abstraction & Encapsulation)
  - `model/Student.java`, `model/Faculty.java`, `model/Admin.java` (Inheritance & Polymorphism)
  - `model/AttendanceRecord.java`, `model/FeeAccount.java`, `model/TechnicalCompetency.java`, `model/Quiz.java`, `model/BusRoute.java`, `model/CampusEvent.java`, `model/Notice.java`
  - `service/CampusService.java`, `service/ChatbotEngine.java`
  - `server/CampusHttpServer.java` (Embedded `com.sun.net.httpserver.HttpServer`)
  - `Main.java` (Includes `--verify` OOP demonstration mode)
- `server.js` — Zero-dependency Node.js runtime mirror with JSON file persistence (`data/campus-data.json`)
- `web/` — Responsive frontend (`index.html`, `styles.css`, `app.js`)

## Demo Credentials

- **Student**: `aarav@campus.edu` / `pass123` (12 seeded students total)
- **Faculty**: `kavita@campus.edu` / `pass123` (5 seeded faculty total)
- **Admin**: `admin@campus.edu` / `admin123` (2 seeded admins total)

## How to Run

### Option 1: Node.js (Runs Immediately)
```bash
node server.js
```
Then open `http://localhost:8080` in your browser (or double-click `run-node.bat`).

### Option 2: Pure Java OOP Server (Requires JDK 17+)
Double-click `run-java.bat` or run:
```bash
javac -d out java-src/com/campus/model/*.java java-src/com/campus/service/*.java java-src/com/campus/server/*.java java-src/com/campus/Main.java
java -cp out com.campus.Main --verify
java -cp out com.campus.Main
```
