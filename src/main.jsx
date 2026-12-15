import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Sheet, SheetContent, SheetTitle } from "./ui/sheet";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback } from "./ui/avatar";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "./ui/select";
import {
  Table,
  TableBody,
  TableHeader,
  TableHead,
  TableRow,
  TableCell,
} from "./ui/table";
import {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  Globe2,
  Users,
  CalendarCheck,
  CalendarClock,
  ReceiptText,
  Wallet,
  HandCoins,
  ChartNoAxesCombined,
  UserRound,
  History,
  Search,
  ChevronRight,
  ChevronDown,
  PanelLeft,
  Bell,
  CalendarDays,
  Plus,
  Printer,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  ArrowRight,
  Check,
  ChevronsUpDown,
  ShieldCheck,
  Building2,
  ArrowDownLeft,
  BriefcaseBusiness,
  CircleDollarSign,
  Ellipsis,
  Landmark,
  FileClock,
  Menu,
} from "lucide-react";
const groups = {
  Overview: ["Dashboard"],
  Academics: ["Students", "Classes", "Visa cases"],
  "People & HR": ["Employees", "Attendance", "Leave"],
  Finance: ["Billing", "Payroll", "Expenses", "Reports"],
  Personal: ["My workspace", "Audit"],
};
const allowed = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  [0, 1, 2, 3, 6, 7, 9, 10, 11],
  [0, 7, 8, 9, 10, 11],
  [4, 5, 6, 11],
  [2, 11],
  [11],
  [1, 2, 3, 11],
  [11],
];
groups["Campus"] = ["Library", "Hostel", "Learning", "Notices"];
groups["Administration"] = ["Settings", "Users", "Record reports", "Transport"];
allowed.push([11], [1, 3, 11], [20, 11]);
for (const [i, ids] of [
  [0, [13, 14, 15, 16, 17, 18, 19, 20]],
  [1, [13, 14, 15, 16, 19]],
  [2, [16]],
  [3, [16, 19]],
  [4, [15, 13, 16, 19]],
  [5, [16]],
  [6, [13, 14, 15, 16, 17, 18, 19, 20]],
  [7, [15, 13, 14, 16]],
  [8, [15, 13, 14, 16]],
  [9, [13, 14, 16, 19]],
  [10, [16]],
])
  allowed[i].push(...ids);
import {
  Library,
  Hotel,
  NotebookText,
  Megaphone,
  Settings,
  UserCog,
  ClipboardList,
  Bus,
} from "lucide-react";
const months = (s) =>
  Array.from({ length: 18 }, (_, i) =>
    new Date(Date.UTC(+s.today.slice(0, 4), +s.today.slice(5, 7) - 1 - i, 1))
      .toISOString()
      .slice(0, 7),
  );
const monthName = (m, short = false) =>
  new Date(m + "-01T12:00Z").toLocaleString("en", {
    month: short ? "short" : "long",
    year: short ? undefined : "numeric",
    timeZone: "UTC",
  });
const pages = Object.values(groups).flat(),
  icons = [
    LayoutDashboard,
    GraduationCap,
    BookOpen,
    Globe2,
    Users,
    CalendarCheck,
    CalendarClock,
    ReceiptText,
    Wallet,
    HandCoins,
    ChartNoAxesCombined,
    UserRound,
    History,
    Library,
    Hotel,
    NotebookText,
    Megaphone,
    Settings,
    UserCog,
    ClipboardList,
    Bus,
  ];
const find = (arr, id) => arr.find((x) => x.id === +id) || {},
  money = (n) => (n < 0 ? "−" : "") + "৳" + Math.abs(n).toLocaleString("en-US"),
  sum = (a) => a.reduce((n, x) => n + x.amount, 0);
