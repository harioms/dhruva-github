import { useState, useEffect, useMemo } from "react";

/* ─────────────────────────────────────────────────────────
   DHRUVA · The Founder's Dashboard — Tagglabs Experiential
   North Star: FY29 IPO @ ₹200 Cr · FY27 ₹45 Cr non-negotiable
   Morning Brief (cream) · Midnight Session (ink & gold)
   ───────────────────────────────────────────────────────── */

const C = {
  paper: "#F6F1E4", paper2: "#EFE7D2", ink: "#131110", ink2: "#3A352E",
  ink3: "#6B6354", rule: "#D9CFB8", saffron: "#A8431F", gold: "#B8860B",
  goldL: "#D4A92B", navy: "#1B3A5C", sage: "#3E6B4A", warn: "#A03020",
  mid: "#14120F", mid2: "#1E1A15", midRule: "#3A332A", cream: "#EDE4CE",
};

const STORAGE_KEY = "dhruva_founder_dashboard_v1";
/* Storage shim — uses Claude's window.storage when present, localStorage on the web */
const storage = (typeof window !== "undefined" && window.storage) ? window.storage : {
  get: async (k) => { const v = localStorage.getItem(k); if (v === null) throw new Error("not found"); return { key: k, value: v }; },
  set: async (k, v) => { localStorage.setItem(k, v); return { key: k, value: v }; },
};
const TODAY = () => new Date().toISOString().slice(0, 10);
const daysSince = (iso) => iso ? Math.floor((Date.now() - new Date(iso).getTime()) / 86400000) : 999;
const daysUntil = (iso) => iso ? Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000) : null;
const fmtD = (iso) => iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—";

/* ── SEED DATA — assumptive, corrected at Day-1 intake ── */
const SEED_OPPS = [
  { id: "efactor", name: "E-Factor Structured Retainer", value: "₹3–5 Cr/yr · ~₹1 Cr now", stage: "Terms sent", next: "Get signing date from Samit & Jai", deadline: "2026-06-20", critical: true },
  { id: "efar", name: "E-Factor AR Recovery", value: "₹3.02 Cr", stage: "Tied to retainer", next: "Bundle tranche schedule with signing", deadline: "2026-07-15", critical: true },
  { id: "pni-kumbh", name: "Kumbh Haridwar + Ujjain (P&I JV)", value: "₹100 Cr+ combined", stage: "DPRs sent", next: "Terms-of-engagement meeting with P&I", deadline: "2026-06-25", critical: true },
  { id: "katha", name: "KATHA · Ramayana Pilot", value: "₹1.4–3.65 Cr pilot rev", stage: "Playbook done", next: "VENUE LOCK — binding constraint", deadline: "2026-06-30", critical: true },
  { id: "mgiri", name: "MGIRI Gandhi Smriti, Wardha", value: "Delivery", stage: "Execution", next: "Weekly slip review vs Oct 2", deadline: "2026-10-02", critical: true },
  { id: "hcl", name: "HCL Bytes of Time", value: "Delivery", stage: "Execution", next: "25-node interface freeze", deadline: "2026-08-11", critical: true },
  { id: "nashik", name: "Nashik Simhastha Kumbh Heritage Centre", value: "₹100–150 Cr", stage: "RFP + SOW done", next: "JV capital partner conversation (Path A)", deadline: "2026-07-31", critical: false },
  { id: "mita", name: "MITA Ayodhya (ZHA + ATB)", value: "₹750 Cr program", stage: "Sub-consultant", next: "Stage-3 scope confirmation", deadline: null, critical: false },
  { id: "npm", name: "National Postal Museum", value: "Handover", stage: "Near handover", next: "Close LD-clause legal exposure", deadline: null, critical: false },
  { id: "keshav", name: "Keshav Kunj (RSS Centenary)", value: "TBD", stage: "Active", next: "Next milestone confirmation", deadline: null, critical: false },
  { id: "amber", name: "Amber Fort L&S (RTDC)", value: "₹18.5 Cr", stage: "Tender", next: "Bid decision + consortium", deadline: null, critical: false },
  { id: "gail", name: "GAIL GTI Noida", value: "₹55–65 Cr", stage: "Analysed", next: "Go/No-Go with CBO lens", deadline: null, critical: false },
  { id: "paika", name: "Paika Rebellion Museum (EIL/IOF)", value: "EOI", stage: "EOI", next: "Submission status check", deadline: null, critical: false },
  { id: "shift", name: "SHIFTLabs JV (Sanjay Prakash)", value: "Strategic", stage: "LOI drafted", next: "LOI signature", deadline: null, critical: false },
];

