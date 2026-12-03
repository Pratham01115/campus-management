const assert = require("assert");
const { server } = require("./server");

async function runTests() {
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;

  try {
    // 1. Check health and seeded counts (>= 10 students, >= 4 faculty)
    const health = await (await fetch(`${base}/api/health`)).json();
    assert.strictEqual(health.ok, true);
    assert(health.students >= 10, `Expected >= 10 students, got ${health.students}`);
    assert(health.faculty >= 4, `Expected >= 4 faculty, got ${health.faculty}`);

    // 2. Check static index.html & app.js serving
    const htmlRes = await fetch(`${base}/`);
    assert.strictEqual(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert(html.includes("CampusSphere"));

    // 3. Test Signup + Login for Student
    const signupRes = await fetch(`${base}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        role: "student",
        name: "Test Student",
        email: "test.student@campus.edu",
        password: "secret",
        department: "CSE",
        rollNo: "24CS999",
        semester: "4",
        busRouteId: "BUS-R1"
      })
    });
    assert.strictEqual(signupRes.status, 201);
    const signupJson = await signupRes.json();
    assert.strictEqual(signupJson.user.role, "student");

    const loginRes = await fetch(`${base}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "test.student@campus.edu", password: "secret", role: "student" })
    });
    assert.strictEqual(loginRes.status, 200);

    // 4. Test Faculty Login & Attendance Taking
    const facLogin = await (
      await fetch(`${base}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "kavita@campus.edu", password: "pass123", role: "faculty" })
      })
    ).json();
    assert.strictEqual(facLogin.user.role, "faculty");

    const attRes = await fetch(`${base}/api/attendance/mark`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject: "Java OOP",
        date: "2026-12-02",
        records: [{ studentId: "STU-01", present: true }]
      })
    });
    assert.strictEqual(attRes.status, 200);

    // 5. Test Quiz Submission
    const quizRes = await (
      await fetch(`${base}/api/quizzes/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId: "QUIZ-1", studentId: "STU-01", answers: [0, 1, 1, 0] })
      })
    ).json();
    assert.strictEqual(quizRes.attempt.score, 4);

    // 6. Test Fee Payment
    const feeRes = await (
      await fetch(`${base}/api/fees/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: "STU-01", amount: 1000, method: "UPI" })
      })
    ).json();
    assert.strictEqual(feeRes.receipt.amount, 1000);

    // 7. Test Chatbot
    const botRes = await (
      await fetch(`${base}/api/chatbot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: "STU-01", prompt: "What is my attendance and Java OOP?" })
      })
    ).json();
    assert(botRes.reply.length > 20);

    // 8. Reset store back to clean seeded state
    const resetRes = await fetch(`${base}/api/reset`, { method: "POST" });
    assert.strictEqual(resetRes.status, 200);

    console.log("ALL_E2E_TESTS_PASSED");
  } finally {
    server.close();
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
