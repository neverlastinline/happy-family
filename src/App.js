import { useState, useEffect } from "react";

// ─── Seed data ────────────────────────────────────────────────────────────────

const INIT_TASKS = [
  { id: 1,  text: "School lunches",      assignee: "dad",    done: true,  dueTime: "8:00am" },
  { id: 2,  text: "Olivia swim pickup",  assignee: "dad",    done: false, dueTime: "4:30pm" },
  { id: 3,  text: "Footy gear ready",    assignee: "lucas",  done: false, dueTime: "5:00pm" },
  { id: 4,  text: "Pack school bag",     assignee: "olivia", done: true,  dueTime: "7:30am" },
  { id: 5,  text: "Homework",            assignee: "lucas",  done: true,  dueTime: "4:00pm" },
  { id: 6,  text: "Unpack bag",          assignee: "lucas",  done: true,  dueTime: "3:30pm" },
  { id: 7,  text: "Swim bag ready",      assignee: "olivia", done: false, dueTime: "5:00pm" },
  { id: 8,  text: "Feed the dog",        assignee: "lucas",  done: false, dueTime: "6:00pm" },
  { id: 9,  text: "Pick up dry cleaning",assignee: "mum",    done: false, dueTime: "5:00pm" },
  { id: 10, text: "Call the school",     assignee: "mum",    done: true,  dueTime: "9:00am" },
];

const INIT_SCHEDULE = [
  { id: 1, title: "AFL Training", kid: "lucas",  day: "Wed", time: "4:00pm" },
  { id: 2, title: "Swimming",     kid: "olivia", day: "Mon", time: "3:30pm" },
  { id: 3, title: "Swimming",     kid: "olivia", day: "Thu", time: "3:30pm" },
  { id: 4, title: "Guitar",       kid: "lucas",  day: "Tue", time: "5:00pm" },
  { id: 5, title: "AFL Game",     kid: "lucas",  day: "Fri", time: "3:30pm" },
  { id: 6, title: "Kindy sport",  kid: "olivia", day: "Fri", time: "9:00am" },
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const DAY_ORDER = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4 };

const C = {
  lucas:  { bg: "#dbeafe", text: "#1e40af", accent: "#3b82f6", light: "#eff6ff", ring: "#93c5fd" },
  olivia: { bg: "#fce7f3", text: "#9d174d", accent: "#ec4899", light: "#fdf2f8", ring: "#f9a8d4" },
  dad:    { bg: "#dcfce7", text: "#166534", accent: "#22c55e", light: "#f0fdf4", ring: "#86efac" },
  mum:    { bg: "#ede9fe", text: "#5b21b6", accent: "#8b5cf6", light: "#f5f3ff", ring: "#c4b5fd" },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function useLocalStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; }
    catch { return init; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }, [key, val]);
  return [val, setVal];
}

function parseHour(t = "") {
  const m = t.match(/(\d+)(?::\d+)?\s*(am|pm)?/i);
  if (!m) return 0;
  let h = parseInt(m[1]);
  const ap = (m[2] || "").toLowerCase();
  if (ap === "pm" && h !== 12) h += 12;
  if (ap === "am" && h === 12) h = 0;
  return h;
}

function activityEmoji(title = "") {
  if (/swim/i.test(title))               return "🏊";
  if (/afl|footy|football/i.test(title)) return "🏉";
  if (/guitar|music/i.test(title))       return "🎸";
  if (/kindy|kinder/i.test(title))       return "⭐";
  if (/dance/i.test(title))              return "💃";
  return "📌";
}

// ─── Static styles ────────────────────────────────────────────────────────────