const SEED_INITS = [
  { id: "cap", cat: "Capital", name: "₹8–15 Cr injection (Paths A–E)", status: "live", note: "Target 30 June" },
  { id: "vendor", cat: "Capital", name: "Vendor repayment schedule released", status: "live", note: "Committed 5 June — verify sent" },
  { id: "pulse", cat: "AI Workflows", name: "W01 · Project Pulse", status: "building", note: "First loop · Abhilash" },
  { id: "vwatch", cat: "AI Workflows", name: "W02 · Vendor & Milestone Watch", status: "queued", note: "After W01 live" },
  { id: "triage", cat: "AI Workflows", name: "W03 · Client Comms Triage", status: "queued", note: "Needs Chief of Staff" },
  { id: "cfo", cat: "Hires", name: "CFO (Q1 FY27)", status: "live", note: "Highest-leverage hire" },
  { id: "cos", cat: "Hires", name: "Chief of Staff (Q1 FY27)", status: "live", note: "Owns workflows + creditor channel" },
  { id: "m04", cat: "Leverage", name: "M04 · Publish the Tagglabs Method", status: "queued", note: "Immersion Protocol → book" },
  { id: "m12", cat: "Leverage", name: "M12 · Investor letter #1 (50 anchors)", status: "queued", note: "Q1 FY27" },
  { id: "m10", cat: "Leverage", name: "M10 · Subcontractor → Principal arc", status: "live", note: "50% → 25% by FY27 end" },
  { id: "m07", cat: "Leverage", name: "M07 · Senior Advisor Council", status: "queued", note: "Q2 · after CFO" },
  { id: "m08", cat: "Leverage", name: "M08 · Govt empanelments (8–10)", status: "live", note: "Pankaj · rolling" },
];

const SEED_GOALS = {
  fy29: "IPO at ₹200 Cr revenue · FY29",
  fy27Target: 45, fy27Booked: 0,
  quarters: [
    { id: "q1", name: "Q1 · Jun–Aug 26", gate: "Capital stabilised (₹8–15 Cr) · E-Factor signed · CFO + CoS hired · KATHA venue locked", rev: 8, booked: 0 },
    { id: "q2", name: "Q2 · Sep–Nov 26", gate: "MGIRI delivered Oct 2 · KATHA festival run · Advisor Council seated", rev: 12, booked: 0 },
    { id: "q3", name: "Q3 · Dec–Feb 27", gate: "Consolidation · 3–4 empanelments closed · first publication out", rev: 12, booked: 0 },
    { id: "q4", name: "Q4 · Mar–May 27", gate: "₹45 Cr closed · DRHP narrative begun · year-end leverage audit", rev: 13, booked: 0 },
  ],
};

const INTAKE_QS = [
  { id: "cash", label: "Net bank position today (₹ lakh, negative if OD)", hint: "Last known: −₹62.8 L net · HDFC OD −₹98.8 L", type: "text" },
  { id: "ar", label: "Total receivables outstanding (₹ Cr)", hint: "E-Factor alone: ₹3.02 Cr", type: "text" },
  { id: "wage", label: "Monthly wage bill (₹ lakh)", hint: "The number the quarterly advances must cover", type: "text" },
  { id: "head", label: "Headcount today", hint: "Last known ~80", type: "text" },
  { id: "fy27locked", label: "Confirm: ₹45 Cr FY27 is NON-NEGOTIABLE. Type YES.", hint: "The dashboard will hold you to it.", type: "text" },
  { id: "fear", label: "The one risk that most threatens ₹45 Cr right now", hint: "Be honest — the engine will use this.", type: "long" },
  { id: "commit", label: "Commit: morning brief + midnight answers, daily. Type I COMMIT.", hint: "Streak is tracked. Broken streaks get interrogated.", type: "text" },
];

/* ── AI ENGINE ── */
async function callClaude(prompt) {
  const headers = {
    "Content-Type": "application/json",
    "anthropic-version": "2023-06-01",
    "anthropic-dangerous-direct-browser-access": "true",
  };
  const key = import.meta.env?.VITE_ANTHROPIC_API_KEY;
  if (key) headers["x-api-key"] = key;
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514", max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const data = await res.json();
  const text = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("\n");
  return JSON.parse(text.replace(/```json|```/g, "").trim());
}

function briefPrompt(S) {
  const opps = S.opps.map(o => `- ${o.name} | stage: ${o.stage} | next: ${o.next} | ${o.deadline ? daysUntil(o.deadline) + "d to deadline" : "no deadline"} | ${daysSince(o.lastTouch)}d since last touch${o.critical ? " | CRITICAL" : ""}`).join("\n");
  const inits = S.inits.map(i => `- [${i.cat}] ${i.name} (${i.status}) ${i.note}`).join("\n");
  const last = S.checkins.slice(-2).map(c => `${c.date}: ${(c.answers || []).map((a, i) => `Q:${(c.brief[i] || {}).q} A:${a}`).join(" · ")}`).join("\n") || "No prior check-ins.";
  const dec = S.decisions.filter(d => !d.outcome && d.reviewBy && daysUntil(d.reviewBy) <= 0).map(d => `- "${d.decision}" (review overdue)`).join("\n") || "None.";
  return `You are the Interrogation Engine of DHRUVA, the founder's dashboard for Tagglabs Experiential (cultural infrastructure firm, Gurugram). Founder: Hariom Seth. NON-NEGOTIABLE: ₹45 Cr revenue FY27, IPO at ₹200 Cr FY29. Today: ${TODAY()}.
Context — intake: cash ${S.intake.cash || "?"} L, AR ${S.intake.ar || "?"} Cr, wage bill ${S.intake.wage || "?"} L/mo, headcount ${S.intake.head || "?"}. Founder's named top risk: "${S.intake.fear || "?"}".
FY27 booked so far: ₹${S.goals.fy27Booked} Cr of ₹45 Cr.
OPPORTUNITIES:\n${opps}\nINITIATIVES:\n${inits}\nLAST CHECK-INS:\n${last}\nOVERDUE DECISION REVIEWS:\n${dec}
Generate today's morning brief: exactly 6 hard, specific, data-driven questions. Rules: reference real numbers and day-counts from the data; prioritise critical items, approaching deadlines (<25d), stale items (>7d untouched), and vague answers in past check-ins; at least one question on cash/capital, one on the most urgent deadline, one follow-up on a past answer or stated risk; no soft questions, no praise; each under 35 words.
Respond ONLY with JSON, no markdown fences: {"questions":[{"q":"...","why":"one-line reason this matters today","sev":"red|amber"}]}`;
}

