import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";
const port = 3217,
  server = spawn(process.execPath, ["server.mjs"], {
    env: { ...process.env, DB: ":memory:", PORT: port },
    stdio: "inherit",
  });
async function api(role, data, ok = true) {
  const res = await fetch(
    "http://127.0.0.1:" + port + "/api/" + (data ? "action" : "state"),
    {
      headers: { "content-type": "application/json", "x-demo-role": role },
      method: data ? "POST" : "GET",
      body: JSON.stringify(data),
    },
  );
  const result = await res.json();
  assert.equal(res.ok, ok, result.error || JSON.stringify(data));
  return result;
}
try {
  await wait(450);
  for (let i = 0; i < 8; i++) assert.ok((await api(i)).roles[i]);
  const day = (await api(0)).today;
  const emp = {
    action: "employee",
    name: "Pilot employee",
    title: "Counsellor",
    department: "Visa",
    joined: day,
    basic: 35000,
    allowance: 5000,
  };
  await api(2, emp, false);
  const employee = (await api(3, emp)).employees.at(-1).id;
  const payroll = {
    action: "payroll",
    employee,
    period: day.slice(0, 7),
    due: day,
    bonus: 2000,
    deduction: 1000,
  };
  const { id, amount } = (await api(2, payroll)).costs.at(-1);
  assert.equal(amount, 41000);
  await api(2, payroll, false);
  const pay = { action: "pay", id, ref: "TEST1", method: "Bank" },
    approve = { action: "review", id, status: "Approved" };
  await api(2, pay, false);
  await api(2, approve, false);
  await api(0, approve);
  await api(2, pay);
  await api(2, pay, false);
  const expense = {
    action: "expense",
    category: "Utilities",
    description: "Water bill",
    vendor: "Water",
    due: day,
    amount: 800,
  };
  const bill = (await api(2, expense)).costs.at(-1).id;
  await api(0, { ...approve, id: bill, status: "Declined" });
  await api(2, { ...expense, id: bill, amount: 850 });
  await api(0, { ...approve, id: bill });
  await api(2, { ...pay, id: bill }, false);
  assert.equal(
    (await api(2, { ...pay, id: bill, ref: "TEST2" })).costs.at(-1).status,
    "Paid",
  );
  const leave = { action: "leave", kind: "Annual", start: day, finish: day };
  const lid = (await api(3, leave)).leaves.at(-1).id;
  await api(3, leave, false);
  await api(3, { action: "decide", status: "Approved", id: lid }, false);
  await api(1, { action: "decide", status: "Approved", id: lid });
  assert.equal((await api(7)).employees.length, 0);
  assert.ok((await api(4)).costs.every((x) => x.employee === 5));
  const invoice = (
    await api(2, {
      action: "invoice",
      student: 1,
      amount: 3000,
      due: day,
      service: "Course fees",
    })
  ).invoices.at(-1).id;
  const collect = {
    action: "collect",
    id: invoice,
    amount: 2000,
    ref: "ABC",
    method: "Cash",
  };
  await api(2, collect);
  await api(2, { ...collect, ref: "XYZ" }, false);
  assert.equal((await api(7)).invoices.at(-1).balance, 1000);
  await api(
    4,
    {
      action: "register",
      type: "student",
      entries: [
        { id: 1, status: "Present" },
        { id: 2, status: "Late" },
      ],
    },
    false,
  );
  assert.equal((await api(4)).attendance.length, 0);
  const issue = { action: "issue", book: 1, student: 1 };
  const free = (await api(6, issue)).issues.at(-1);
  assert.equal(free.invoice, null);
  await api(6, { action: "return", id: free.id });
  const repeat = (await api(6, issue)).issues.at(-1);
  assert.ok(repeat.invoice);
  assert.equal((await api(7)).invoices.at(-1).amount, 500);
  assert.equal(
    (await api(6, { ...issue, book: 2 })).issues.at(-1).invoice,
    null,
  );
  await api(7, issue, false);
  const room = (
    await api(9, {
      action: "room",
      capacity: 2,
      name: "A",
      facilities: "Wi-Fi",
      fee: 6500,
    })
  ).rooms.at(-1).id;
  const stay = { action: "allocate", room, seat: 1, student: 1 };
  const resident = (await api(9, stay)).stays.at(-1);
  await api(9, { ...stay, student: 2 }, false);
  await api(
    9,
    { action: "rent", id: resident.id, period: day.slice(0, 7) },
    false,
  );
  assert.equal((await api(8)).invoices.at(-1).amount, 6500);
  const lesson = {
    action: "lesson",
    batch: 1,
    kind: "Assignment",
    subject: "Kanji",
    day,
    title: "Write your name",
  };
  const assignment = (await api(4, lesson)).lessons.at(-1);
  await api(4, { ...lesson, batch: 2 }, false);
  await api(7, { action: "submit", id: assignment.id, answer: "Sample" });
  assert.equal((await api(4)).submissions.length, 1);
  const login = { username: "student02", password: "Test student pass" };
  await api(6, { action: "account", ...login, role: 7, student: 2 });
  const res = await fetch("http://127.0.0.1:" + port + "/api/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(login),
  });
  assert.equal(res.status, 200);
  const cookie = res.headers.get("set-cookie").split(";")[0];
  const own = await (
    await fetch("http://127.0.0.1:" + port + "/api/state", {
      headers: { cookie, "x-demo-role": 0 },
    })
  ).json();
  assert.equal(own.students.length, 1);
  assert.equal(own.students[0].id, 2);
  assert.equal(own.employees.length, 0);
  assert.equal(own.submissions.length, 0);
  console.log("Passed library, hostel, assignment and linked account checks");
  console.log(
    "Passed role, payroll, expense, leave, billing and rollback checks",
  );
} finally {
  server.kill();
}