const nice = (d) =>
  new Date(d + "T12:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
const match = (text, q) =>
  String(text).toLowerCase().includes(q.toLowerCase().trim());
const invoiceStatus = (x) =>
  !x.balance
    ? "Paid"
    : x.due < x.today
      ? "Overdue"
      : x.balance < x.amount
        ? "Partial"
        : "Open";
const attendance = (s, k, id) =>
  s.attendance.find((a) => a[k] === id)?.status || "Unmarked";
function Status({ value: v }) {
  return (
    <Badge
      variant="secondary"
      className={
        ["Paid", "Present", "Active", "Approved"].includes(v)
          ? "positive"
          : ["Pending", "Partial", "Late"].includes(v)
            ? "waiting"
            : ["Absent", "Declined", "Overdue", "Inactive"].includes(v)
              ? "negative"
              : ""
      }
    >
      {v}
    </Badge>
  );
}
function Choice({ value, items, onChange, label, icon: Icon }) {
  return (
    <Select value={String(value)} onValueChange={onChange}>
      <SelectTrigger aria-label={label}>
        {Icon && <Icon />}
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => {
          const [key, name] = Array.isArray(item) ? item : [item, item];
          return (
            <SelectItem key={key} value={String(key)}>
              {name}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}
function Grid({ headers, rows }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {headers.map((h, i) => (
            <TableHead key={i}>{h}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length ? (
          rows.map((row, i) => (
            <TableRow key={i}>
              {row.map((c, j) => (
                <TableCell key={j}>{c}</TableCell>
              ))}
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell
              colSpan={headers.length}
              className="text-center py-10 text-muted-foreground"
            >
              No matching records
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
function Heading({ title, hint, children }) {
  return (
    <div className="heading">
      <div>
        <h1>{title}</h1>
        {hint && <p>{hint}</p>}
      </div>
      <div className="actions">{children}</div>
    </div>
  );
}
const Print = () => (
  <Button variant="outline" onClick={() => window.print()}>
    <Printer />
    Print
  </Button>
);
const contact = (s, id) => find(s.employees, id).name || "Staff member";
function App() {
  const [s, set] = useState(null),
    [r, role] = useState(0),
    [p, page] = useState(0),
    [month, period] = useState(""),
    [mobile, drawer] = useState(false),
    [mini, collapse] = useState(false),
    [modal, open] = useState(null),
    [notice, toast] = useState(""),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [initial, term] = useState("");
  const ticket = useRef(0);
  async function load(next, payload) {
    const seq = ++ticket.current;
    wait(true);
    fail("");
    try {
      const res = await fetch("/api/" + (payload ? "action" : "state"), {
        method: payload ? "POST" : "GET",
        headers: { "x-demo-role": next, "Content-Type": "application/json" },
        body: payload ? JSON.stringify(payload) : undefined,
      });
      const data = await res.json();
      if (seq !== ticket.current) return;
      if (res.status === 401) {
        set(null);
        open({ kind: "login" });
        return;
      }
      if (!res.ok) throw Error(data.error || "Unable to load");
      next = data.role;
      set(data);
      period((m) => m || data.today.slice(0, 7));
      open(null);
      if (!payload) {
        role(next);
        go(allowed[next][0]);
      } else {
        toast("Saved successfully");
        if (["student", "employee"].includes(payload.action)) {
          let x = find(
            payload.action === "student" ? data.students : data.employees,
            data.saved,
          );
          if (x.photo)
            open({ kind: payload.action === "student" ? "sid" : "eid", x });
        }
      }
    } catch (e) {
      fail(e.message);
    } finally {
      if (seq === ticket.current) wait(false);
    }
  }
  useEffect(() => {
    load(0);
  }, []);
  useEffect(() => {
    if (notice) {
      const id = setTimeout(() => toast(""), 2200);
      return () => clearTimeout(id);
    }
  }, [notice]);
  useEffect(() => {
    const fn = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (s && !modal) open({ kind: "search" });
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [s, modal]);
  function go(id, q = "") {
    page(id);
    term(q);
    open(null);
    drawer(false);
    window.scrollTo(0, 0);
  }
  function show(kind, x = {}, items = []) {
    fail("");
    open({ kind, x, items });
  }
  if (!s && modal?.kind === "login") return <Login />;
  if (!s)
    return <main className="p-10">{error || "Loading Pacific Academy…"}</main>;
  const name =
      r === 8
        ? s.login || "Guardian"
        : r === 7
          ? s.students[0].name
          : contact(s, s.me),
    initials = name
      .split(" ")
      .map((x) => x[0])
      .join("")
      .slice(0, 2);
  const pending = [
    ...s.costs
      .filter(
        (x) =>
          x.status === (r === 2 ? "Approved" : "Pending") && [0, 2].includes(r),
      )
      .map((x) => ({
        name: x.employee ? contact(s, x.employee) : x.vendor,
        hint: x.category + " · " + money(x.amount),
        action: () => show("cost", x),
        icon: x.employee ? Wallet : ReceiptText,
      })),
    ...s.leaves
      .filter(
        (x) =>
          x.status === "Pending" &&
          x.employee !== s.me &&
          [0, 1, 3].includes(r),
      )
      .map((x) => ({
        name: x.name,
        hint: x.kind + " leave · " + nice(x.start),
        action: () => show("decide", x),
        icon: CalendarClock,
      })),
  ];
  const props = { s, r, p, go, show, month, period, pending };
  function nav(small = false) {
    return (
      <>
        <div className="brand">
          <img
            src="/logo.png"
            alt="Pacific Academy – Your Path To Global Education"
          />
        </div>
        <nav>
          {Object.entries(groups).map(([label, list]) => {
            const ids = list
              .map((t) => pages.indexOf(t))
              .filter((i) => allowed[r].includes(i));
            return (
              !!ids.length && (
                <section key={label}>
                  <h3>{label}</h3>
                  {ids.map((i) => {
                    const Icon = icons[i];
                    return (
                      <Button
                        variant={p === i ? "default" : "ghost"}
                        key={i}
                        onClick={() => go(i)}
                        aria-label={pages[i]}
                        title={pages[i]}
                        aria-current={p === i ? "page" : undefined}
                      >
                        <Icon />
                        <span>{pages[i]}</span>
                      </Button>
                    );
                  })}
                </section>
              )
            );
          })}
        </nav>
        <div className="foot">
          <ShieldCheck size={17} />
          <span>{s.login ? "Signed in" : "ERP demonstration"}</span>
        </div>
      </>
    );
  }
  return (
    <div className={mini ? "shell mini" : "shell"}>
      <aside>{nav()}</aside>
      <Sheet open={mobile} onOpenChange={drawer}>
        <SheetContent side="left" className="mobileNav">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          {nav(true)}
        </SheetContent>
      </Sheet>
      <main>
        <header>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle navigation"
              onClick={() =>
                window.innerWidth < 1000 ? drawer(true) : collapse(!mini)
              }
            >
              <PanelLeft />
            </Button>
            <span className="crumb">
              Workspace <ChevronRight size={14} />
            </span>
            <span className="pageName">{pages[p]}</span>
          </div>
          <div className="tools">
            <Button
              variant="outline"
              className="search"
              aria-label="Search workspace"
              onClick={() => show("search")}
            >
              <Search />
              <span>Search workspace</span>
              <kbd>⌘ K</kbd>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              className="relative"
              onClick={() => show("alerts")}
            >
              <Bell />
              {pending.length > 0 && <i className="red" />}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="account"
                  aria-label="Switch demo role"
                >
                  <Avatar>
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                  <div>
                    {name}
                    <small>{s.roles[r]}</small>
                  </div>
                  <ChevronDown />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  {s.login || "Switch demo role"}
                </DropdownMenuLabel>
                {!s.login &&
                  s.roles.map((t, i) => (
                    <DropdownMenuItem key={i} onSelect={() => load(i)}>
                      {t}
                      {r === i && <Check className="ml-auto" />}
                    </DropdownMenuItem>
                  ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => (s.login ? logout() : show("login"))}
                >
                  {s.login ? "Sign out" : "Sign in"}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => go(11)}>
                  My workspace
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <article>
          <div className="printOnly">Pacific Academy · {pages[p]}</div>
          {error && !modal && <p role="alert">{error}</p>}
          {p === 0 || p === 10 ? (
            <Finance {...props} />
          ) : p === 11 ? (
            <Personal {...props} />
          ) : (
            <Registry
              key={p + "-" + r + "-" + initial}
              {...props}
              initial={initial}
            />
          )}
        </article>
      </main>
      {modal && (
        <Dialog
          open
          onOpenChange={(v) => {
            if (!v) {
              open(null);
              fail("");
            }
          }}
        >
          <DialogContent className="max-h-[90dvh] overflow-y-auto">
            <DialogDescription className="sr-only">
              Pacific Academy · {s.roles[r]}
            </DialogDescription>
            {modal.kind === "login" ? (
              <Login dialog />
            ) : modal.kind === "search" ? (
              <Finder {...props} />
            ) : modal.kind === "alerts" ? (
              <>
                <DialogTitle>Notifications</DialogTitle>
                <Queue {...props} />
              </>
            ) : (
              <Editor
                {...props}
                {...modal}
                busy={busy}
                close={() => open(null)}
                save={(data) => load(r, data)}
                error={error}
              />
            )}
          </DialogContent>
        </Dialog>
      )}
      {notice && (
        <div className="toast" role="status">
          <Check size={16} />
          {notice}
        </div>
      )}
    </div>
  );
}
function Queue({ pending, limit, r }) {
  return pending.length ? (
    pending.slice(0, limit).map((a, i) => (
      <button className="queue" key={i} onClick={a.action}>
        <span
          className={
            a.icon === Wallet
              ? "tile purple"
              : a.icon === CalendarClock
                ? "tile sky"
                : "tile orange"
          }
        >
          <a.icon />
        </span>
        <div>
          {a.name}
          <small>{a.hint}</small>
        </div>
        <ChevronRight />
      </button>
    ))
  ) : (
    <p className="p-6">No requests waiting for you.</p>
  );
}
function Finder({ s, r, go }) {
  const [q, change] = useState("");
  const entries = allowed[r].map((i) => [i, pages[i], ""]);
  if (allowed[r].includes(1))
    s.students.forEach((x) => entries.push([1, x.name, x.name]));
  if (allowed[r].includes(4))
    s.employees.forEach((x) => entries.push([4, x.name, x.name]));
  if (allowed[r].includes(7))
    s.invoices.forEach((x) =>
      entries.push([
        7,
        "INV" + x.id + " · " + find(s.students, x.student).name,
        "INV" + x.id,
      ]),
    );
  const results = entries.filter((x) => match(x[1], q)).slice(0, 12);
  return (
    <>
      <DialogTitle>Search workspace</DialogTitle>
      <Input
        autoFocus
        placeholder="Search pages and records…"
        aria-label="Search"
        value={q}
        onChange={(e) => change(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && results.length)
            go(results[0][0], results[0][2]);
        }}
      />
      <div>
        {results.map(([i, t, v], k) => (
          <Button
            className="w-full justify-between"
            variant="ghost"
            key={k}
            onClick={() => go(i, v)}
          >
            {t}
            <small>{v ? pages[i] : "Page"}</small>
          </Button>
        ))}
        {!results.length && <p>No results</p>}
      </div>
    </>
  );
}
function summary(s, m) {
  const receipts = s.receipts.filter((x) => x.day.startsWith(m)),
    paid = s.costs.filter((x) => x.paid?.startsWith(m)),
    income = sum(receipts),
    out = sum(paid),
    salary = sum(paid.filter((x) => x.employee || x.category === "Payroll"));
  return {
    receipts,
    paid,
    income,
    out,
    salary,
    expense: out - salary,
    net: income - out,
  };
}
const colors = ["#283b98", "#0caa74", "#16a8d8", "#ffad54", "#a6b1cb"];
function Finance({ s, p, r, month, period, go, show, pending }) {
  const [range, span] = useState("6"),
    [focus, hover] = useState(null);
  const data = Array.from({ length: +range }, (_, i) =>
    new Date(Date.UTC(+month.slice(0, 4), +month.slice(5) - range + i, 1))
      .toISOString()
      .slice(0, 7),
  ).map((m) => ({ m, ...summary(s, m) }));
  const a = data.at(-1),
    prev = data.at(-2),
    step =
      Math.ceil(
        Math.max(1, ...data.map((x) => Math.max(x.income, x.out))) / 200000,
      ) * 50000;
  const cats = ["Payroll", ...s.categories]
    .map((k) => [k, sum(a.paid.filter((x) => x.category === k))])
    .filter((x) => x[1])
    .sort((a, b) => b[1] - a[1]);
  if (cats.length > 5)
    cats.push(["Other costs", cats.splice(4).reduce((n, x) => n + x[1], 0)]);
  let offset = 0;
  const activity = [
    ...a.receipts.map((x) => {
      let i = find(s.invoices, x.invoice);
      return {
        day: x.day,
        name: find(s.students, i.student).name,
        category: i.service,
        method: x.method,
        amount: x.amount,
        action: () => show("invoiceView", i),
      };
    }),
    ...a.paid.map((x) => ({
      day: x.paid,
      name: x.employee ? contact(s, x.employee) : x.vendor || "Salary",
      category: x.category,
      method: x.method,
      amount: -x.amount,
      action: () => show("cost", x),
    })),
  ]
    .reverse()
    .sort((a, b) => b.day.localeCompare(a.day));
  const monthSelect = (
    <Choice
      label="Reporting month"
      icon={CalendarDays}
      value={month}
      onChange={period}
      items={months(s).map((m) => [m, monthName(m)])}
    />
  );
  const cards = (
    <div className="metrics">
      {[
        ["Collections", "income", HandCoins, "green"],
        ["Payroll paid", "salary", Wallet, "blue"],
        ["Operating expenses", "expense", ReceiptText, "orange"],
        ["Net cash flow", "net", ChartNoAxesCombined, "sky"],
      ].map(([label, k, Icon, color]) => {
        const delta = a[k] - prev[k],
          up = delta >= 0,
          positive = ["income", "net"].includes(k) ? up : !up;
        return (
          <Card key={k} className="metric">
            <div>
              <span className={"tile " + color}>
                <Icon />
              </span>
              {label}
            </div>
            <strong>{money(a[k])}</strong>
            <div className="delta">
              {prev[k] !== 0 ? (
                <>
                  <Badge
                    className={
                      delta === 0
                        ? "neutral"
                        : positive
                          ? "positive"
                          : "negative"
                    }
                  >
                    {up ? <ArrowUpRight /> : <ArrowDownRight />}
                    {Math.abs((delta * 100) / prev[k]).toFixed(1)}%
                  </Badge>
                  vs last month
                </>
              ) : (
                <small>No prior activity</small>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
  const transactions = (
    <Card>
      <CardTitle>
        {p ? "Cash transactions" : "Recent transactions"}
        {!p && (
          <Button variant="link" onClick={() => go(10)}>
            View all <ArrowRight />
          </Button>
        )}
      </CardTitle>
      <Grid
        headers={["Party", "Category", "Date", "Amount"]}
        rows={activity.slice(0, p ? undefined : 5).map((x) => [
          <button className="party" onClick={x.action}>
            {x.name}
          </button>,
          x.category,
          nice(x.day),
          <b className={x.amount > 0 ? "credit" : ""}>
            {x.amount > 0 ? "+" : ""}
            {money(x.amount)}
          </b>,
        ])}
      />
    </Card>
  );
  if (p)
    return (
      <>
        <Heading
          title="Financial reports"
          hint="Cash basis · All amounts in BDT"
        >
          {monthSelect}
          <Print />
        </Heading>
        {cards}
        <div className="split">
          <Card>
            <CardTitle>Collections by service</CardTitle>
            <Grid
              headers={["Service", "Received"]}
              rows={s.services.map((k) => [
                k,
                money(
                  sum(
                    a.receipts.filter(
                      (x) => find(s.invoices, x.invoice).service === k,
                    ),
                  ),
                ),
              ])}
            />
          </Card>
          <Card>
            <CardTitle>Open balances · All dates</CardTitle>
            <Grid
              headers={["Obligation", "Amount"]}
              rows={[
                [
                  "Uncollected invoices",
                  money(s.invoices.reduce((n, i) => n + i.balance, 0)),
                ],
                [
                  "Of which overdue",
                  money(
                    s.invoices.reduce(
                      (n, i) => n + (i.due < s.today ? i.balance : 0),
                      0,
                    ),
                  ),
                ],
                ...["Approved", "Pending"].map((t) => [
                  t === "Approved" ? "Approved unpaid" : "Pending approval",
                  money(sum(s.costs.filter((x) => x.status === t))),
                ]),
              ]}
            />
          </Card>
        </div>
        {transactions}
      </>
    );
  const quick =
    r === 2
      ? [
          ["invoice", "Issue invoice"],
          ["expense", "Add expense"],
          ["payroll", "Prepare salary"],
        ]
      : [
          ["student", "Add student"],
          ["case", "Open visa case"],
          ...(!r ? [["employee", "Add employee"]] : []),
        ];
  return (
    <>
      <Heading
        title="Dashboard"
        hint="Overview of academy finances and operations"
      >
        {monthSelect}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>
              <Plus />
              Quick actions
              <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {quick.map(([k, t]) => (
              <DropdownMenuItem key={k} onSelect={() => show(k)}>
                {t}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </Heading>
      {cards}
      <div className="split">
        <Card>
          <CardTitle>
            Cash flow
            <Choice
              label="Chart range"
              value={range}
              onChange={span}
              items={["3", "6", "12"].map((n) => [n, "Last " + n + " months"])}
            />
          </CardTitle>
          <div className="legend">
            <span>
              <i />
              Collections
            </span>
            <span>
              <i />
              Money paid out
            </span>
          </div>
          <div className="chart">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="guide" style={{ bottom: i * 25 + "%" }}>
                <small>{i ? "৳" + (step * i) / 1000 + "k" : "৳0"}</small>
              </div>
            ))}
            {data.map((x, i) => (
              <div
                key={x.m}
                className="pair"
                tabIndex={0}
                aria-label={
                  monthName(x.m) +
                  " collections " +
                  money(x.income) +
                  " paid out " +
                  money(x.out)
                }
                onMouseEnter={() => hover(i)}
                onMouseLeave={() => hover(null)}
                onFocus={() => hover(i)}
                onBlur={() => hover(null)}
                onClick={() => hover(i)}
              >
                <i style={{ height: (x.income * 25) / step + "%" }} />
                <i style={{ height: (x.out * 25) / step + "%" }} />
                <small>
                  {range === "12"
                    ? monthName(x.m, true)[0]
                    : monthName(x.m, true)}
                </small>
                {focus === i && (
                  <div
                    className="tip"
                    style={i < data.length / 2 ? { left: 0 } : { right: 0 }}
                  >
                    {monthName(x.m)}
                    <br />
                    In · {money(x.income)}
                    <br />
                    Out · {money(x.out)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardTitle>
            Spending breakdown
            <Button
              variant="ghost"
              aria-label="Financial reports"
              size="icon"
              onClick={() => go(10)}
            >
              <ArrowUpRight />
            </Button>
          </CardTitle>
          <div className="donutChart">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle
                cx="60"
                cy="60"
                r="51"
                fill="none"
                stroke={a.out ? "white" : "#e6eaf2"}
                strokeWidth="17"
              />
              {cats.map(([k, n], i) => {
                const part = (n * 100) / a.out,
                  start = offset;
                offset += part;
                const len = Math.max(part * 0.7, part - 0.55);
                return (
                  <circle
                    key={k}
                    pathLength="100"
                    cx="60"
                    cy="60"
                    r="51"
                    fill="none"
                    stroke={colors[i]}
                    strokeWidth="17"
                    strokeDasharray={len + " " + (100 - len)}
                    strokeDashoffset={-start}
                  />
                );
              })}
            </svg>
            <div>
              <small>Total paid</small>
              <b>{money(a.out)}</b>
            </div>
          </div>
          <div className="breakdown">
            {cats.map(([k, n], i) => (
              <div key={k}>
                <i style={{ background: colors[i] }} />
                {k}
                <b>{money(n)}</b>
                <small>{Math.round((n * 100) / a.out)}%</small>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <div className="split">
        {transactions}
        <Card>
          <CardTitle>
            {r === 2 ? "Ready to pay" : "Pending approvals"}
            <Badge variant="secondary">{pending.length}</Badge>
          </CardTitle>
          <div className="queueList">
            <Queue pending={pending} r={r} limit={5} />
          </div>
        </Card>
      </div>
    </>
  );
}
async function auth(path, data) {
  const res = await fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}
async function logout() {
  await auth("logout", {});
  location.reload();
}
function Login({ dialog }) {
  const [error, set] = useState("");
  return (
    <form
      className="login"
      onSubmit={async (e) => {
        e.preventDefault();
        const data = await auth(
          "login",
          Object.fromEntries(new FormData(e.currentTarget)),
        );
        if (data.error) set(data.error);
        else location.reload();
      }}
    >
      {dialog ? <DialogTitle>Sign in</DialogTitle> : <h1>Pacific Academy</h1>}
      <label>
        Username
        <Input name="username" required />
      </label>
      <label>
        Password
        <Input type="password" name="password" required />
      </label>
      <p role="alert">{error}</p>
      <Button>Sign in</Button>
    </form>
  );
}
function Registry({ s, p, r, show, initial }) {
  const [query, search] = useState(initial),
    [filter, by] = useState("all"),
    [from, start] = useState(""),
    [to, end] = useState("");
  const ok = (text, tag) =>
    match(text, query) && (filter === "all" || filter === tag);
  const table = (headers, rows, title) => (
    <Card>
      {title && <CardTitle>{title}</CardTitle>}
      <Grid headers={headers.split("|")} rows={rows} />
    </Card>
  );
  const btn = (t, k, x, items) => (
    <Button size="sm" variant="secondary" onClick={() => show(k, x, items)}>
      {t}
    </Button>
  );
  const add = (t, k, items) => (
    <Button onClick={() => show(k, {}, items)}>
      <Plus />
      {t}
    </Button>
  );
  const st = (id) => find(s.students, id).name,
    batch = (id) => find(s.batches, id).name,
    staff = p === 5,
    family = [7, 8].includes(r),
    op = [0, 1, 6, 9].includes(r);
  const status = ["Pending", "Approved", "Declined"],
    newest = (arr) => arr.slice().reverse();
  let actions,
    content,
    filters = [],
    hint;
  const studentRows = s.students.filter((x) =>
    ok(x.name + " " + x.phone + " PA" + x.id, batch(x.batch)),
  );
  const results = (x) => (
    <>
      {btn("Result", "result", x)}
      {x.score != null &&
        x.score >= s.cfg.pass &&
        btn("Certificate", "certificate", x)}
    </>
  );
  if (p === 1) {
    filters = s.batches.map((x) => x.name);
    actions = add("Add student", "student");
    content = table(
      "Student|Class|Phone|ID card|Actions",
      studentRows.map((x) => [
        <b>
          {x.name}
          <small>PA{x.id}</small>
        </b>,
        batch(x.batch) || "Unassigned",
        x.phone || "—",
        x.photo ? btn("ID card", "sid", x) : "Photo needed",
        <>
          {btn("Edit", "student", x)}
          {results(x)}
        </>,
      ]),
    );
  }
  if (p === 2 || staff) {
    const type = staff ? "employee" : "student",
      items = staff
        ? s.employees.filter((x) => x.active && ok(x.name, x.department))
        : studentRows.filter((x) => x.batch);
    filters = staff
      ? [...new Set(s.employees.map((e) => e.department))]
      : s.batches.map((b) => b.name);
    hint = s.today + " · Daily attendance";
    actions = add(
      "Mark unmarked present",
      "bulk",
      items.filter((x) => attendance(s, type, x.id) === "Unmarked"),
    );
    content = table(
      "Name|Group|Attendance|Actions",
      items.map((x) => [
        x.name,
        staff ? x.department : batch(x.batch),
        <Status value={attendance(s, type, x.id)} />,
        <>
          {btn("Mark", "mark", x)}
          {r === 4 && btn("Grade", "score", x)}
        </>,
      ]),
    );
  }
  if (p === 3) {
    filters = s.stages;
    actions = add("Open case", "case");
    content = table(
      "Student|Destination|Intake|Stage|Actions",
      s.cases
        .filter((x) => ok(st(x.student) + " " + x.destination, x.stage))
        .map((x) => [
          st(x.student),
          x.destination,
          x.intake,
          <Status value={x.stage} />,
          btn("Update", "case", x),
        ]),
    );
  }
  if (p === 4) {
    filters = ["Active", "Inactive"];
    actions = add("Add employee", "employee");
    content = table(
      "Employee|Department|Monthly pay|Status|Actions",
      s.employees
        .filter((x) =>
          ok(
            x.name + " " + x.title + " " + x.department,
            x.active ? "Active" : "Inactive",
          ),
        )
        .map((x) => [
          <b>
            {x.name}
            <small>
              {x.title} · E{x.id}
            </small>
          </b>,
          x.department,
          money(x.basic + x.allowance),
          <Status value={x.active ? "Active" : "Inactive"} />,
          <>
            {btn("Edit", "employee", x)}
            {x.photo && btn("ID card", "eid", x)}
            {x.id > 7 &&
              btn(x.active ? "Deactivate" : "Activate", "employment", x)}
          </>,
        ]),
    );
  }
  if (p === 6) {
    filters = status;
    actions = add("Request leave", "leave");
    content = table(
      "Employee|Leave|From|Through|Status|",
      newest(s.leaves)
        .filter((x) => ok(x.name, x.status))
        .map((x) => [
          x.name,
          x.kind,
          x.start,
          x.finish,
          <Status value={x.status} />,
          x.status === "Pending" &&
            x.employee !== s.me &&
            btn("Review", "decide", x),
        ]),
    );
  }
  if (p === 7) {
    filters = ["Open", "Partial", "Overdue", "Paid"];
    actions = r === 2 && add("Issue invoice", "invoice");
    content = <Billing {...{ s, r, show, ok }} />;
  }
  if (p === 8 || p === 9) {
    const salary = p === 8;
    filters = [...status, "Paid"];
    actions =
      r === 2 &&
      (salary
        ? add("Prepare salary", "payroll")
        : add("Add expense", "expense"));
    content = table(
      (salary ? "Employee|Salary month" : "Payee|Category") +
        "|Due|Amount|Status|Actions",
      newest(s.costs)
        .filter(
          (x) =>
            (salary ? x.employee : x.category !== "Payroll") &&
            ok(
              (salary
                ? contact(s, x.employee) + " " + x.period
                : x.vendor + " " + x.category + " " + x.description) +
                " " +
                (x.ref || ""),
              x.status,
            ),
        )
        .map((x) => [
          salary ? contact(s, x.employee) : x.vendor,
          x.period || x.category,
          x.due,
          money(x.amount),
          <Status value={x.status} />,
          <>
            {btn(
              !r && x.status === "Pending"
                ? "Review"
                : r === 2 && x.status === "Approved"
                  ? "Pay"
                  : "View",
              "cost",
              x,
            )}
            {r === 2 &&
              x.status === "Declined" &&
              btn("Revise", salary ? "payroll" : "expense", x)}
          </>,
        ]),
    );
  }
  if (p === 12)
    content = table(
      "Time (UTC)|Actor|Action|Record",
      s.audit
        .filter((x) => ok(x.actor + " " + x.action))
        .map((x) => [x.created, x.actor, x.action, x.target || "—"]),
    );
  if (p === 13) {
    hint =
      "Each student gets their first N5 and first N4 book free. Repeat issues are billed.";
    actions = op && (
      <>
        {add("Add book", "book")}
        {add("Issue book", "issue")}
      </>
    );
    content = (
      <>
        {table(
          "Book|Level|Available|Issue fee|E-book",
          s.books
            .filter((x) => ok(x.title + " " + x.level))
            .map((x) => [
              x.title,
              x.level,
              x.available + " / " + x.copies,
              money(x.fee),
              x.url && (
                <a href={x.url} target="_blank" rel="noreferrer">
                  Read book ↗
                </a>
              ),
            ]),
          "Catalogue",
        )}
        {r !== 4 &&
          table(
            "Student|Book|Issued|Charge|Return",
            newest(s.issues)
              .filter((x) =>
                ok(st(x.student) + " " + find(s.books, x.book).title),
              )
              .map((x) => [
                st(x.student),
                find(s.books, x.book).title,
                x.issued,
                x.invoice ? "INV" + x.invoice : "Free",
                x.returned || (op ? btn("Return", "return", x) : "On loan"),
              ]),
            "Issue history",
          )}
      </>
    );
  }
  if (p === 14) {
    actions = op && (
      <>
        {add("Add room", "room")}
        {add("Allocate seat", "allocate")}
      </>
    );
    content = (
      <>
        {table(
          "Room|Facilities|Seats|Monthly fee",
          s.rooms
            .filter((x) => ok(x.name))
            .map((x) => [x.name, x.facilities, x.capacity, money(x.fee)]),
          "Rooms",
        )}
        {table(
          "Student|Room|Seat|From|Status",
          newest(s.stays)
            .filter((x) => ok(st(x.student) + " " + find(s.rooms, x.room).name))
            .map((x) => [
              st(x.student),
              find(s.rooms, x.room).name,
              x.seat,
              x.start,
              x.finish ||
                (!op ? (
                  "Active"
                ) : (
                  <>
                    {btn("Bill month", "rent", x)}
                    {btn("Check out", "vacate", x)}
                  </>
                )),
            ]),
          "Allocations",
        )}
      </>
    );
  }
  if (p === 15) {
    const setup = [0, 1, 6].includes(r);
    actions = !family && (
      <>
        {setup && add("Class / section", "batch")}
        {add("Add learning item", "lesson")}
      </>
    );
    content = (
      <>
        {table(
          "Class / section|Routine|",
          s.batches
            .filter((x) => ok(x.name))
            .map((x) => [x.name, x.schedule, setup && btn("Edit", "batch", x)]),
          "Weekly schedule",
        )}
        {table(
          "Class|Subject|Type|Title|Date|Actions",
          newest(s.lessons)
            .filter((x) => ok(x.subject + " " + x.title + " " + x.kind))
            .map((x) => [
              batch(x.batch),
              x.subject,
              x.kind,
              x.title,
              x.day,
              <>
                {x.url && (
                  <a target="_blank" rel="noreferrer" href={x.url}>
                    Open ↗{" "}
                  </a>
                )}
                {r === 7 &&
                  x.kind === "Assignment" &&
                  !s.submissions.some((m) => m.lesson === x.id) &&
                  btn("Submit", "submit", x)}
              </>,
            ]),
          "Classwork and exams",
        )}
        {table(
          "Student|Assignment|Submitted|Answer",
          s.submissions
            .filter((x) => ok(st(x.student)))
            .map((x) => [
              st(x.student),
              find(s.lessons, x.lesson).title,
              x.day,
              x.answer,
            ]),
          "Submissions",
        )}
      </>
    );
  }
  if (p === 16) {
    actions =
      (op || r === 8) &&
      add(r === 8 ? "Send feedback" : "Post notice", "notice");
    content = table(
      "Date|Type|Subject|Details",
      s.notices
        .filter((x) => ok(x.title + " " + x.body + " " + x.day + " " + x.kind))
        .map((x) => [
          x.day,
          x.kind,
          x.title,
          <span className="block whitespace-normal min-w-48">
            {x.student && st(x.student) + " · "}
            {x.body}
          </span>,
        ]),
    );
  }
  if (p === 17) {
    actions = btn("Edit settings", "settings", s.cfg);
    content = (
      <Card>
        <CardTitle>Institute settings</CardTitle>
        <Details
          values={{
            Academy: s.cfg.academy,
            Address: s.cfg.address,
            Contact: s.cfg.contact,
            "Pass mark": s.cfg.pass,
            "Attendance device": s.cfg.device,
            "Payment instructions": s.cfg.payment,
            "Email sender": s.cfg.email,
            "ID card expiry": s.cfg.expiry,
            "Card colour": s.cfg.accent,
          }}
        />
      </Card>
    );
  }
  if (p === 18) {
    actions = add("Create user", "account");
    content = table(
      "Username|Role|Linked record|Access|",
      s.accounts
        .filter((x) => ok(x.username + " " + s.roles[x.role]))
        .map((x) => [
          x.username,
          s.roles[x.role],
          x.student ? st(x.student) : find(s.staff, x.employee).name,
          x.enabled ? "Active" : "Disabled",
          btn(x.enabled ? "Disable" : "Enable", "toggle", x),
        ]),
    );
  }
  if (p === 19) {
    filters = ["Present", "Absent", "Excused", "Late"];
    actions = (
      <>
        <Input
          aria-label="Start date"
          type="date"
          value={from}
          onChange={(e) => start(e.target.value)}
        />
        <Input
          aria-label="End date"
          type="date"
          value={to}
          onChange={(e) => end(e.target.value)}
        />
      </>
    );
    content = (
      <>
        {s.students.length > 0 &&
          table(
            "Student|Class|Result|Documents",
            s.students
              .filter((x) => match(x.name, query))
              .map((x) => [x.name, batch(x.batch), x.score ?? "—", results(x)]),
            "Student report",
          )}
        {table(
          "Date|Person|Group|Attendance",
          s.history
            .filter(
              (x) =>
                ok(
                  x.employee ? contact(s, x.employee) : st(x.student),
                  x.status,
                ) &&
                (!from || x.day >= from) &&
                (!to || x.day <= to),
            )
            .map((x) => [
              x.day,
              x.employee ? contact(s, x.employee) : st(x.student),
              x.employee ? find(s.employees, x.employee).title : "Student",
              x.status,
            ]),
          "Attendance report",
        )}
      </>
    );
  }
  if (p === 20) {
    actions = add("Add route", "route");
    content = table(
      "Route|Driver|Vehicle|Schedule|",
      s.routes
        .filter((x) => ok(x.name + " " + x.driver))
        .map((x) => [
          x.name,
          x.driver,
          x.vehicle,
          x.schedule,
          btn("Edit", "route", x),
        ]),
    );
  }
  return (
    <>
      <Heading title={pages[p]} hint={hint}>
        {actions}
        <Print />
      </Heading>
      {p !== 17 && (
        <div className="filters">
          <Input
            placeholder="Search records…"
            aria-label="Search records"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {!!filters.length && (
            <Choice
              label="Filter records"
              items={[["all", "All records"], ...filters]}
              value={filter}
              onChange={by}
            />
          )}
        </div>
      )}
      <div className="stack">{content}</div>
    </>
  );
}
function Details({ values }) {
  return (
    <div className="details">
      {Object.entries(values).map(([k, v]) => (
        <div key={k}>
          <span>{k}</span>
          <b>{v || "—"}</b>
        </div>
      ))}
    </div>
  );
}
function Billing({ s, r, show, ok = () => true }) {
  const rows = s.invoices
    .slice()
    .reverse()
    .map((i) => ({
      ...i,
      status: invoiceStatus({ ...i, today: s.today }),
      name: find(s.students, i.student).name,
    }))
    .filter((i) => ok(i.name + " " + i.service + " INV" + i.id, i.status));
  return (
    <Card>
      <CardTitle>Invoices</CardTitle>
      <Grid
        headers={[
          "Invoice",
          "Student",
          "Service",
          "Due",
          "Total",
          "Balance",
          "Status",
          "",
        ]}
        rows={rows.map((i) => [
          "INV" + i.id,
          i.name,
          i.service,
          i.due,
          money(i.amount),
          money(i.balance),
          <Status value={i.status} />,
          <>
            <Button variant="secondary" onClick={() => show("invoiceView", i)}>
              View
            </Button>
            {r === 2 && i.balance > 0 && (
              <Button onClick={() => show("collect", i)}>Collect</Button>
            )}
          </>,
        ])}
      />
    </Card>
  );
}
function Personal({ s, r, show }) {
  const family = [7, 8].includes(r),
    e = family ? s.students[0] : find(s.employees, s.me),
    batch = find(s.batches, e.batch);
  return (
    <>
      <Heading
        title={e.name}
        hint={
          family
            ? batch.name + " · " + (batch.schedule || "")
            : e.title + " · " + e.department
        }
      >
        {e.photo && (
          <Button
            variant="outline"
            onClick={() => show(family ? "sid" : "eid", e)}
          >
            ID card
          </Button>
        )}
        {!family && (
          <Button onClick={() => show("leave")}>Request leave</Button>
        )}
      </Heading>
      <div className="stack">
        <Card>
          <CardTitle>
            Today · {attendance(s, family ? "student" : "employee", e.id)}
          </CardTitle>
          <Grid
            headers={["Date", "Attendance"]}
            rows={s.history
              .filter((x) =>
                family ? x.student === e.id : x.employee === e.id,
              )
              .map((x) => [x.day, x.status])}
          />
        </Card>
        {family ? (
          <>
            <Card>
              <CardTitle>
                Academic results
                <Button onClick={() => show("result", e)}>Result card</Button>
                {e.score != null && e.score >= s.cfg.pass && (
                  <Button onClick={() => show("certificate", e)}>
                    Certificate
                  </Button>
                )}
              </CardTitle>
              <Grid
                headers={["Destination", "Intake", "Visa stage"]}
                rows={s.cases.map((c) => [c.destination, c.intake, c.stage])}
              />
            </Card>
            <Billing {...{ s, r, show }} />
          </>
        ) : (
          <>
            <Card>
              <CardTitle>My leave</CardTitle>
              <Grid
                headers={["Type", "From", "Through", "Status"]}
                rows={s.leaves
                  .filter((x) => x.employee === e.id)
                  .map((x) => [
                    x.kind,
                    x.start,
                    x.finish,
                    <Status value={x.status} />,
                  ])}
              />
            </Card>
            <Card>
              <CardTitle>My payslips</CardTitle>
              <Grid
                headers={["Month", "Paid on", "Net pay", ""]}
                rows={s.costs
                  .filter((x) => x.employee === e.id && x.paid)
                  .reverse()
                  .map((x) => [
                    x.period,
                    x.paid,
                    money(x.amount),
                    <Button onClick={() => show("cost", x)}>Payslip</Button>,
                  ])}
              />
            </Card>
          </>
        )}
      </div>
    </>
  );
}
async function portrait(file) {
  if (!file?.size) return "";
  if (file.size > 8000000) throw Error("Choose a photo under 8 MB");
  const bitmap = await createImageBitmap(file),
    canvas = document.createElement("canvas");
  canvas.width = 300;
  canvas.height = 360;
  const scale = Math.max(
    canvas.width / bitmap.width,
    canvas.height / bitmap.height,
  );
  canvas
    .getContext("2d")
    .drawImage(
      bitmap,
      (300 - bitmap.width * scale) / 2,
      (360 - bitmap.height * scale) / 2,
      bitmap.width * scale,
      bitmap.height * scale,
    );
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}
function Identity({ x, s, student }) {
  const c = s.cfg;
  return (
    <div className="identity" style={{ "--brand": c.accent }}>
      <div>
        <img src="/logo.png" alt="" />
        <b>
          {c.academy}
          <small>{student ? "Student" : "Employee"} identity card</small>
        </b>
      </div>
      <section>
        <img src={x.photo} alt={x.name} />
        <div>
          <strong>{x.name}</strong>
          <p>{student ? find(s.batches, x.batch).name : x.title}</p>
          <p>
            ID · {student ? "PA" : "E"}
            {x.id}
          </p>
          <small>
            {x.blood && "Blood " + x.blood}{" "}
            {c.expiry && " · Valid to " + c.expiry}
          </small>
        </div>
      </section>
      <footer>
        {x.emergency ? "Emergency · " + x.emergency : c.address} {c.contact}
      </footer>
    </div>
  );
}
function Editor({ s, r, p, kind: k, x, items, save, busy, error, close }) {
  const [vals, change] = useState({ ...x }),
    [problem, fail] = useState("");
  const list = (arr) => arr.map((x) => [x.id, x.name]);
  const pick = (name, label, arr, v = x[name]) => (
    <label>
      {label}
      <select required name={name} defaultValue={v ?? ""}>
        {arr.map((item) => {
          const [id, t] = Array.isArray(item) ? item : [item, item];
          return (
            <option key={id} value={id}>
              {t}
            </option>
          );
        })}
      </select>
    </label>
  );
  const input = (key, label, type = "text", value = x[key], props = {}) => (
    <label>
      {label}
      <Input
        maxLength={140}
        name={key}
        type={type}
        defaultValue={value ?? ""}
        required
        {...props}
      />
    </label>
  );
  const number = (key, t, v = x[key], min = 1, max = 99999999) =>
    input(key, t, "number", v, { min, max });
  const date = (key, t) => input(key, t, "date", x[key] || s.today);
  const optional = (key, t, type) =>
    input(key, t, type, x[key], { required: false });
  const month = () =>
    input("period", "Billing month", "month", x.period || s.today.slice(0, 7));
  const student = () => pick("student", "Student", list(s.students));
  const staff = s.employees.filter((e) => e.active);
  const pay = (
    <>
      {pick("method", "Payment method", ["Bank", "Cash", "Mobile"])}
      {input("ref", "Unique transaction reference")}
    </>
  );
  const decision = pick("status", "Decision", ["Approved", "Declined"]);
  const batch = () => pick("batch", "Class / section", list(s.batches));
  const due = date("due", "Due date");
  const fee = number("fee", "Fee (BDT)");
  const extra = optional("url", "HTTPS link", "url");
  const day = date("day", "Date");
  let title = "",
    content,
    action = k,
    submit = "Save",
    data = {};
  const setup = (name, body, button = "Save") => {
    title = name;
    content = body;
    submit = button;
  };
  if (["employee", "student"].includes(k)) {
    const h = k === "employee";
    setup(
      (x.id ? "Edit " : "Add ") + k,
      <>
        {input("name", "Full name")}
        {input("phone", "Phone", "tel", x.phone, { pattern: "[+0-9 ]{6,24}" })}
        {h ? (
          <>
            {input("title", "Job title")}
            {input("department", "Department")}
            {date("joined", "Joining date")}
            {number("basic", "Basic salary (BDT)")}
            {number("allowance", "Allowance (BDT)", x.allowance ?? 0, 0)}
          </>
        ) : (
          <label>
            Class / section
            <select name="batch" defaultValue={x.batch || ""}>
              <option value="">Unassigned</option>
              {s.batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {optional("blood", "Blood group")}
        {optional("emergency", "Emergency contact", "tel")}
        <label>
          Portrait · ID card
          <Input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            name="portrait"
          />
        </label>
        <p>
          Adding a portrait generates a printable ID when saved. Leave blank to
          keep the current photo.
        </p>
      </>,
    );
  }
  if (k === "sid" || k === "eid")
    setup(
      "Identity card",
      <Identity {...{ s, x }} student={k === "sid"} />,
      "Print",
    );
  if (k === "result" || k === "certificate") {
    const passed = x.score != null && x.score >= s.cfg.pass;
    setup(
      k === "result" ? "Result card" : "Certificate of completion",
      <div className="certificate">
        <img src="/logo.png" alt={s.cfg.academy} />
        <h2>{s.cfg.academy}</h2>
        {k === "certificate" && <p>This certifies that</p>}
        <h1>{x.name}</h1>
        <p>
          {k === "certificate" ? "has passed " : ""}
          {find(s.batches, x.batch).name || "Academy assessment"}
        </p>
        <Details
          values={{
            "Student ID": "PA" + x.id,
            Score: (x.score ?? "—") + " / 100",
            Result:
              x.score == null
                ? "Unmarked"
                : passed
                  ? "Pass"
                  : "Below pass mark",
            Date: s.today,
          }}
        />
        <p>Academy approval __________________</p>
      </div>,
      "Print",
    );
  }
  if (k === "employment" || k === "toggle")
    setup(
      "Confirm status change",
      <p>
        Change access for {x.name || x.username}? Historical records will stay
        available.
      </p>,
      "Confirm",
    );
  if (k === "leave")
    setup(
      "Request leave",
      <>
        {pick("kind", "Leave type", ["Annual", "Sick", "Unpaid"])}
        {date("start", "From")}
        {date("finish", "Through")}
      </>,
      "Submit",
    );
  if (k === "decide")
    setup(
      "Review leave",
      <>
        <p>
          {x.name} · {x.kind} · {x.start} – {x.finish}
        </p>
        {decision}
      </>,
      "Confirm",
    );
  if (k === "payroll") {
    const e = find(staff, vals.employee || staff[0]?.id);
    setup(
      "Prepare salary",
      <>
        {pick("employee", "Employee", list(staff))}
        {month()}
        {due}
        {number("bonus", "Bonus", x.bonus ?? 0, 0)}
        {number("deduction", "Deductions", x.deduction ?? 0, 0)}
        <Details
          values={{
            "Basic pay": money(e.basic),
            Allowance: money(e.allowance),
            "Net salary": money(
              e.basic +
                e.allowance +
                Number(vals.bonus || 0) -
                Number(vals.deduction || 0),
            ),
          }}
        />
      </>,
      "Submit for approval",
    );
  }
  if (k === "expense")
    setup(
      "Operating expense",
      <>
        {pick("category", "Category", s.categories)}
        {input("vendor", "Payee")}
        {input("description", "Description")}
        {number("amount", "Amount (BDT)")}
        {due}
      </>,
      "Submit for approval",
    );
  if (k === "cost") {
    const review = r === 0 && x.status === "Pending",
      payment = r === 2 && x.status === "Approved";
    action = review ? "review" : "pay";
    setup(
      x.employee ? (x.paid ? "Payslip" : "Salary review") : "Expense details",
      <>
        <b>
          {s.cfg.academy} · #{x.id}
        </b>
        <Details
          values={{
            ...(x.employee
              ? {
                  Employee: contact(s, x.employee),
                  Month: x.period,
                  "Basic pay": money(x.basic),
                  Allowance: money(x.allowance),
                  Bonus: money(x.bonus),
                  Deductions: money(x.deduction),
                }
              : {
                  Payee: x.vendor,
                  Category: x.category,
                  Description: x.description,
                }),
            Due: x.due,
            Status: x.status,
            [x.employee ? "Net salary" : "Amount"]: money(x.amount),
            ...(x.paid
              ? { "Paid on": x.paid, Method: x.method, Reference: x.ref }
              : {}),
          }}
        />
        {review ? (
          decision
        ) : payment ? (
          <>
            <p>Record the completed payment. No money will be transferred.</p>
            {pay}
          </>
        ) : null}
      </>,
      review ? "Confirm decision" : payment ? "Record payment" : "Print",
    );
  }
  if (k === "case")
    setup(
      "Visa case",
      <>
        {student()}
        {input("destination", "Destination", "text", x.destination || "Japan")}
        {input("intake", "Intake", "month")}
        {pick("stage", "Stage", s.stages)}
      </>,
    );
  if (k === "invoice")
    setup(
      "Issue invoice",
      <>
        {student()}
        {pick("service", "Service", s.services)}
        {number("amount", "Amount (BDT)")}
        {due}
      </>,
      "Issue",
    );
  if (k === "collect")
    setup(
      "Collect payment",
      <>
        <p>
          INV{x.id} · {find(s.students, x.student).name}
        </p>
        {number("amount", "Amount (BDT)", x.balance, 1, x.balance)}
        {pay}
      </>,
      "Record receipt",
    );
  if (k === "invoiceView")
    setup(
      "Invoice · INV" + x.id,
      <>
        <b>{s.cfg.academy}</b>
        <Details
          values={{
            Student: find(s.students, x.student).name,
            Service: x.service,
            Due: x.due,
            Amount: money(x.amount),
            Balance: money(x.balance),
          }}
        />
        <b>Receipts</b>
        {s.receipts
          .filter((v) => v.invoice === x.id)
          .map((v) => (
            <Details
              key={v.id}
              values={{
                ["R" + v.id + " · " + v.day]: money(v.amount),
                [v.method]: v.ref,
              }}
            />
          ))}
        <p>{s.cfg.payment}</p>
      </>,
      "Print",
    );
  if (k === "score")
    setup("Grade · " + x.name, number("score", "Test / 100", x.score, 0, 100));
  if (k === "mark" || k === "bulk") {
    action = "register";
    data.type = p === 5 ? "employee" : "student";
    setup(
      "Attendance · " + s.today,
      k === "mark" ? (
        pick(
          "status",
          x.name,
          ["Present", "Late", "Excused", "Absent"],
          attendance(s, data.type, x.id),
        )
      ) : (
        <p>Mark {items.length} unmarked people present?</p>
      ),
      "Confirm",
    );
  }
  if (k === "book")
    setup(
      "Add book",
      <>
        {input("title", "Title")}
        {pick("level", "Level", ["N5", "N4", "N3", "N2", "N1", "Other"])}
        {number("copies", "Copies")}
        {fee}
        {extra}
      </>,
    );
  if (k === "issue") {
    const b = find(s.books, vals.book || s.books[0]?.id),
      id = +(vals.student || s.students[0]?.id);
    const free =
      ["N5", "N4"].includes(b.level) &&
      !s.issues.some(
        (i) => i.student === id && find(s.books, i.book).level === b.level,
      );
    setup(
      "Issue book",
      <>
        {student()}
        {pick(
          "book",
          "Book",
          s.books.map((b) => [b.id, b.title + " · " + b.available + " left"]),
        )}
        <p>
          {free
            ? "First " + b.level + " issue is free."
            : "An invoice for " + money(b.fee) + " will be created."}
        </p>
      </>,
      "Issue",
    );
  }
  if (k === "return")
    setup(
      "Return book",
      <p>
        Return {find(s.books, x.book).title} to available stock? Any existing
        invoice remains payable.
      </p>,
      "Confirm",
    );
  if (k === "room")
    setup(
      "Add hostel room",
      <>
        {input("name", "Room name")}
        {input("facilities", "Facilities")}
        {number("capacity", "Seat count")}
        {fee}
      </>,
    );
  if (k === "allocate")
    setup(
      "Allocate seat",
      <>
        {student()}
        {pick(
          "room",
          "Room",
          s.rooms.map((m) => [
            m.id,
            m.name + " · " + m.capacity + " seats · " + money(m.fee),
          ]),
        )}
        {number("seat", "Seat number")}
        <p>Allocation issues the current month’s hostel invoice.</p>
      </>,
      "Allocate",
    );
  if (k === "rent") setup("Hostel invoice", month(), "Issue");
  if (k === "vacate")
    setup(
      "Check out",
      <p>Release seat {x.seat} for another student?</p>,
      "Confirm",
    );
  if (k === "batch")
    setup(
      "Class and section",
      <>
        {input("name", "Class and section name")}
        {pick("teacher", "Teacher", list(s.staff))}
        {input("schedule", "Weekly routine")}
      </>,
    );
  if (k === "lesson")
    setup(
      "Learning item",
      <>
        {batch()}
        {input("subject", "Subject")}
        {pick("kind", "Type", [
          "Syllabus",
          "Study material",
          "Live class",
          "Assignment",
          "Exam",
        ])}
        {input("title", "Title / instructions")}
        {date("day", "Date or assignment deadline")}
        {extra}
      </>,
    );
  if (k === "submit")
    setup(
      "Submit assignment",
      input("answer", "Short answer or document link"),
      "Submit",
    );
  if (k === "notice")
    setup(
      r === 8 ? "Guardian feedback" : "Post notice",
      <>
        {r !== 8 && (
          <>
            {pick("kind", "Type", ["Notice", "Holiday"])}
            {day}
          </>
        )}
        {input("title", "Subject")}
        {input("body", "Message")}
      </>,
      "Post",
    );
  if (k === "route")
    setup(
      "Transport route",
      <>
        {input("name", "Route")}
        {input("driver", "Driver and contact")}
        {input("vehicle", "Vehicle")}
        {input("schedule", "Pickup and drop-off times")}
      </>,
    );
  if (k === "settings")
    setup(
      "Academy settings",
      <>
        {input("academy", "Institute name")}
        {optional("contact", "Phone")}
        {optional("address", "Address")}
        {number("pass", "Pass mark / 100", x.pass, 1, 100)}
        {optional("device", "Attendance device reference")}
        {optional("payment", "Payment instructions")}
        {optional("email", "Email sender", "email")}
        {input("accent", "Identity card colour", "color")}
        {optional("expiry", "Card expiry", "date")}
      </>,
    );
  if (k === "account")
    setup(
      "Create user",
      <>
        {input("username", "Username")}
        {input("password", "Password · 10+ characters", "password", "", {
          minLength: 10,
          autoComplete: "new-password",
        })}
        {pick(
          "role",
          "Role",
          s.roles.map((t, i) => [i, t]).filter(([i]) => !r || i),
          r === 0 ? 0 : 1,
        )}
        {[7, 8].includes(+vals.role)
          ? student()
          : pick("employee", "Employee", list(s.staff))}
      </>,
    );
  async function send(e) {
    e.preventDefault();
    if (submit === "Print") {
      window.print();
      return;
    }
    try {
      const values = Object.fromEntries(new FormData(e.currentTarget));
      if (values.portrait) {
        values.photo = await portrait(values.portrait);
        delete values.portrait;
      }
      if (action === "register")
        data.entries = (k === "mark" ? [x] : items).map((t) => ({
          id: t.id,
          status: values.status || "Present",
        }));
      await save({ ...values, ...data, id: x.id, action });
    } catch (err) {
      fail(err.message);
    }
  }
  return (
    <form
      className="editor"
      onSubmit={send}
      onChange={(e) => {
        const { name, value } = e.target;
        change((old) => ({ ...old, [name]: value }));
      }}
    >
      <DialogTitle>{title}</DialogTitle>
      {content}
      <p role="alert">{problem || error}</p>
      <div className="actions">
        <Button type="button" variant="outline" onClick={close}>
          Cancel
        </Button>
        <Button disabled={busy}>{submit}</Button>
      </div>
    </form>
  );
}
createRoot(document.getElementById("root")).render(<App />);