const fld = {
  padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0",
  fontSize: 14, outline: "none", width: "100%", boxSizing: "border-box",
  fontFamily: "inherit", background: "#fff", color: "#0f172a",
};
const btnDark = {
  padding: "9px 18px", borderRadius: 8, background: "#0f172a", color: "#fff",
  border: "none", fontSize: 13, fontWeight: 700, cursor: "pointer",
  display: "inline-flex", alignItems: "center", gap: 6,
};
const btnGhost = {
  padding: "9px 16px", borderRadius: 8, background: "#fff", color: "#475569",
  border: "1px solid #e2e8f0", fontSize: 13, fontWeight: 600, cursor: "pointer",
};

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [tasks,    setTasks]    = useLocalStorage("ftm-tasks-v1",    INIT_TASKS);
  const [schedule, setSchedule] = useLocalStorage("ftm-schedule-v1", INIT_SCHEDULE);

  const [screen,       setScreen]       = useState("overview"); // overview | schedule | tasks
  const [memberFilter, setMemberFilter] = useState("all");
  const [navItem,      setNavItem]      = useState("dashboard");
  const [editTask,     setEditTask]     = useState(null);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [newEvent,     setNewEvent]     = useState({ title: "", kid: "lucas", day: "Mon", time: "" });

  const todayName = new Date().toLocaleDateString("en-AU", { weekday: "long" });
  const dateStr   = new Date().toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });

  const lucasTasks  = tasks.filter(t => t.assignee === "lucas");
  const oliviaTasks = tasks.filter(t => t.assignee === "olivia");
  const dadTasks    = tasks.filter(t => t.assignee === "dad");
  const mumTasks    = tasks.filter(t => t.assignee === "mum");
  const totalDone   = tasks.filter(t => t.done).length;
  const totalLeft   = tasks.filter(t => !t.done).length;
  const nextEvent   = [...schedule].sort((a, b) => DAY_ORDER[a.day] - DAY_ORDER[b.day])[0];

  // ── CRUD ────────────────────────────────────────────────────────────────────

  const toggleTask = id =>
    setTasks(p => p.map(t => t.id === id ? { ...t, done: !t.done } : t));

  const commitTask = () => {
    if (!editTask?.text?.trim()) return;
    if (editTask.id) {
      setTasks(p => p.map(t => t.id === editTask.id ? editTask : t));
    } else {
      setTasks(p => [...p, { ...editTask, id: Date.now(), done: false }]);
    }
    setEditTask(null);
  };

  const removeTask = id => setTasks(p => p.filter(t => t.id !== id));

  const commitEvent = () => {
    if (!newEvent.title.trim()) return;
    setSchedule(p => [...p, { ...newEvent, id: Date.now() }]);
    setNewEvent({ title: "", kid: "lucas", day: "Mon", time: "" });
    setShowAddEvent(false);
  };

  const removeEvent = id => setSchedule(p => p.filter(e => e.id !== id));

  // ── Sidebar ──────────────────────────────────────────────────────────────────

  const Sidebar = () => {
    const groups = [
      {
        label: "Home",
        items: [
          { key: "dashboard", icon: "⊞", label: "Dashboard", action: () => { setNavItem("dashboard"); setScreen("overview"); setMemberFilter("all"); } },
          { key: "today",     icon: "☀️", label: "Today",     action: () => { setNavItem("today");     setScreen("overview"); setMemberFilter("all"); } },
          { key: "calendar",  icon: "📅", label: "Calendar",  action: () => { setNavItem("calendar");  setScreen("schedule"); } },
        ],
      },
      {
        label: "Family",
        items: [
          { key: "chores",   icon: "✅", label: "Chores",        action: () => { setNavItem("chores");   setScreen("tasks"); } },
          { key: "meals",    icon: "🍽️", label: "Meals",         action: () => { setNavItem("meals"); } },
          { key: "shopping", icon: "🛒", label: "Shopping List", action: () => { setNavItem("shopping"); } },
        ],
      },
      {
        label: "Other",
        items: [
          { key: "settings", icon: "⚙️", label: "Settings", action: () => setNavItem("settings") },
          { key: "help",     icon: "💬", label: "Help",      action: () => setNavItem("help") },
        ],
      },
    ];

    return (
      <aside style={{
        width: 220, flexShrink: 0, background: "#fff",
        borderRight: "1px solid #f1f5f9",
        display: "flex", flexDirection: "column",
        overflowY: "auto", zIndex: 2, position: "relative",
      }}>
        {/* Logo */}
        <div style={{ padding: "20px 16px 16px", borderBottom: "1px solid #f1f5f9" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 9,
              background: "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0,
            }}>🏠</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: "#0f172a", lineHeight: 1.2 }}>Sheffield</div>
              <div style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", letterSpacing: "0.07em", textTransform: "uppercase" }}>Family Hub</div>
            </div>
          </div>
        </div>

        {/* Nav groups */}
        <div style={{ flex: 1, padding: "10px 0 16px" }}>
          {groups.map(({ label, items }) => (
            <div key={label} style={{ marginBottom: 4 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", padding: "8px 16px 3px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                {label}
              </div>
              {items.map(({ key, icon, label: lbl, action }) => (
                <button
                  key={key}
                  onClick={action}
                  style={{
                    width: "100%", display: "flex", alignItems: "center", gap: 9,
                    padding: "8px 16px", border: "none", cursor: "pointer",
                    background: navItem === key ? "#eff6ff" : "transparent",
                    borderLeft: `3px solid ${navItem === key ? "#3b82f6" : "transparent"}`,
                    color: navItem === key ? "#1e40af" : "#475569",
                    fontSize: 13, fontWeight: navItem === key ? 700 : 500,
                    textAlign: "left", transition: "all 0.15s",
                  }}
                >
                  <span style={{ fontSize: 14, width: 18, textAlign: "center", lineHeight: 1 }}>{icon}</span>
                  {lbl}
                </button>
              ))}
            </div>
          ))}

          {/* Members group */}
          <div style={{ marginTop: 8 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", padding: "8px 16px 3px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Members
            </div>
            {[
              { key: "dad",    label: "Dad",    initial: "D" },
              { key: "mum",    label: "Mum",    initial: "M" },
              { key: "lucas",  label: "Lucas",  initial: "L" },
              { key: "olivia", label: "Olivia", initial: "O" },
            ].map(({ key, label, initial }) => (
              <button
                key={key}
                onClick={() => { setMemberFilter(key); setScreen("overview"); setNavItem("dashboard"); }}
                style={{
                  width: "100%", display: "flex", alignItems: "center", gap: 9,
                  padding: "7px 16px 7px 19px", border: "none", cursor: "pointer",
                  background: "transparent", color: "#475569",
                  fontSize: 13, fontWeight: 500, textAlign: "left",
                  transition: "background 0.12s",
                }}
              >
                <div style={{
                  width: 22, height: 22, borderRadius: "50%", flexShrink: 0,
                  background: C[key].accent, color: "#fff",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 10, fontWeight: 800,
                }}>{initial}</div>
                {label}
                <span style={{ marginLeft: "auto", width: 7, height: 7, borderRadius: "50%", background: C[key].accent, flexShrink: 0 }} />
              </button>
            ))}
          </div>
        </div>
      </aside>
    );
  };

  // ── Header ───────────────────────────────────────────────────────────────────

  const Header = () => (
    <header style={{
      background: "#fff", borderBottom: "1px solid #f1f5f9",
      padding: "0 28px", height: 58,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      flexShrink: 0, zIndex: 2, position: "relative",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#64748b" }}>
        <span
          onClick={() => { setScreen("overview"); setNavItem("dashboard"); }}
          style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
        >
          ← Dashboard
        </span>
        <span style={{ color: "#cbd5e1" }}>/</span>
        <span style={{ color: "#0f172a", fontWeight: 700 }}>
          {screen === "overview" ? todayName : screen === "schedule" ? "Schedule" : "Tasks"}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        {/* Bell */}
        <button style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#64748b", position: "relative", padding: 4, lineHeight: 1 }}>
          🔔
          <span style={{ position: "absolute", top: 2, right: 2, width: 7, height: 7, borderRadius: "50%", background: "#ef4444", border: "2px solid #fff" }} />
        </button>
        {/* Avatar cluster */}
        <div style={{ display: "flex", alignItems: "center" }}>
          {[
            { key: "dad",    initial: "D" },
            { key: "mum",    initial: "M" },
            { key: "lucas",  initial: "L" },
            { key: "olivia", initial: "O" },
          ].map(({ key, initial }, i) => (
            <div key={key} style={{
              width: 30, height: 30, borderRadius: "50%",
              background: C[key].accent, color: "#fff",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 11, fontWeight: 800,
              border: "2px solid #fff",
              marginLeft: i === 0 ? 0 : -9,
              position: "relative", zIndex: 3 - i,
            }}>{initial}</div>
          ))}
          <span style={{ marginLeft: 10, fontSize: 13, color: "#64748b", fontWeight: 600 }}>4 members</span>
        </div>
        {/* + Add */}
        <button
          onClick={() => setEditTask({ text: "", assignee: "dad", dueTime: "" })}
          style={btnDark}
        >
          <span style={{ fontSize: 16, fontWeight: 300, lineHeight: 1 }}>+</span> Add
        </button>
      </div>
    </header>
  );

  // ── Shared: primary tab bar ──────────────────────────────────────────────────

  const PrimaryTabs = () => (
    <div style={{ display: "flex", borderBottom: "2px solid #f1f5f9", marginBottom: 18 }}>
      {[
        { key: "overview",  label: "Overview"  },
        { key: "schedule",  label: "Schedule"  },
        { key: "tasks",     label: "Tasks"     },
      ].map(({ key, label }) => (
        <button key={key} onClick={() => setScreen(key)} style={{
          padding: "10px 22px", border: "none", cursor: "pointer",
          background: "transparent", fontSize: 14,
          fontWeight: screen === key ? 700 : 500,
          color: screen === key ? "#3b82f6" : "#64748b",
          borderBottom: screen === key ? "2px solid #3b82f6" : "2px solid transparent",
          marginBottom: -2, transition: "all 0.15s",
        }}>{label}</button>
      ))}
    </div>
  );

  // ── Overview Screen ──────────────────────────────────────────────────────────

  const OverviewScreen = () => {
    const allMembers = [
      { key: "dad",    name: "Dad",    role: "Parent",  list: dadTasks    },
      { key: "mum",    name: "Mum",    role: "Parent",  list: mumTasks    },
      { key: "lucas",  name: "Lucas",  role: "13 yrs",  list: lucasTasks  },
      { key: "olivia", name: "Olivia", role: "5 yrs",   list: oliviaTasks },
    ];
    const filtered = memberFilter === "all" ? allMembers : allMembers.filter(m => m.key === memberFilter);

    const stats = [
      { value: `${totalDone}/${tasks.length}`, label: "Done Today",        sub: `${tasks.length - totalDone} remaining` },
      { value: totalLeft,                      label: "Tasks Remaining",   sub: "still to do" },
      { value: "3",                            label: "Day Streak",        sub: "days in a row 🔥" },
      { value: schedule.length,                label: "Events This Week",  sub: "scheduled activities" },
      { value: "0",                            label: "Unread Notes",      sub: "all caught up ✓" },
    ];

    const secondaryTabs = [
      { key: "all",    label: "All Members", count: null },
      { key: "dad",    label: "Dad",    count: dadTasks.filter(t => !t.done).length    },
      { key: "mum",    label: "Mum",    count: mumTasks.filter(t => !t.done).length    },
      { key: "lucas",  label: "Lucas",  count: lucasTasks.filter(t => !t.done).length  },
      { key: "olivia", label: "Olivia", count: oliviaTasks.filter(t => !t.done).length },
    ];

    const cols = filtered.length === 1 ? "minmax(0, 420px)" : filtered.length === 2 ? "repeat(2, 1fr)" : filtered.length === 4 ? "repeat(2, 1fr)" : "repeat(3, 1fr)";

    return (
      <>
        {/* Page title */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: "#0f172a" }}>
                {todayName} — Family Hub
              </h1>
              <span style={{ fontSize: 12, padding: "3px 11px", borderRadius: 20, background: "#eff6ff", color: "#3b82f6", fontWeight: 700, border: "1px solid #bfdbfe" }}>
                Today
              </span>
            </div>
            <p style={{ margin: "5px 0 0", fontSize: 13, color: "#64748b" }}>
              {dateStr} · Keeping the Sheffield family on track
            </p>
          </div>
          <button onClick={() => setShowAddEvent(true)} style={btnGhost}>
            + Event
          </button>
        </div>

        {/* Stats strip */}
        <div style={{ display: "flex", gap: 12, marginBottom: 22 }}>
          {stats.map(({ value, label, sub }) => (
            <div key={label} style={{
              flex: 1, background: "#fff", borderRadius: 12, padding: "16px 18px",
              border: "1px solid #f1f5f9",
              boxShadow: "0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.03)",
            }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", lineHeight: 1 }}>{value}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 6 }}>{label}</div>
              <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{sub}</div>
            </div>
          ))}
        </div>

        {/* Primary tabs */}
        <PrimaryTabs />

        {/* Metadata row */}
        <div style={{
          display: "flex", marginBottom: 20, background: "#fff",
          borderRadius: 10, border: "1px solid #f1f5f9", overflow: "hidden",
          boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
        }}>
          {[
            { label: "DAY",          value: todayName },
            { label: "DATE",         value: dateStr },
            { label: "MEMBERS",      value: "4 of 4 active" },
            { label: "NEXT EVENT",   value: nextEvent ? `${nextEvent.title} · ${nextEvent.day} ${nextEvent.time}` : "None this week" },
            { label: "MANAGED BY",   value: "Dad" },
          ].map(({ label, value }, i, arr) => (
            <div key={label} style={{
              flex: 1, padding: "13px 18px",
              borderRight: i < arr.length - 1 ? "1px solid #f1f5f9" : "none",
            }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>{label}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#334155" }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Secondary tab bar + search */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            {secondaryTabs.map(({ key, label, count }) => {
              const active = memberFilter === key;
              const bg = active ? (key === "all" ? "#0f172a" : C[key]?.accent) : "#f1f5f9";
              return (
                <button key={key} onClick={() => setMemberFilter(key)} style={{
                  padding: "6px 14px", borderRadius: 20, border: "none", cursor: "pointer",
                  fontSize: 13, fontWeight: active ? 700 : 500,
                  background: bg, color: active ? "#fff" : "#475569",
                  display: "flex", alignItems: "center", gap: 6,
                  transition: "all 0.15s",
                }}>
                  {label}
                  {count > 0 && (
                    <span style={{
                      fontSize: 11, fontWeight: 700, padding: "1px 6px", borderRadius: 10,
                      background: active ? "rgba(255,255,255,0.22)" : (C[key]?.bg || "#e2e8f0"),
                      color:      active ? "#fff" : (C[key]?.text || "#475569"),
                    }}>{count}</span>
                  )}
                </button>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <input
              placeholder="Search tasks…"
              style={{ ...fld, width: 190, padding: "7px 12px" }}
            />
            <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 600, whiteSpace: "nowrap" }}>
              {filtered.length} member{filtered.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {/* Member card grid */}
        <div style={{ display: "grid", gridTemplateColumns: cols, gap: 16 }}>
          {filtered.map(({ key, name, role, list }) => {
            const done   = list.filter(t => t.done).length;
            const left   = list.filter(t => !t.done).length;
            const pct    = list.length ? Math.round(done / list.length * 100) : 0;
            const allDone = left === 0 && list.length > 0;
            const c = C[key];

            return (
              <div key={key} style={{
                background: "#fff", borderRadius: 14, padding: 20,
                border: `1px solid ${allDone ? c.ring : "#f1f5f9"}`,
                boxShadow: "0 2px 8px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
                transition: "border-color 0.3s",
                display: "flex", flexDirection: "column",
              }}>
                {/* Card top: avatar + name + status badge */}
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 16 }}>
                  <div style={{
                    width: 50, height: 50, borderRadius: "50%", flexShrink: 0,
                    background: c.bg, border: `3px solid ${c.ring}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 20, fontWeight: 800, color: c.text,
                  }}>
                    {name[0]}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#0f172a" }}>{name}</div>
                    <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>{role}</div>
                    <div style={{ display: "flex", gap: 3 }}>
                      {[1, 2, 3, 4, 5].map(n => (
                        <span key={n} style={{ fontSize: 11, color: n <= Math.ceil(pct / 20) ? c.accent : "#e2e8f0" }}>★</span>
                      ))}
                    </div>
                  </div>
                  <span style={{
                    fontSize: 11, padding: "4px 9px", borderRadius: 20, fontWeight: 700, flexShrink: 0,
                    background: allDone ? c.bg : left > 2 ? "#fef3c7" : "#f1f5f9",
                    color:      allDone ? c.text : left > 2 ? "#92400e" : "#64748b",
                  }}>
                    {allDone ? "All done 🎉" : list.length === 0 ? "No tasks" : `${left} left`}
                  </span>
                </div>

                {/* Stats row */}
                <div style={{ display: "flex", gap: 0, marginBottom: 14, background: "#f8fafc", borderRadius: 10, overflow: "hidden" }}>
                  {[
                    { n: list.length, lbl: "Tasks"  },
                    { n: done,        lbl: "Done",  color: c.accent },
                    { n: left,        lbl: "To Do", color: left > 0 ? "#f59e0b" : "#22c55e" },
                  ].map(({ n, lbl, color }, i, arr) => (
                    <div key={lbl} style={{
                      flex: 1, textAlign: "center", padding: "10px 0",
                      borderRight: i < arr.length - 1 ? "1px solid #f1f5f9" : "none",
                    }}>
                      <div style={{ fontSize: 20, fontWeight: 800, color: color || "#0f172a", lineHeight: 1 }}>{n}</div>
                      <div style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: 3 }}>{lbl}</div>
                    </div>
                  ))}
                </div>

                {/* Progress bar */}
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>Progress</span>
                    <span style={{ fontSize: 11, fontWeight: 800, color: c.text }}>{pct}%</span>
                  </div>
                  <div style={{ height: 7, background: "#f1f5f9", borderRadius: 4 }}>
                    <div style={{ width: `${pct}%`, height: 7, background: c.accent, borderRadius: 4, transition: "width 0.4s ease" }} />
                  </div>
                </div>

                {/* Task preview */}
                <div style={{ flex: 1, marginBottom: 16 }}>
                  {list.slice(0, 3).map(t => (
                    <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", borderBottom: "1px solid #f8fafc" }}>
                      <div style={{
                        width: 14, height: 14, borderRadius: "50%", flexShrink: 0,
                        border: `2px solid ${t.done ? c.accent : "#d1d5db"}`,
                        background: t.done ? c.accent : "transparent",
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}>
                        {t.done && <span style={{ color: "#fff", fontSize: 7, fontWeight: 800 }}>✓</span>}
                      </div>
                      <span style={{ flex: 1, fontSize: 12, color: t.done ? "#94a3b8" : "#334155", textDecoration: t.done ? "line-through" : "none" }}>
                        {t.text}
                      </span>
                      <span style={{ fontSize: 10, color: "#94a3b8", whiteSpace: "nowrap" }}>{t.dueTime}</span>
                    </div>
                  ))}
                  {list.length > 3 && (
                    <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 6 }}>+{list.length - 3} more tasks</div>
                  )}
                  {list.length === 0 && (
                    <div style={{ fontSize: 12, color: "#94a3b8" }}>No tasks assigned yet.</div>
                  )}
                </div>

                {/* Action buttons */}
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={() => { setScreen("tasks"); setMemberFilter(key); setNavItem("chores"); }}
                    style={{ ...btnGhost, flex: 1, textAlign: "center", padding: "9px 0" }}
                  >
                    View Tasks
                  </button>
                  <button
                    onClick={() => setEditTask({ text: "", assignee: key, dueTime: "" })}
                    style={{
                      flex: 1, padding: "9px 0", borderRadius: 8, border: "none",
                      background: c.accent, color: "#fff", fontSize: 13, fontWeight: 700,
                      cursor: "pointer", textAlign: "center",
                    }}
                  >
                    + Add Task
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ height: 32 }} />
      </>
    );
  };

  // ── Schedule Screen ──────────────────────────────────────────────────────────

  const ScheduleScreen = () => {
    const slots = [
      { label: "AM",   test: h => h < 12 },
      { label: "3pm",  test: h => h >= 12 && h < 17 },
      { label: "5pm+", test: h => h >= 17 },
    ];

    return (
      <>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: "#0f172a" }}>This Week</h1>
              <span style={{ fontSize: 12, padding: "3px 11px", borderRadius: 20, background: "#f0fdf4", color: "#22c55e", fontWeight: 700, border: "1px solid #bbf7d0" }}>
                Schedule
              </span>
            </div>
            <p style={{ margin: "5px 0 0", fontSize: 13, color: "#64748b" }}>{dateStr}</p>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: 12, padding: "4px 12px", borderRadius: 20, background: C.lucas.bg, color: C.lucas.text, fontWeight: 700 }}>Lucas</span>
            <span style={{ fontSize: 12, padding: "4px 12px", borderRadius: 20, background: C.olivia.bg, color: C.olivia.text, fontWeight: 700 }}>Olivia</span>
            <button onClick={() => setShowAddEvent(true)} style={btnDark}>+ Event</button>
          </div>
        </div>

        <PrimaryTabs />

        <div style={{
          background: "#fff", borderRadius: 14, overflow: "hidden",
          border: "1px solid #f1f5f9",
          boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
        }}>
          <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                <th style={{ width: 56, padding: "12px 14px", fontSize: 11, color: "#94a3b8", fontWeight: 700, textAlign: "left", borderBottom: "1px solid #f1f5f9" }} />
                {DAYS.map(d => (
                  <th key={d} style={{ padding: "12px 8px", fontSize: 13, fontWeight: 700, color: "#334155", borderBottom: "1px solid #f1f5f9", textAlign: "center" }}>{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slots.map(({ label, test }) => (
                <tr key={label}>
                  <td style={{ padding: "12px 14px", fontSize: 12, fontWeight: 600, color: "#94a3b8", verticalAlign: "top", background: "#fafafa", borderRight: "1px solid #f8fafc" }}>
                    {label}
                  </td>
                  {DAYS.map(day => {
                    const evs = schedule.filter(e => e.day === day && test(parseHour(e.time)));
                    return (
                      <td key={day} style={{ padding: "6px 5px", verticalAlign: "top", borderBottom: "1px solid #f8fafc" }}>
                        {evs.map(ev => (
                          <div key={ev.id} style={{
                            borderRadius: 8, padding: "6px 8px", marginBottom: 4,
                            fontSize: 11, fontWeight: 600, lineHeight: 1.35,
                            background: C[ev.kid].bg, color: C[ev.kid].text,
                            position: "relative", paddingRight: 18,
                          }}>
                            {ev.title}
                            <div style={{ fontSize: 10, opacity: 0.65, fontWeight: 400, marginTop: 2 }}>{ev.time}</div>
                            <button onClick={() => removeEvent(ev.id)} style={{
                              position: "absolute", top: 4, right: 5,
                              background: "transparent", border: "none", cursor: "pointer",
                              fontSize: 9, color: C[ev.kid].text, opacity: 0.5, padding: 0, lineHeight: 1,
                            }}>✕</button>
                          </div>
                        ))}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ height: 32 }} />
      </>
    );
  };

  // ── Tasks Screen ─────────────────────────────────────────────────────────────

  const TasksScreen = () => {
    const allMembers = [
      { key: "dad",    name: "Dad",    role: "Parent", list: dadTasks    },
      { key: "mum",    name: "Mum",    role: "Parent", list: mumTasks    },
      { key: "lucas",  name: "Lucas",  role: "13 yrs", list: lucasTasks  },
      { key: "olivia", name: "Olivia", role: "5 yrs",  list: oliviaTasks },
    ];
    const filtered = memberFilter === "all" ? allMembers : allMembers.filter(m => m.key === memberFilter);

    return (
      <>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: "#0f172a" }}>Tasks</h1>
              <span style={{ fontSize: 12, padding: "3px 11px", borderRadius: 20, background: "#fef3c7", color: "#92400e", fontWeight: 700, border: "1px solid #fde68a" }}>
                {totalLeft} remaining
              </span>
            </div>
            <p style={{ margin: "5px 0 0", fontSize: 13, color: "#64748b" }}>All family tasks — {dateStr}</p>
          </div>
          <button onClick={() => setEditTask({ text: "", assignee: "dad", dueTime: "" })} style={btnDark}>
            + Add Task
          </button>
        </div>

        <PrimaryTabs />

        {/* Member filter pills */}
        <div style={{ display: "flex", gap: 6, marginBottom: 20 }}>
          {[
            { key: "all",    label: "All" },
            { key: "dad",    label: "Dad" },
            { key: "mum",    label: "Mum" },
            { key: "lucas",  label: "Lucas" },
            { key: "olivia", label: "Olivia" },
          ].map(({ key, label }) => {
            const active = memberFilter === key;
            return (
              <button key={key} onClick={() => setMemberFilter(key)} style={{
                padding: "6px 16px", borderRadius: 20, border: "none", cursor: "pointer",
                fontSize: 13, fontWeight: active ? 700 : 500,
                background: active ? (key === "all" ? "#0f172a" : C[key]?.accent) : "#f1f5f9",
                color: active ? "#fff" : "#475569",
                transition: "all 0.15s",
              }}>{label}</button>
            );
          })}
        </div>

        {/* Task groups */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {filtered.map(({ key, name, role, list }) => {
            const done = list.filter(t => t.done).length;
            const c = C[key];
            const pct = list.length ? Math.round(done / list.length * 100) : 0;

            return (
              <div key={key} style={{
                background: "#fff", borderRadius: 14, overflow: "hidden",
                border: "1px solid #f1f5f9",
                boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
              }}>
                {/* Group header */}
                <div style={{ padding: "14px 20px 12px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid #f8fafc" }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: "50%", flexShrink: 0,
                    background: c.bg, border: `2px solid ${c.ring}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 15, fontWeight: 800, color: c.text,
                  }}>{name[0]}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>{name}</div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>{role} · {done}/{list.length} done</div>
                  </div>
                  {/* Mini progress */}
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 100, height: 6, background: "#f1f5f9", borderRadius: 3 }}>
                      <div style={{ width: `${pct}%`, height: 6, background: c.accent, borderRadius: 3, transition: "width 0.3s" }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: c.text, minWidth: 34 }}>{pct}%</span>
                  </div>
                  <button
                    onClick={() => setEditTask({ text: "", assignee: key, dueTime: "" })}
                    style={{ padding: "6px 14px", borderRadius: 8, background: c.bg, color: c.text, border: "none", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                  >
                    + Add
                  </button>
                </div>

                {/* Task rows */}
                {list.length === 0 && (
                  <div style={{ padding: "14px 20px", fontSize: 13, color: "#94a3b8" }}>No tasks yet.</div>
                )}
                {list.map(t => (
                  <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 20px", borderBottom: "1px solid #f9fafb" }}>
                    <button onClick={() => toggleTask(t.id)} style={{
                      width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
                      border: `2px solid ${t.done ? c.accent : "#d1d5db"}`,
                      background: t.done ? c.accent : "transparent",
                      cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.15s",
                    }}>
                      {t.done && <span style={{ color: "#fff", fontSize: 9, fontWeight: 800 }}>✓</span>}
                    </button>
                    <span style={{ flex: 1, fontSize: 14, color: t.done ? "#94a3b8" : "#334155", textDecoration: t.done ? "line-through" : "none" }}>
                      {t.text}
                    </span>
                    <span style={{ fontSize: 12, color: "#94a3b8", minWidth: 55, textAlign: "right" }}>{t.dueTime || "—"}</span>
                    <button onClick={() => setEditTask({ ...t })} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, opacity: 0.4, padding: "2px 4px" }}>✏️</button>
                    <button onClick={() => removeTask(t.id)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, opacity: 0.4, padding: "2px 4px" }}>🗑</button>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
        <div style={{ height: 32 }} />
      </>
    );
  };

  // ─── Render ───────────────────────────────────────────────────────────────────

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'Inter', system-ui, sans-serif", overflow: "hidden", background: "#f8fafc", position: "relative" }}>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

      {/* Decorative background blobs */}
      <div style={{ position: "fixed", top: -200, left: 160, width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(99,102,241,0.07) 0%, transparent 65%)", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "fixed", bottom: -200, right: -100, width: 700, height: 700, borderRadius: "50%", background: "radial-gradient(circle, rgba(236,72,153,0.06) 0%, transparent 65%)", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "fixed", top: "40%", right: -150, width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(34,197,94,0.05) 0%, transparent 65%)", pointerEvents: "none", zIndex: 0 }} />

      <Sidebar />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", position: "relative", zIndex: 1 }}>
        <Header />
        <main style={{ flex: 1, overflowY: "auto", padding: "28px 32px" }}>
          {screen === "overview"  && <OverviewScreen />}
          {screen === "schedule"  && <ScheduleScreen />}
          {screen === "tasks"     && <TasksScreen />}
        </main>
      </div>

      {/* ── Task modal ── */}
      {editTask !== null && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 500, backdropFilter: "blur(3px)" }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 28, width: 440, boxShadow: "0 25px 60px rgba(0,0,0,0.22)" }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", marginBottom: 22 }}>
              {editTask.id ? "Edit Task" : "New Task"}
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>Task</label>
              <input
                autoFocus
                placeholder="What needs doing?"
                value={editTask.text}
                onChange={e => setEditTask({ ...editTask, text: e.target.value })}
                onKeyDown={e => e.key === "Enter" && commitTask()}
                style={fld}
              />
            </div>
            <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>Assign to</label>
                <select value={editTask.assignee} onChange={e => setEditTask({ ...editTask, assignee: e.target.value })} style={fld}>
                  <option value="dad">Dad</option>
                  <option value="mum">Mum</option>
                  <option value="lucas">Lucas</option>
                  <option value="olivia">Olivia</option>
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>Due time</label>
                <input
                  placeholder="e.g. 4:00pm"
                  value={editTask.dueTime}
                  onChange={e => setEditTask({ ...editTask, dueTime: e.target.value })}
                  style={fld}
                />
              </div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={commitTask} style={{ ...btnDark, flex: 1, justifyContent: "center", padding: "11px 0" }}>
                {editTask.id ? "Save Changes" : "Add Task"}
              </button>
              <button onClick={() => setEditTask(null)} style={{ flex: 1, padding: "11px 0", borderRadius: 8, background: "#f1f5f9", color: "#475569", border: "none", fontSize: 14, cursor: "pointer" }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Add event modal ── */}
      {showAddEvent && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 500, backdropFilter: "blur(3px)" }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 28, width: 440, boxShadow: "0 25px 60px rgba(0,0,0,0.22)" }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", marginBottom: 22 }}>Add Schedule Event</div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>Event name</label>
              <input
                autoFocus
                placeholder="e.g. Swimming"
                value={newEvent.title}
                onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                onKeyDown={e => e.key === "Enter" && commitEvent()}
                style={fld}
              />
            </div>
            <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>For</label>
                <select value={newEvent.kid} onChange={e => setNewEvent({ ...newEvent, kid: e.target.value })} style={fld}>
                  <option value="lucas">Lucas</option>
                  <option value="olivia">Olivia</option>
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>Day</label>
                <select value={newEvent.day} onChange={e => setNewEvent({ ...newEvent, day: e.target.value })} style={fld}>
                  {DAYS.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>Time</label>
                <input
                  placeholder="4:00pm"
                  value={newEvent.time}
                  onChange={e => setNewEvent({ ...newEvent, time: e.target.value })}
                  style={fld}
                />
              </div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={commitEvent} style={{ ...btnDark, flex: 1, justifyContent: "center", padding: "11px 0" }}>
                Add Event
              </button>
              <button onClick={() => setShowAddEvent(false)} style={{ flex: 1, padding: "11px 0", borderRadius: 8, background: "#f1f5f9", color: "#475569", border: "none", fontSize: 14, cursor: "pointer" }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