function verdictPrompt(S, brief, answers) {
  const qa = brief.map((b, i) => `Q: ${b.q}\nA: ${answers[i] || "(no answer)"}`).join("\n");
  return `You are the Interrogation Engine of DHRUVA (Tagglabs founder dashboard). Non-negotiable: ₹45 Cr FY27. Today: ${TODAY()}. The founder answered tonight's midnight session:\n${qa}\nAssess with brutal honesty but respect. Identify: evasive or vague answers, real progress, the single biggest exposure revealed. Then set tomorrow's 3 actions — concrete, doable in a day, traced to ₹45 Cr.
Respond ONLY with JSON, no markdown fences: {"verdict":"3-4 sentences, direct, second person","flags":["max 3 short flags"],"tomorrow":["3 concrete actions"]}`;
}

/* ── UI PRIMITIVES ── */
const Mono = ({ children, c = C.ink3, sz = 10, style }) => (
  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: sz, letterSpacing: "0.14em", textTransform: "uppercase", color: c, fontWeight: 600, ...style }}>{children}</span>
);
const Btn = ({ children, onClick, kind = "solid", dark, disabled, style }) => (
  <button onClick={onClick} disabled={disabled} style={{
    fontFamily: "'JetBrains Mono', monospace", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase",
    padding: "10px 18px", cursor: disabled ? "default" : "pointer", border: "1px solid",
    background: kind === "solid" ? (dark ? C.gold : C.ink) : "transparent",
    color: kind === "solid" ? (dark ? C.mid : C.paper) : (dark ? C.cream : C.ink),
    borderColor: kind === "solid" ? (dark ? C.gold : C.ink) : (dark ? C.midRule : C.ink),
    opacity: disabled ? 0.45 : 1, fontWeight: 700, ...style,
  }}>{children}</button>
);
const sevColor = (s) => s === "red" ? C.warn : s === "amber" ? C.gold : C.sage;
const ragOf = (o) => {
  const du = o.deadline ? daysUntil(o.deadline) : null;
  const stale = daysSince(o.lastTouch);
  if ((du !== null && du <= 10) || stale > 14) return C.warn;
  if ((du !== null && du <= 25) || stale > 7) return C.gold;
  return C.sage;
};

/* ── ROOT ── */
export default function App() {
  const [S, setS] = useState(null);
  const [tab, setTab] = useState("command");
  const [loading, setLoading] = useState(true);
  const hour = new Date().getHours();
  const midnight = hour >= 21 || hour < 4;

  useEffect(() => {
    (async () => {
      try {
        const r = await storage.get(STORAGE_KEY);
        setS(JSON.parse(r.value));
      } catch {
        setS({
          intakeComplete: false, intake: {},
          opps: SEED_OPPS.map(o => ({ ...o, lastTouch: TODAY() })),
          inits: SEED_INITS, goals: SEED_GOALS, checkins: [], decisions: [], streak: 0,
        });
      }
      setLoading(false);
    })();
  }, []);

  const save = async (next) => {
    setS(next);
    try { await storage.set(STORAGE_KEY, JSON.stringify(next)); } catch (e) { console.error("save failed", e); }
  };

  if (loading) return <Frame midnight={false}><div style={{ padding: 80, textAlign: "center" }}><Mono>Loading DHRUVA…</Mono></div></Frame>;
  if (!S.intakeComplete) return <Frame midnight={false}><Intake S={S} save={save} /></Frame>;

  return (
    <Frame midnight={midnight && tab === "checkin"}>
      <Header S={S} midnight={midnight && tab === "checkin"} />
      <Nav tab={tab} setTab={setTab} S={S} midnight={midnight && tab === "checkin"} />
      <div style={{ padding: "20px 22px 60px" }}>
        {tab === "command" && <Command S={S} save={save} setTab={setTab} midnight={midnight} />}
        {tab === "checkin" && <CheckIn S={S} save={save} midnight={midnight} />}
        {tab === "goals" && <Goals S={S} save={save} />}
        {tab === "radar" && <Radar S={S} save={save} />}
        {tab === "inits" && <Inits S={S} save={save} />}
        {tab === "log" && <Log S={S} save={save} />}
      </div>
    </Frame>
  );
}

