import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync(process.env.DB || "academy.sqlite");
db.exec(readFileSync("schema.sql", "utf8"));
const all = (sql, ...p) => db.prepare(sql).all(...p),
  one = (sql, ...p) => all(sql, ...p)[0],
  run = (sql, ...p) => db.prepare(sql).run(...p);
const insert = (tbl, obj) =>
  run(
    "INSERT INTO " +
      tbl +
      " (" +
      Object.keys(obj) +
      ") VALUES (" +
      Object.keys(obj).map(() => "?") +
      ")",
    ...Object.values(obj),
  ).lastInsertRowid;
const today = () => new Date(Date.now() + 21600000).toISOString().slice(0, 10);
const roles = [
  "Managing Director",
  "Director",
  "Accountant",
  "HR Manager",
  "Teacher",
  "Employee",
  "Administrator",
  "Student",
  "Guardian",
  "Front Desk",
  "Transport Manager",
];
const services = [
    "Course fees",
    "Visa processing",
    "Residential fees",
    "Other services",
    "Library fees",
  ],
  categories = [
    "Rent",
    "Utilities",
    "Marketing",
    "Teaching materials",
    "Transport",
    "Office supplies",
    "Maintenance",
    "Other",
  ];
const stages = [
  "Documents",
  "School review",
  "COE pending",
  "Visa filed",
  "Approved",
  "Refused",
  "Withdrawn",
];
if (!one("SELECT id FROM employees")) {
  db.exec("BEGIN");
  const names = [
    "Farhan Ahmed",
    "Nusrat Karim",
    "Rafi Islam",
    "Maliha Hasan",
    "Sadia Rahman",
    "Anik Roy",
    "Tanvir Ali",
    "Mira Khan",
    "Afsana Noor",
    "Reza Ahmed",
    "Jannat Akter",
    "Sami Haque",
  ];
  names.forEach((name, i) =>
    insert("employees", {
      name,
      title:
        i === 5
          ? "Visa Officer"
          : roles[i] && i < 7
            ? roles[i]
            : ["Instructor", "Counsellor", "Office Assistant"][i % 3],
      department: [
        "Management",
        "Management",
        "Finance",
        "People",
        "Academic",
        "Visa",
        "Operations",
        "Academic",
        "Visa",
        "Operations",
        "Academic",
        "Operations",
      ][i],
      phone: "",
      joined: "2024-01-01",
      basic: [
        65000, 50000, 32000, 38000, 35000, 28000, 25000, 33000, 26000, 18000,
        32000, 20000,
      ][i],
      allowance: 3000,
    }),
  );
  ["JLPT N5", "JLPT N4", "JFT Basic"].forEach((name, i) =>
    insert("batches", {
      name,
      teacher: [5, 8, 11][i],
      schedule: ["Sun–Thu · 9 AM", "Sun–Thu · 2 PM", "Fri–Sat · 10 AM"][i],
    }),
  );
  [
    "Ayesha Rahman",
    "Nabil Hasan",
    "Tania Islam",
    "Arif Chowdhury",
    "Mehedi Khan",
    "Nadia Alam",
    "Shuvo Roy",
    "Riya Das",
    "Amin Akter",
    "Safa Ahmed",
    "Rahat Saha",
    "Nisha Karim",
    "Adnan Zaman",
    "Raisa Ali",
    "Imran Hossain",
    "Tuhin Rana",
  ].forEach((name, i) => {
    insert("students", { name, phone: "", batch: (i % 3) + 1, score: 76 + i });
    if (i < 8)
      insert("cases", {
        student: i + 1,
        destination: "Japan",
        intake: "2027-04",
        stage: stages[i % 5],
      });
  });
  const month = today().slice(0, 7);
  for (let m = 0; m < 6; m++) {
    const period = new Date(
        Date.UTC(+month.slice(0, 4), +month.slice(5) - 6 + m, 1),
      )
        .toISOString()
        .slice(0, 7),
      day = period + "-01";
    for (let j = 1; j <= 16; j++) {
      const service = services[j % 4 === 0 ? 1 : 0],
        amount =
          (service === services[0] ? 22000 : 75000) +
          [0, 4000, 2000, 7500, 5500, 9500][m];
      const invoice = insert("invoices", {
        student: j,
        service,
        amount,
        due: period + "-10",
      });
      insert("receipts", {
        invoice,
        amount: m === 5 && j < 6 ? 10000 : amount,
        day,
        method: "Bank",
        ref: "DEP-" + invoice,
      });
    }
    for (const e of all("SELECT * FROM employees")) {
      const paid = m < 5 || e.id <= 8;
      insert("costs", {
        employee: e.id,
        period,
        basic: e.basic,
        allowance: e.allowance,
        bonus: 0,
        deduction: 0,
        amount: e.basic + e.allowance,
        description: "Monthly salary",
        category: "Payroll",
        due: day,
        status: paid ? "Paid" : e.id === 9 ? "Approved" : "Pending",
        paid: paid ? day : null,
        method: paid ? "Bank" : null,
        ref: paid ? "SAL-" + period + e.id : null,
      });
    }
    [
      "Campus lease",
      "Power & internet",
      "Admissions campaign",
      "Class books",
      "Staff travel",
      "Printer supplies",
    ].forEach((description, j) =>
      insert("costs", {
        description,
        vendor: [
          "City Properties",
          "Utility office",
          "Motion Media",
          "Japan Books",
          "Travel desk",
          "Paper House",
        ][j],
        category: categories[j],
        due: day,
        amount: [98000, 22500, 48000, 31000, 11500, 8500][j] + m * 500,
        status: "Paid",
        paid: day,
        method: "Bank",
        ref: "EXP-" + period + j,
      }),
    );
  }
  insert("costs", {
    description: "Projector repair",
    category: "Maintenance",
    vendor: "Tech Care",
    amount: 6500,
    due: today(),
  });
  insert("leaves", {
    employee: 5,
    kind: "Annual",
    start: today(),
    finish: today(),
  });
  db.exec("COMMIT");
}
const sessions = new Map();
const secret = (password, salt = randomBytes(16).toString("hex")) =>
  salt + ":" + scryptSync(password, salt, 64).toString("hex");