function Frame({ children, midnight }) {
  return (
    <div style={{ minHeight: "100vh", background: midnight ? C.mid : C.paper, color: midnight ? C.cream : C.ink, fontFamily: "Georgia, 'Times New Roman', serif", transition: "background 0.6s ease" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,400;1,9..144,600&family=JetBrains+Mono:wght@400;600;700&display=swap');
        * { box-sizing: border-box; } textarea, input { font-family: Georgia, serif; }
        ::placeholder { color: #9a917e; opacity: 1; }
        button:focus-visible, input:focus-visible, textarea:focus-visible { outline: 2px solid ${C.gold}; outline-offset: 2px; }`}</style>
      <div style={{ maxWidth: 880, margin: "0 auto" }}>{children}</div>
    </div>
  );
}

function Header({ S, midnight }) {
  const fyEnd = daysUntil("2027-05-31");
  const pct = Math.min(100, Math.round((S.goals.fy27Booked / S.goals.fy27Target) * 100));
  return (
    <div style={{ padding: "22px 22px 14px", borderBottom: `2px solid ${midnight ? C.gold : C.ink}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8 }}>
        <div>
          <div style={{ fontFamily: "'Fraunces', Georgia, serif", fontSize: 30, fontWeight: 700, fontStyle: "italic", color: midnight ? C.goldL : C.ink }}>
            Dhruva<span style={{ color: C.saffron }}>.</span>
          </div>
          <Mono c={midnight ? C.cream : C.ink3}>ध्रुव · The fixed star · Founder's instrument</Mono>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 600, color: midnight ? C.cream : C.ink }}>
            ₹{S.goals.fy27Booked}<span style={{ color: C.ink3, fontSize: 15 }}> / ₹{S.goals.fy27Target} Cr</span>
          </div>
          <Mono c={C.saffron}>FY27 non-negotiable · {fyEnd}d left · streak {S.streak}🔥</Mono>
        </div>
      </div>
      <div style={{ marginTop: 12, height: 5, background: midnight ? C.mid2 : C.paper2, border: `1px solid ${midnight ? C.midRule : C.rule}` }}>
        <div style={{ width: `${pct}%`, height: "100%", background: pct < 40 ? C.warn : pct < 75 ? C.gold : C.sage, transition: "width 0.4s" }} />
      </div>
    </div>
  );
}

function Nav({ tab, setTab, S, midnight }) {
  const today = TODAY();
  const done = S.checkins.some(c => c.date === today && c.completedAt);
  const tabs = [
    ["command", "Command"], ["checkin", done ? "Check-in ✓" : "Check-in ●"],
    ["goals", "Goal Tree"], ["radar", "Radar"], ["inits", "Initiatives"], ["log", "Decisions"],
  ];
  return (
    <div style={{ display: "flex", gap: 2, padding: "0 22px", borderBottom: `1px solid ${midnight ? C.midRule : C.rule}`, overflowX: "auto" }}>
      {tabs.map(([k, label]) => (
        <button key={k} onClick={() => setTab(k)} style={{
          fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5, letterSpacing: "0.1em", textTransform: "uppercase",
          padding: "12px 13px", border: "none", cursor: "pointer", background: "transparent", whiteSpace: "nowrap",
          color: tab === k ? C.saffron : (midnight ? C.cream : C.ink3), fontWeight: 700,
          borderBottom: tab === k ? `3px solid ${C.saffron}` : "3px solid transparent",
        }}>{label}</button>
      ))}
    </div>
  );
}

/* ── DAY-1 INTAKE ── */
function Intake({ S, save }) {
  const [step, setStep] = useState(-1);
  const [vals, setVals] = useState({});
  const [err, setErr] = useState("");
  if (step === -1) return (
    <div style={{ padding: "60px 26px", textAlign: "center" }}>
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: 16, color: C.saffron, fontStyle: "italic" }}>ॐ</div>
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: 44, fontWeight: 700, fontStyle: "italic", margin: "10px 0 4px" }}>Dhruva<span style={{ color: C.saffron }}>.</span></div>
      <Mono>The fixed star · Day-One Intake</Mono>
      <p style={{ maxWidth: 520, margin: "26px auto", fontSize: 17, lineHeight: 1.65, color: C.ink2 }}>
        Before this instrument shows you anything, it interrogates you. Seven questions establish the status quo —
        cash, receivables, wage bill, your honest fear. The goals are already loaded: <b>₹45 Cr FY27, non-negotiable. IPO at ₹200 Cr, FY29.</b> They cannot be edited downward.
      </p>
      <Btn onClick={() => setStep(0)}>Begin the intake →</Btn>
    </div>
  );
  const q = INTAKE_QS[step];
  const submit = () => {
    const v = (vals[q.id] || "").trim();
    if (!v) { setErr("An answer is required. The instrument does not accept silence."); return; }
    if (q.id === "fy27locked" && v.toUpperCase() !== "YES") { setErr('Type YES. ₹45 Cr is the floor — confirm it.'); return; }
    if (q.id === "commit" && v.toUpperCase() !== "I COMMIT") { setErr('Type I COMMIT — the cadence is the system.'); return; }
    setErr("");
    if (step < INTAKE_QS.length - 1) setStep(step + 1);
    else save({ ...S, intake: vals, intakeComplete: true });
  };
  return (
    <div style={{ padding: "50px 26px", maxWidth: 600, margin: "0 auto" }}>
      <Mono c={C.saffron}>Intake · {step + 1} of {INTAKE_QS.length}</Mono>
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: 25, fontWeight: 600, margin: "14px 0 6px", lineHeight: 1.3 }}>{q.label}</div>
      <div style={{ fontSize: 14, fontStyle: "italic", color: C.ink3, marginBottom: 18 }}>{q.hint}</div>
      {q.type === "long" ? (
        <textarea value={vals[q.id] || ""} onChange={e => setVals({ ...vals, [q.id]: e.target.value })} rows={4}
          style={{ width: "100%", padding: 14, fontSize: 16, background: "#fff", border: `1.5px solid ${C.ink}`, resize: "vertical" }} />
      ) : (
        <input value={vals[q.id] || ""} onChange={e => setVals({ ...vals, [q.id]: e.target.value })}
          onKeyDown={e => e.key === "Enter" && submit()}
          style={{ width: "100%", padding: 14, fontSize: 16, background: "#fff", border: `1.5px solid ${C.ink}` }} />
      )}
      {err && <div style={{ color: C.warn, fontSize: 14, fontStyle: "italic", marginTop: 10 }}>{err}</div>}
      <div style={{ marginTop: 20, display: "flex", gap: 10 }}>
        {step > 0 && <Btn kind="ghost" onClick={() => setStep(step - 1)}>← Back</Btn>}
        <Btn onClick={submit}>{step === INTAKE_QS.length - 1 ? "Complete intake → open Dhruva" : "Next →"}</Btn>
      </div>
    </div>
  );
}

/* ── COMMAND ── */
function Command({ S, save, setTab, midnight }) {
  const alerts = useMemo(() => {
    const a = [];
    S.opps.forEach(o => {
      const du = o.deadline ? daysUntil(o.deadline) : null;
      if (du !== null && du <= 25 && du >= 0) a.push({ sev: du <= 10 ? "red" : "amber", t: `${o.name} — ${du} days to deadline (${fmtD(o.deadline)})` });
      if (du !== null && du < 0) a.push({ sev: "red", t: `${o.name} — deadline PASSED ${-du}d ago. Resolve or re-date.` });
      if (daysSince(o.lastTouch) > 7 && o.critical) a.push({ sev: "amber", t: `${o.name} — untouched ${daysSince(o.lastTouch)} days. Critical item going cold.` });
    });
    S.decisions.forEach(d => { if (!d.outcome && d.reviewBy && daysUntil(d.reviewBy) <= 0) a.push({ sev: "amber", t: `Decision review overdue: "${d.decision}"` }); });
    const today = TODAY();
    if (!S.checkins.some(c => c.date === today)) a.push({ sev: "amber", t: "Today's brief not yet generated. The engine is waiting." });
    return a.sort((x, y) => (x.sev === "red" ? -1 : 1) - (y.sev === "red" ? -1 : 1));
  }, [S]);
  const last = S.checkins.filter(c => c.completedAt).slice(-1)[0];
  return (
    <div>
      <SecTitle n="01" t="The wire — what needs you today" />
      {alerts.length === 0 && <Empty t="Nothing burning. Either you're ahead — or something isn't being logged. The midnight session will find out which." />}
      {alerts.map((a, i) => (
        <div key={i} style={{ display: "flex", gap: 12, padding: "11px 14px", marginBottom: 6, background: "#fff", borderLeft: `4px solid ${sevColor(a.sev)}`, border: `1px solid ${C.rule}`, borderLeftWidth: 4, borderLeftColor: sevColor(a.sev) }}>
          <Mono c={sevColor(a.sev)} sz={9} style={{ paddingTop: 3 }}>{a.sev}</Mono>
          <div style={{ fontSize: 15.5 }}>{a.t}</div>
        </div>
      ))}
      {last?.verdict?.tomorrow && (
        <>
          <SecTitle n="02" t={`Today's three — set by last midnight session (${last.date})`} />
          {last.verdict.tomorrow.map((t, i) => (
            <div key={i} style={{ display: "flex", gap: 14, padding: "13px 14px", marginBottom: 6, background: C.paper2, border: `1px solid ${C.rule}` }}>
              <span style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic", color: C.saffron, fontWeight: 700, fontSize: 19 }}>{i + 1}.</span>
              <div style={{ fontSize: 16 }}>{t}</div>
            </div>
          ))}
        </>
      )}
      <div style={{ marginTop: 26, padding: 18, border: `1.5px solid ${C.ink}`, background: midnight ? C.ink : "#fff", color: midnight ? C.cream : C.ink, textAlign: "center" }}>
        <Mono c={midnight ? C.goldL : C.saffron}>{midnight ? "It is the midnight window" : "Morning brief available"}</Mono>
        <div style={{ fontFamily: "'Fraunces', serif", fontSize: 20, fontStyle: "italic", margin: "8px 0 14px" }}>
          {midnight ? "The engine has questions. Answer before you sleep." : "Generate today's six questions. Answer them at midnight."}
        </div>
        <Btn dark={midnight} onClick={() => setTab("checkin")}>Open the session →</Btn>
      </div>
    </div>
  );
}