function extensions(r, me, child, students, employees, batches) {
  const admin = [0, 6].includes(r),
    ops = [0, 1, 6, 9].includes(r),
    family = [7, 8].includes(r),
    access = ops || family;
  const scoped = (sql) =>
    access
      ? all(
          sql + (family ? " WHERE student=?" : ""),
          ...(family ? [child] : []),
        )
      : [];
  const lessons = all("SELECT * FROM learning").filter((x) =>
    batches.some((b) => b.id === x.batch),
  );
  const cfg = one("SELECT * FROM settings");
  if (!admin) delete cfg.device;
  return {
    me,
    child,
    cfg,
    accounts: admin
      ? all("SELECT id,username,role,employee,student,enabled FROM accounts")
      : [],
    staff:
      admin || r === 1
        ? all("SELECT id,name FROM employees WHERE active=1")
        : [],
    books:
      access || r === 4
        ? all(
            "SELECT b.*,(copies-(SELECT count(*) FROM issues WHERE book=b.id AND returned IS NULL)) available FROM books b",
          )
        : [],
    issues: scoped("SELECT * FROM issues"),
    rooms: ops
      ? all("SELECT * FROM rooms")
      : family
        ? all(
            "SELECT * FROM rooms WHERE id IN (SELECT room FROM stays WHERE student=?)",
            child,
          )
        : [],
    stays: scoped("SELECT * FROM stays"),
    lessons,
    submissions: all("SELECT * FROM submissions").filter(
      (x) =>
        lessons.some((l) => l.id === x.lesson) &&
        students.some((t) => t.id === x.student),
    ),
    notices: all(
      "SELECT * FROM notices WHERE kind!='Feedback' OR ? OR student=? ORDER BY day DESC,id DESC",
      Number(ops),
      r === 8 ? child : 0,
    ),
    routes: admin || r === 10 ? all("SELECT * FROM routes") : [],
    history: all("SELECT * FROM attendance ORDER BY day DESC").filter((a) =>
      a.employee
        ? employees.some((x) => x.id === a.employee) && r !== 2
        : students.some((x) => x.id === a.student) && r !== 2,
    ),
  };
}
function extendAction(ctx) {
  const { r, d, me, child, role, str, num, date, choice, id, write } = ctx;
  const ops = () => role(0, 1, 6, 9);
  const link = () => {
    const v = str("url", true);
    check(!v || /^https:\/\/[^\s]+$/i.test(v), "Use an HTTPS link");
    return v;
  };
  const invoice = (student, service, amount, due) =>
    insert("invoices", { student, service, amount, due });
  const teacher = (batch) => {
    role(0, 1, 4, 6);
    if (r === 4)
      check(
        one("SELECT id FROM batches WHERE id=? AND teacher=?", batch, me),
        "Outside assigned class",
      );
  };
  switch (d.action) {
    case "account": {
      role(0, 6);
      const k = num("role", 0, roles.length - 1),
        family = [7, 8].includes(k);
      check(
        r === 0 || k !== 0,
        "Only the managing director can grant this role",
      );
      check(str("password").length >= 10, "Use at least ten characters");
      return insert("accounts", {
        role: k,
        username: str("username").toLowerCase(),
        student: family ? num("student") : null,
        employee: family ? null : num("employee"),
        hash: secret(str("password")),
      });
    }
    case "toggle":
      role(0, 6);
      check(
        run(
          "UPDATE accounts SET enabled=1-enabled WHERE id=? AND (role<>0 OR ?=0)",
          id,
          r,
        ).changes,
      );
      return id;
    case "settings": {
      role(0, 6);
      check(/^#[0-9a-f]{6}$/i.test(d.accent));
      run(
        "UPDATE settings SET academy=?,contact=?,address=?,pass=?,device=?,payment=?,email=?,accent=?,expiry=?",
        str("academy"),
        str("contact", true),
        str("address", true),
        num("pass", 1, 100),
        str("device", true),
        str("payment", true),
        str("email", true),
        d.accent,
        d.expiry ? date("expiry") : "",
      );
      return 1;
    }
    case "batch":
      role(0, 1, 6);
      return write("batches", {
        name: str("name"),
        teacher: num("teacher"),
        schedule: str("schedule"),
      });
    case "lesson":
      teacher(num("batch"));
      return insert("learning", {
        batch: num("batch"),
        subject: str("subject"),
        kind: choice("kind", [
          "Syllabus",
          "Study material",
          "Live class",
          "Assignment",
          "Exam",
        ]),
        day: date("day"),
        title: str("title"),
        url: link(),
      });
    case "submit":
      role(7);
      check(
        one(
          "SELECT l.id FROM learning l JOIN students t ON t.batch=l.batch WHERE l.id=? AND t.id=? AND l.kind='Assignment' AND l.day>=?",
          id,
          child,
          today(),
        ),
        "Assignment unavailable or closed",
      );
      return insert("submissions", {
        lesson: id,
        student: child,
        answer: str("answer"),
        day: today(),
      });
    case "notice":
      role(0, 1, 6, 8, 9);
      return insert("notices", {
        kind: r === 8 ? "Feedback" : choice("kind", ["Notice", "Holiday"]),
        title: str("title"),
        day: r === 8 ? today() : date("day"),
        body: str("body"),
        student: r === 8 ? child : null,
      });
    case "route":
      role(0, 6, 10);
      return write("routes", {
        name: str("name"),
        driver: str("driver"),
        vehicle: str("vehicle"),
        schedule: str("schedule"),
      });
    case "book":
      ops();
      return insert("books", {
        title: str("title"),
        level: choice("level", ["N5", "N4", "N3", "N2", "N1", "Other"]),
        copies: num("copies"),
        fee: num("fee"),
        url: link(),
      });
    case "issue": {
      ops();
      const student = num("student"),
        book = num("book"),
        b = one("SELECT * FROM books WHERE id=?", book);
      check(
        b &&
          one(
            "SELECT count(*) n FROM issues WHERE book=? AND returned IS NULL",
            book,
          ).n < b.copies,
        "No copies available",
      );
      const free =
        ["N5", "N4"].includes(b.level) &&
        !one(
          "SELECT i.id FROM issues i JOIN books b ON i.book=b.id WHERE student=? AND b.level=?",
          student,
          b.level,
        );
      return insert("issues", {
        student,
        book,
        issued: today(),
        invoice: free ? null : invoice(student, "Library fees", b.fee, today()),
      });
    }
    case "return":
      ops();
      check(
        run(
          "UPDATE issues SET returned=? WHERE id=? AND returned IS NULL",
          today(),
          id,
        ).changes,
        "Already returned",
      );
      return id;
    case "room":
      ops();
      return insert("rooms", {
        name: str("name"),
        facilities: str("facilities"),
        capacity: num("capacity", 1, 500),
        fee: num("fee"),
      });
    case "allocate":
    case "rent": {
      ops();
      let stay = id;
      if (d.action === "allocate") {
        const room = num("room"),
          seat = num("seat");
        check(
          one("SELECT id FROM rooms WHERE id=? AND capacity>=?", room, seat),
          "Invalid seat",
        );
        check(
          !one(
            "SELECT id FROM stays WHERE finish IS NULL AND ((room=? AND seat=?) OR student=?)",
            room,
            seat,
            num("student"),
          ),
          "Seat or student already allocated",
        );
        stay = insert("stays", {
          room,
          seat,
          student: num("student"),
          start: today(),
        });
      }
      const x = one(
        "SELECT s.*,r.fee FROM stays s JOIN rooms r ON r.id=s.room WHERE s.id=? AND finish IS NULL",
        stay,
      );
      const period =
        d.action === "allocate" ? today().slice(0, 7) : str("period");
      check(
        x &&
          /^\d{4}-(0[1-9]|1[012])$/.test(period) &&
          period >= x.start.slice(0, 7),
        "Invalid billing period",
      );
      check(
        !one(
          "SELECT stay FROM hostel_bills WHERE stay=? AND period=?",
          stay,
          period,
        ),
        "Month already billed",
      );
      insert("hostel_bills", {
        stay,
        period,
        invoice: invoice(x.student, "Residential fees", x.fee, period + "-28"),
      });
      return stay;
    }
    case "vacate":
      ops();
      check(
        run(
          "UPDATE stays SET finish=? WHERE id=? AND finish IS NULL",
          today(),
          id,
        ).changes,
      );
      return id;
    default:
      throw Error("Unknown action");
  }
}
function state(r, me = r + 1, child = 1) {
  const family = [7, 8].includes(r),
    finance = r < 3,
    hr = [0, 3].includes(r),
    academic = [0, 1, 6, 9].includes(r);
  const employees =
    hr || r === 2
      ? all("SELECT * FROM employees")
      : all("SELECT * FROM employees WHERE id=?", me);
  const students =
    academic || r === 2
      ? all("SELECT * FROM students")
      : r === 4
        ? all(
            "SELECT * FROM students WHERE batch IN (SELECT id FROM batches WHERE teacher=?) AND active=1",
            me,
          )
        : family
          ? all("SELECT * FROM students WHERE id=?", child)
          : [];
  if (r === 2) students.forEach((s) => delete s.score);
  const batches = academic
    ? all("SELECT * FROM batches")
    : r === 4
      ? all("SELECT * FROM batches WHERE teacher=?", me)
      : family
        ? all(
            "SELECT * FROM batches WHERE id=(SELECT batch FROM students WHERE id=?)",
            child,
          )
        : [];
  const staffRows = family ? [] : employees;
  for (const [key, rows] of [
    ["student", students],
    ["employee", staffRows],
  ]) {
    if (r !== 2)
      for (const x of rows)
        Object.assign(
          x,
          one(
            "SELECT photo,blood,emergency FROM profiles WHERE " + key + "=?",
            x.id,
          ),
        );
  }
  return {
    ...extensions(r, me, child, students, staffRows, batches),
    roles,
    services,
    categories,
    stages,
    today: today(),
    employees: family ? [] : employees,
    students,
    batches,
    cases: academic
      ? all("SELECT * FROM cases")
      : family
        ? all("SELECT * FROM cases WHERE student=?", child)
        : [],
    leaves: family
      ? []
      : hr || r === 1
        ? all(
            "SELECT l.*,e.name FROM leaves l JOIN employees e ON l.employee=e.id",
          )
        : all("SELECT * FROM leaves WHERE employee=?", me),
    attendance: all("SELECT * FROM attendance WHERE day=?", today()).filter(
      (a) =>
        a.employee
          ? hr || (a.employee === me && !family)
          : r !== 2 && students.some((s) => s.id === a.student),
    ),
    invoices: finance
      ? all("SELECT * FROM ledger")
      : family
        ? all("SELECT * FROM ledger WHERE student=?", child)
        : [],
    receipts: finance
      ? all("SELECT * FROM receipts")
      : family
        ? all(
            "SELECT * FROM receipts WHERE invoice IN (SELECT id FROM invoices WHERE student=?)",
            child,
          )
        : [],
    costs:
      r === 0 || r === 2
        ? all("SELECT * FROM costs")
        : r === 1
          ? all(
              "SELECT * FROM costs WHERE employee IS NULL OR employee=? UNION ALL SELECT -id,NULL,NULL,NULL,NULL,NULL,NULL,NULL,category,description,amount,due,status,paid,NULL,NULL FROM costs WHERE employee IS NOT NULL AND employee<>?",
              me,
              me,
            )
          : family
            ? []
            : all("SELECT * FROM costs WHERE employee=?", me),
    audit: r === 0 ? all("SELECT * FROM audit ORDER BY id DESC LIMIT 150") : [],
  };
}
const check = (ok, msg = "Invalid entry") => {
  if (!ok) throw Error(msg);
};
function act(r, d, me = r + 1, child = 1, actor = roles[r]) {
  const role = (...ids) => check(ids.includes(r), "Access denied"),
    str = (k, optional = false) => {
      let x = String(d[k] ?? "").trim();
      check((optional || x) && x.length <= 140, "Check " + k);
      return x;
    },
    num = (k, min = 1, max = 99999999) => {
      let n = Number(d[k]);
      check(Number.isSafeInteger(n) && n >= min && n <= max, "Check " + k);
      return n;
    },
    date = (k) => {
      const v = str(k);
      check(
        /^\d{4}-\d\d-\d\d$/.test(v) &&
          !isNaN(Date.parse(v)) &&
          new Date(v).toISOString().startsWith(v),
        "Check date",
      );
      return v;
    },
    choice = (k, list) => {
      let x = str(k);
      check(list.includes(x));
      return x;
    },
    payment = () => ({
      ref: str("ref"),
      method: choice("method", ["Bank", "Cash", "Mobile"]),
    }),
    write = (table, obj) => {
      if (!id) return insert(table, obj);
      check(
        run(
          "UPDATE " +
            table +
            " SET " +
            Object.keys(obj).map((k) => k + "=?") +
            " WHERE id=?",
          ...Object.values(obj),
          id,
        ).changes,
      );
      return id;
    };
  let id = d.id ? num("id") : 0;
  switch (d.action) {
    case "employee": {
      role(3, 0);
      const joined = date("joined");
      id = write("employees", {
        name: str("name"),
        title: str("title"),
        department: str("department"),
        phone: str("phone", true),
        joined,
        basic: num("basic"),
        allowance: num("allowance", 0),
      });
      break;
    }
    case "employment":
      role(3, 0);
      check(id > 7, "Demo accounts must remain active");
      check(run("UPDATE employees SET active=1-active WHERE id=?", id).changes);
      break;
    case "leave": {
      role(0, 1, 2, 3, 4, 5, 6, 9, 10);
      const start = date("start"),
        finish = date("finish");
      check(finish >= start, "End precedes start");
      check(
        !one(
          "SELECT id FROM leaves WHERE employee=? AND status!='Declined' AND start<=? AND finish>=?",
          me,
          finish,
          start,
        ),
        "Time off already requested",
      );
      id = insert("leaves", {
        employee: me,
        kind: choice("kind", ["Annual", "Sick", "Unpaid"]),
        start,
        finish,
      });
      break;
    }
    case "decide":
      role(0, 1, 3);
      check(
        run(
          "UPDATE leaves SET status=? WHERE id=? AND employee<>? AND status='Pending'",
          choice("status", ["Approved", "Declined"]),
          id,
          me,
        ).changes,
        "Request cannot be changed",
      );
      break;
    case "payroll":
    case "expense": {
      role(2);
      if (id)
        check(
          one(
            "SELECT id FROM costs WHERE id=? AND status='Declined' AND (employee IS NULL)=?",
            id,
            Number(d.action === "expense"),
          ),
          "Only declined items can be edited",
        );
      const due = date("due");
      if (d.action === "expense")
        id = write("costs", {
          due,
          category: choice("category", categories),
          vendor: str("vendor"),
          amount: num("amount"),
          description: str("description"),
          status: "Pending",
        });
      else {
        const employee = num("employee"),
          period = str("period"),
          e = one("SELECT * FROM employees WHERE id=? AND active=1", employee);
        check(
          e &&
            /^\d{4}-(0[1-9]|1[012])$/.test(period) &&
            period >= e.joined.slice(0, 7),
          "Check employment dates",
        );
        const bonus = num("bonus", 0),
          deduction = num("deduction", 0),
          amount = e.basic + e.allowance + bonus - deduction;
        check(amount > 0, "Net salary must be positive");
        check(
          !one(
            "SELECT id FROM costs WHERE employee=? AND period=? AND id<>?",
            employee,
            period,
            id,
          ),
          "Salary already prepared for this month",
        );
        id = write("costs", {
          due,
          employee,
          period,
          basic: e.basic,
          allowance: e.allowance,
          bonus,
          deduction,
          amount,
          description: "Monthly salary",
          category: "Payroll",
          status: "Pending",
        });
      }
      break;
    }
    case "review":
      role(0);
      check(
        run(
          "UPDATE costs SET status=? WHERE id=? AND status='Pending'",
          choice("status", ["Approved", "Declined"]),
          id,
        ).changes,
        "Already reviewed",
      );
      break;
    case "pay":
      role(2);
      {
        const { method, ref } = payment();
        check(
          run(
            "UPDATE costs SET status='Paid',paid=?,method=?,ref=? WHERE id=? AND status='Approved'",
            today(),
            method,
            ref,
            id,
          ).changes,
          "Approval required or already paid",
        );
        break;
      }
    case "student":
      role(0, 1, 6, 9);
      id = write("students", {
        name: str("name"),
        phone: str("phone", true),
        batch: d.batch ? num("batch") : null,
      });
      break;
    case "case":
      role(0, 1, 6, 9);
      id = write("cases", {
        student: num("student"),
        destination: str("destination"),
        intake: str("intake"),
        stage: choice("stage", stages),
      });
      break;
    case "invoice":
      role(2);
      id = insert("invoices", {
        student: num("student"),
        amount: num("amount"),
        due: date("due"),
        service: choice("service", services),
      });
      break;
    case "collect": {
      role(2);
      let amount = num("amount");
      check(
        one("SELECT balance FROM ledger WHERE id=?", id)?.balance >= amount,
        "Payment exceeds balance",
      );
      id = insert("receipts", {
        invoice: id,
        amount,
        day: today(),
        ...payment(),
      });
      break;
    }
    case "register": {
      const staff = d.type === "employee";
      if (staff) role(0, 3);
      else role(0, 1, 4, 6);
      const type = staff ? "employee" : "student";
      for (const entry of d.entries) {
        const member = Number(entry.id);
        check(Number.isSafeInteger(member));
        if (r === 4)
          check(
            one(
              "SELECT s.id FROM students s JOIN batches b ON b.id=s.batch WHERE s.id=? AND b.teacher=?",
              member,
              me,
            ),
            "Outside assigned class",
          );
        check(["Present", "Late", "Absent", "Excused"].includes(entry.status));
        run(
          "INSERT INTO attendance(" +
            type +
            ",day,status) VALUES(?,?,?) ON CONFLICT(" +
            type +
            ",day) DO UPDATE SET status=excluded.status",
          member,
          today(),
          entry.status,
        );
      }
      break;
    }
    case "score":
      role(4);
      check(
        run(
          "UPDATE students SET score=? WHERE id=? AND batch IN (SELECT id FROM batches WHERE teacher=?)",
          num("score", 0, 100),
          id,
          me,
        ).changes,
      );
      break;
    default:
      id = extendAction({
        r,
        d,
        me,
        child,
        role,
        str,
        num,
        date,
        choice,
        id,
        write,
      });
  }
  if (["employee", "student"].includes(d.action) && "blood" in d) {
    const k = d.action;
    const photo =
      d.photo ||
      one("SELECT photo FROM profiles WHERE " + k + "=?", id)?.photo ||
      "";
    check(
      !photo ||
        (/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(photo) &&
          photo.length < 250000),
      "Invalid photo",
    );
    run(
      "INSERT INTO profiles(" +
        k +
        ",photo,blood,emergency) VALUES(?,?,?,?) ON CONFLICT(" +
        k +
        ") DO UPDATE SET photo=excluded.photo,blood=excluded.blood,emergency=excluded.emergency",
      id,
      photo,
      str("blood", true),
      str("emergency", true),
    );
  }
  insert("audit", {
    actor,
    action: d.action + (d.status ? " · " + d.status : ""),
    target: id,
  });
  return id;
}
createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const files = {
    "/": ["index.html", "text/html"],
    "/app.js": ["app.js", "text/javascript"],
    "/style.css": ["style.css", "text/css"],
    "/logo.png": ["logo.png", "image/png"],
  };
  if (Object.hasOwn(files, req.url)) {
    const [file, type] = files[req.url];
    res.setHeader("Content-Type", type);
    return res.end(readFileSync("public/" + file));
  }
  res.setHeader("Content-Type", "application/json");
  try {
    const token = req.headers.cookie?.match(/(?:^|; *)pa=([0-9a-f]+)/)?.[1];
    const session = sessions.get(token);
    const post = req.method === "POST";
    let d;
    if (post) {
      check(req.headers["content-type"] === "application/json");
      let body = "";
      req.setEncoding("utf8");
      for await (const part of req) {
        body += part;
        check(body.length < 300000);
      }
      d = JSON.parse(body);
    }
    if (post && req.url === "/api/logout") {
      sessions.delete(token);
      res.setHeader(
        "Set-Cookie",
        "pa=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict",
      );
      return res.end("{}");
    }
    if (post && req.url === "/api/login") {
      const u = one(
        "SELECT * FROM accounts WHERE username=? AND enabled=1",
        String(d.username).trim().toLowerCase(),
      );
      check(
        u &&
          timingSafeEqual(
            Buffer.from(secret(String(d.password), u.hash.split(":")[0])),
            Buffer.from(u.hash),
          ),
        "Invalid credentials",
      );
      const key = randomBytes(32).toString("hex");
      sessions.delete(token);
      sessions.set(key, { uid: u.id, until: Date.now() + 28800000 });
      res.setHeader(
        "Set-Cookie",
        "pa=" +
          key +
          "; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800" +
          (req.headers["x-forwarded-proto"] === "https" ? "; Secure" : ""),
      );
      return res.end("{}");
    }
    const account =
      session && session.until > Date.now()
        ? one("SELECT * FROM accounts WHERE id=? AND enabled=1", session.uid)
        : null;
    if (!account && (token || process.env.DEMO === "off")) {
      res.statusCode = 401;
      return res.end('{"error":"Sign in required"}');
    }
    const r = account?.role ?? Number(req.headers["x-demo-role"]);
    check(Number.isInteger(r) && roles[r]);
    const me = account?.employee ?? r + 1,
      child = account?.student ?? 1;
    if (account?.employee)
      check(
        one("SELECT id FROM employees WHERE id=? AND active=1", me),
        "Employment inactive",
      );
    let saved;
    if (req.url === "/api/action" && post) {
      db.exec("BEGIN IMMEDIATE");
      try {
        saved = act(r, d, me, child, account?.username);
        db.exec("COMMIT");
      } catch (err) {
        db.exec("ROLLBACK");
        throw err;
      }
    } else check(req.url === "/api/state" && !post);
    res.end(
      JSON.stringify({
        ...state(r, me, child),
        saved,
        role: r,
        login: account?.username,
      }),
    );
  } catch (e) {
    res.statusCode = 400;
    res.end(
      JSON.stringify({
        error: e.message.includes("UNIQUE")
          ? "Reference already used"
          : e.message,
      }),
    );
  }
}).listen(Number(process.env.PORT || 3000), "0.0.0.0");