/* ── CHECK-IN (Interrogation Engine) ── */
function CheckIn({ S, save, midnight }) {
  const today = TODAY();
  const existing = S.checkins.find(c => c.date === today);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [answers, setAnswers] = useState(existing?.answers || []);
  const dk = midnight;

  const genBrief = async () => {
    setBusy(true); setErr("");
    try {
      const out = await callClaude(briefPrompt(S));
      const brief = (out.questions || []).slice(0, 7);
      const ci = { date: today, brief, answers: [], verdict: null, completedAt: null };
      await save({ ...S, checkins: [...S.checkins.filter(c => c.date !== today), ci] });
    } catch (e) { setErr("The engine failed to respond. Try again — if it persists, answer yesterday's open items manually in Radar."); }
    setBusy(false);
  };

  const submit = async () => {
    if (!existing) return;
    if (answers.filter(a => (a || "").trim()).length < existing.brief.length) { setErr("Every question gets an answer. 'Don't know' is an answer — silence is not."); return; }
    setBusy(true); setErr("");
    try {
      const v = await callClaude(verdictPrompt(S, existing.brief, answers));
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const kept = S.checkins.some(c => c.date === yesterday && c.completedAt);
      const ci = { ...existing, answers, verdict: v, completedAt: new Date().toISOString() };
      await save({ ...S, checkins: [...S.checkins.filter(c => c.date !== today), ci], streak: kept ? S.streak + 1 : 1 });
    } catch { setErr("Verdict generation failed — answers are typed but not assessed. Try submit again."); }
    setBusy(false);
  };

  return (
    <div>
      <div style={{ textAlign: "center", margin: "8px 0 22px" }}>
        <Mono c={dk ? C.goldL : C.saffron}>{dk ? "मध्यरात्रि · The Midnight Session" : "प्रातः · The Morning Brief"}</Mono>
        <div style={{ fontFamily: "'Fraunces', serif", fontSize: 26, fontStyle: "italic", fontWeight: 600, marginTop: 6 }}>
          {dk ? "Answer with numbers, not adjectives." : "Six questions. Carry them through the day."}
        </div>
      </div>
      {!existing && (
        <div style={{ textAlign: "center", padding: 30 }}>
          <Btn dark={dk} onClick={genBrief} disabled={busy}>{busy ? "The engine is reading everything…" : "Generate today's brief"}</Btn>
        </div>
      )}
      {existing && existing.brief.map((b, i) => (
        <div key={i} style={{ marginBottom: 16, padding: 16, background: dk ? C.mid2 : "#fff", border: `1px solid ${dk ? C.midRule : C.rule}`, borderLeft: `4px solid ${sevColor(b.sev)}` }}>
          <div style={{ display: "flex", gap: 10, alignItems: "baseline" }}>
            <span style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic", color: sevColor(b.sev), fontWeight: 700, fontSize: 18 }}>{String(i + 1).padStart(2, "0")}</span>
            <div style={{ fontSize: 16.5, fontWeight: 600, lineHeight: 1.45 }}>{b.q}</div>
          </div>
          <div style={{ fontSize: 13, fontStyle: "italic", color: dk ? "#9d937c" : C.ink3, margin: "6px 0 10px 30px" }}>{b.why}</div>
          {!existing.completedAt ? (
            <textarea value={answers[i] || ""} onChange={e => { const n = [...answers]; n[i] = e.target.value; setAnswers(n); }}
              placeholder="Numbers. Dates. Names. What actually happened." rows={2}
              style={{ width: "100%", padding: 12, fontSize: 15, background: dk ? C.mid : C.paper, color: dk ? C.cream : C.ink, border: `1px solid ${dk ? C.midRule : C.rule}`, resize: "vertical" }} />
          ) : (
            <div style={{ marginLeft: 30, fontSize: 15.5, color: dk ? C.cream : C.ink2, borderLeft: `2px solid ${C.gold}`, paddingLeft: 12 }}>{existing.answers[i]}</div>
          )}
        </div>
      ))}
      {existing && !existing.completedAt && (
        <div style={{ textAlign: "center", marginTop: 8 }}>
          <Btn dark={dk} onClick={submit} disabled={busy}>{busy ? "The engine is judging…" : "Submit to the engine"}</Btn>
        </div>
      )}
      {existing?.verdict && (
        <div style={{ marginTop: 22, padding: 20, background: dk ? C.mid2 : C.paper2, border: `2px solid ${C.gold}` }}>
          <Mono c={C.gold}>The verdict · {today}</Mono>
          <p style={{ fontSize: 16.5, lineHeight: 1.6, fontStyle: "italic", margin: "10px 0" }}>{existing.verdict.verdict}</p>
          {(existing.verdict.flags || []).map((f, i) => <div key={i} style={{ fontSize: 14, color: C.warn, marginBottom: 4 }}>⚑ {f}</div>)}
          <Mono c={dk ? C.goldL : C.saffron} style={{ display: "block", marginTop: 12 }}>Tomorrow's three</Mono>
          {(existing.verdict.tomorrow || []).map((t, i) => <div key={i} style={{ fontSize: 15.5, marginTop: 6 }}>{i + 1}. {t}</div>)}
        </div>
      )}
      {err && <div style={{ color: C.warn, fontStyle: "italic", textAlign: "center", marginTop: 14 }}>{err}</div>}
      {S.checkins.filter(c => c.completedAt).length > 0 && (
        <details style={{ marginTop: 30 }}>
          <summary style={{ cursor: "pointer" }}><Mono>Past sessions ({S.checkins.filter(c => c.completedAt).length})</Mono></summary>
          {S.checkins.filter(c => c.completedAt).slice().reverse().map(c => (
            <div key={c.date} style={{ padding: "10px 0", borderBottom: `1px solid ${dk ? C.midRule : C.rule}` }}>
              <Mono c={C.gold}>{c.date}</Mono>
              <div style={{ fontSize: 14, fontStyle: "italic", marginTop: 4 }}>{c.verdict?.verdict}</div>
            </div>
          ))}
        </details>
      )}
    </div>
  );
}

/* ── GOAL TREE ── */
function Goals({ S, save }) {
  const upd = (qid, val) => {
    const quarters = S.goals.quarters.map(q => q.id === qid ? { ...q, booked: Number(val) || 0 } : q);
    const fy27Booked = quarters.reduce((s, q) => s + q.booked, 0);
    save({ ...S, goals: { ...S.goals, quarters, fy27Booked } });
  };
  return (
    <div>
      <div style={{ textAlign: "center", padding: "14px 0 22px" }}>
        <Mono c={C.saffron}>The North Star — fixed, like Dhruva</Mono>
        <div style={{ fontFamily: "'Fraunces', serif", fontSize: 30, fontWeight: 700, fontStyle: "italic", marginTop: 6 }}>{S.goals.fy29}</div>
        <div style={{ fontSize: 16, color: C.ink2, marginTop: 4 }}>↑ funded by ↑</div>
        <div style={{ fontFamily: "'Fraunces', serif", fontSize: 23, fontWeight: 600 }}>₹{S.goals.fy27Target} Cr FY27 · <span style={{ color: C.saffron }}>non-negotiable</span></div>
      </div>
      {S.goals.quarters.map(q => {
        const pct = Math.min(100, Math.round((q.booked / q.rev) * 100));
        return (
          <div key={q.id} style={{ marginBottom: 14, padding: 16, background: "#fff", border: `1px solid ${C.rule}`, borderTop: `4px solid ${pct >= 100 ? C.sage : pct > 0 ? C.gold : C.rule}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
              <Mono c={C.navy} sz={11}>{q.name}</Mono>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Mono>booked ₹</Mono>
                <input type="number" value={q.booked} onChange={e => upd(q.id, e.target.value)}
                  style={{ width: 70, padding: "4px 8px", fontSize: 15, border: `1px solid ${C.rule}`, background: C.paper }} />
                <Mono>of ₹{q.rev} Cr gate</Mono>
              </div>
            </div>
            <div style={{ fontSize: 15, marginTop: 8, lineHeight: 1.5 }}>{q.gate}</div>
            <div style={{ marginTop: 10, height: 4, background: C.paper2 }}>
              <div style={{ width: `${pct}%`, height: "100%", background: pct >= 100 ? C.sage : C.gold }} />
            </div>
          </div>
        );
      })}
      <div style={{ fontSize: 13.5, fontStyle: "italic", color: C.ink3, marginTop: 6 }}>
        Quarterly revenue gates are assumptive splits of ₹45 Cr (8/12/12/13). Update booked numbers as contracts close — the engine reads them every morning.
      </div>
    </div>
  );
}

/* ── RADAR ── */
function Radar({ S, save }) {
  const [edit, setEdit] = useState(null);
  const touch = (id) => save({ ...S, opps: S.opps.map(o => o.id === id ? { ...o, lastTouch: TODAY() } : o) });
  const upd = (id, field, val) => save({ ...S, opps: S.opps.map(o => o.id === id ? { ...o, [field]: val } : o) });
  const sorted = [...S.opps].sort((a, b) => (a.critical === b.critical ? 0 : a.critical ? -1 : 1));
  return (
    <div>
      <SecTitle n="—" t="Every live opportunity · stalest and most urgent first" />
      {sorted.map(o => {
        const rag = ragOf(o); const du = o.deadline ? daysUntil(o.deadline) : null;
        return (
          <div key={o.id} style={{ marginBottom: 10, padding: "13px 15px", background: "#fff", border: `1px solid ${C.rule}`, borderLeft: `5px solid ${rag}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
              <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: 17 }}>{o.name}{o.critical && <span style={{ color: C.saffron }}> ✦</span>}</div>
              <Mono c={rag}>{du !== null ? (du >= 0 ? `${du}d to ${fmtD(o.deadline)}` : `${-du}d OVERDUE`) : "no deadline"} · touched {daysSince(o.lastTouch)}d ago</Mono>
            </div>
            <div style={{ fontSize: 14, color: C.ink3, marginTop: 3 }}>{o.value} · stage: <i>{o.stage}</i></div>
            {edit === o.id ? (
              <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input defaultValue={o.stage} onBlur={e => upd(o.id, "stage", e.target.value)} placeholder="stage" style={{ flex: 1, minWidth: 130, padding: 8, border: `1px solid ${C.rule}` }} />
                <input defaultValue={o.next} onBlur={e => upd(o.id, "next", e.target.value)} placeholder="next action" style={{ flex: 2, minWidth: 180, padding: 8, border: `1px solid ${C.rule}` }} />
                <Btn kind="ghost" onClick={() => setEdit(null)} style={{ padding: "8px 12px" }}>Done</Btn>
              </div>
            ) : (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8, gap: 8, flexWrap: "wrap" }}>
                <div style={{ fontSize: 15 }}>→ <b>{o.next}</b></div>
                <div style={{ display: "flex", gap: 6 }}>
                  <Btn kind="ghost" style={{ padding: "6px 10px", fontSize: 9.5 }} onClick={() => setEdit(o.id)}>Edit</Btn>
                  <Btn style={{ padding: "6px 10px", fontSize: 9.5 }} onClick={() => touch(o.id)}>Touched today</Btn>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ── INITIATIVES ── */
function Inits({ S, save }) {
  const cycle = { queued: "building", building: "live", live: "done", done: "queued" };
  const col = { queued: C.ink3, building: C.gold, live: C.sage, done: C.navy };
  const cats = [...new Set(S.inits.map(i => i.cat))];
  return (
    <div>
      {cats.map(cat => (
        <div key={cat} style={{ marginBottom: 20 }}>
          <SecTitle n="—" t={cat} />
          {S.inits.filter(i => i.cat === cat).map(i => (
            <div key={i.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "11px 14px", marginBottom: 6, background: "#fff", border: `1px solid ${C.rule}`, flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: 15.5, fontWeight: 600 }}>{i.name}</div>
                <div style={{ fontSize: 13, fontStyle: "italic", color: C.ink3 }}>{i.note}</div>
              </div>
              <button onClick={() => save({ ...S, inits: S.inits.map(x => x.id === i.id ? { ...x, status: cycle[x.status] } : x) })}
                style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 700, padding: "6px 12px", cursor: "pointer", background: "transparent", color: col[i.status], border: `1.5px solid ${col[i.status]}` }}>
                {i.status}
              </button>
            </div>
          ))}
        </div>
      ))}
      <div style={{ fontSize: 13.5, fontStyle: "italic", color: C.ink3 }}>Tap a status to cycle it: queued → building → live → done. The engine interrogates anything that stays 'building' too long.</div>
    </div>
  );
}

/* ── DECISION LOG ── */
function Log({ S, save }) {
  const [d, setD] = useState({ decision: "", rationale: "", reviewBy: "" });
  const add = () => {
    if (!d.decision.trim()) return;
    save({ ...S, decisions: [...S.decisions, { ...d, id: Date.now(), date: TODAY(), outcome: "" }] });
    setD({ decision: "", rationale: "", reviewBy: "" });
  };
  return (
    <div>
      <SecTitle n="—" t="Log the decision the day you make it" />
      <div style={{ padding: 16, background: "#fff", border: `1px solid ${C.rule}`, marginBottom: 20 }}>
        <input value={d.decision} onChange={e => setD({ ...d, decision: e.target.value })} placeholder="The decision — one sentence" style={{ width: "100%", padding: 10, marginBottom: 8, border: `1px solid ${C.rule}` }} />
        <input value={d.rationale} onChange={e => setD({ ...d, rationale: e.target.value })} placeholder="Why — the rationale you'd defend later" style={{ width: "100%", padding: 10, marginBottom: 8, border: `1px solid ${C.rule}` }} />
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <Mono>Review by</Mono>
          <input type="date" value={d.reviewBy} onChange={e => setD({ ...d, reviewBy: e.target.value })} style={{ padding: 8, border: `1px solid ${C.rule}` }} />
          <Btn onClick={add}>Log it</Btn>
        </div>
      </div>
      {S.decisions.slice().reverse().map(x => (
        <div key={x.id} style={{ padding: "12px 14px", marginBottom: 8, background: "#fff", border: `1px solid ${C.rule}`, borderLeft: `4px solid ${x.outcome ? C.sage : (x.reviewBy && daysUntil(x.reviewBy) <= 0 ? C.warn : C.gold)}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
            <div style={{ fontWeight: 600, fontSize: 15.5 }}>{x.decision}</div>
            <Mono>{x.date} → review {fmtD(x.reviewBy)}</Mono>
          </div>
          <div style={{ fontSize: 14, fontStyle: "italic", color: C.ink3, marginTop: 3 }}>{x.rationale}</div>
          {!x.outcome ? (
            <input placeholder="Outcome when known — did it hold?" onKeyDown={e => { if (e.key === "Enter" && e.target.value.trim()) save({ ...S, decisions: S.decisions.map(z => z.id === x.id ? { ...z, outcome: e.target.value } : z) }); }}
              style={{ width: "100%", padding: 8, marginTop: 8, border: `1px dashed ${C.rule}`, background: C.paper }} />
          ) : <div style={{ marginTop: 6, fontSize: 14, color: C.sage }}>✓ {x.outcome}</div>}
        </div>
      ))}
      {S.decisions.length === 0 && <Empty t="No decisions logged. Every undocumented decision is one the engine cannot hold you to." />}
    </div>
  );
}

/* ── SHARED ── */
const SecTitle = ({ n, t }) => (
  <div style={{ display: "flex", gap: 10, alignItems: "baseline", margin: "20px 0 12px", borderBottom: `2px solid ${C.ink}`, paddingBottom: 6 }}>
    {n !== "—" && <span style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic", color: C.saffron, fontWeight: 700 }}>{n}</span>}
    <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: 18 }}>{t}</span>
  </div>
);
const Empty = ({ t }) => <div style={{ padding: 24, textAlign: "center", fontStyle: "italic", color: C.ink3, border: `1px dashed ${C.rule}` }}>{t}</div>;
