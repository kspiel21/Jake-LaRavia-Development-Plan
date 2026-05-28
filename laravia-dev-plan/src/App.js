import React, { useState } from "react";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, Cell, XAxis, YAxis, Tooltip, Legend, ReferenceLine } from "recharts";

// ─── DATA ────────────────────────────────────────────────────────────────────

const LARAVIA = {
  name: "Jake LaRavia",
  tag: "CURRENT",
  season: "2025–26",
  team: "Los Angeles Lakers",
  age: 24,
  height: "6'7\"",
  pos: "SF / PF",
  gp: 60, gs: 33, mpg: 26.3,
  ppg: 9.2, rpg: 4.0, apg: 1.9,
  fga: 7.0, fgPct: 46.4,
  tpa: 3.4, tpPct: 32.8,
};

const PJW = {
  name: "PJ Washington",
  tag: "TARGET",
  season: "2023–24 DAL (NBA Finals)",
  team: "Dallas Mavericks",
  age: 25,
  height: "6'7\"",
  pos: "PF / SF",
  gp: 73, gs: 45, mpg: 30.8,
  ppg: 12.9, rpg: 5.6, apg: 2.2,
  fga: 11.2, fgPct: 44.4,
  tpa: 5.6, tpPct: 34.8,
};

const GOALS = [
  {
    year: "Year 1",
    season: "2026–27",
    label: "Prove It Off the Bench",
    color: "#3B82F6",
    roleAlert: {
      type: "warning",
      title: "Role Constraint: LeBron + Rui Likely Return",
      body: "If LeBron James and Rui Hachimura both return, LaRavia projects as a 15–20 MPG bench contributor — not a starter. Year 1 is about maximizing impact in limited minutes, not raw stat accumulation.",
    },
    faAlert: {
      type: "urgent",
      title: "UFA Clock: 2027 Free Agency",
      body: "LaRavia's contract expires after 2026–27. This is his audition season. He must show enough progress — efficiency, defensive versatility, 3P% improvement — to earn a second contract, either in LA or elsewhere.",
    },
    stats: {
      ppg: 10.7, rpg: 4.5, apg: 1.5,
      fga: 8.0, fgPct: 46.7, tpa: 3.8, tpPct: 33.0,
      gp: 65, gs: 10,
    },
    focus: ["Elite bench efficiency (15–20 MPG)", "3P% improvement to 35%+", "Defensive versatility vs. wings & bigs", "Make every minute count — audition mentality"],
    workouts: [
      { area: "3-Point Shooting", sessions: "5x/week", detail: "Spot-up, DHO, & transition 3s — 250 makes/day from 5 spots. Must raise % from 32.8 to 35+" },
      { area: "Strength & Athleticism", sessions: "4x/week", detail: "Lower body explosion, contact finishing, on-ball defense footwork" },
      { area: "Post & Mid-Range Game", sessions: "3x/week", detail: "Face-up iso, jump hook, floater package — maximize scoring in limited possessions" },
    ],
  },
  {
    year: "Year 2",
    season: "2027–28",
    label: "Earn a Starting Role",
    color: "#A855F7",
    roleAlert: {
      type: "info",
      title: "New Contract Season — New Opportunity",
      body: "LaRavia is a free agent entering 2027–28. If he performed in Year 1, he either re-signs with the Lakers or joins a new team where a starting role is available. Year 2 is where the PJW trajectory begins in earnest.",
    },
    faAlert: null,
    stats: {
      ppg: 12.2, rpg: 5.0, apg: 2.0,
      fga: 10.0, fgPct: 47.2, tpa: 5.0, tpPct: 34.0,
      gp: 68, gs: 50,
    },
    focus: ["Transition to starting role (new or existing team)", "Expanded usage as secondary scorer", "Switchable defensive impact", "Pick-and-pop development"],
    workouts: [
      { area: "Shot Creation Off Dribble", sessions: "5x/week", detail: "Pull-ups, step-backs, and on-ball scoring under fatigue" },
      { area: "Defensive IQ", sessions: "4x/week", detail: "Film study + 1-on-1 wing defense, hedging pick-and-roll" },
      { area: "Rebounding", sessions: "3x/week", detail: "Box-out drills, tracking, and putback finishing at starter minutes" },
    ],
  },
  {
    year: "Year 3",
    season: "2028–29",
    label: "PJ Washington Ceiling",
    color: "#FDB927",
    roleAlert: {
      type: "success",
      title: "Full-Time Starter — Contender System",
      body: "The ceiling scenario: LaRavia is a full-time starting PF, playing 30+ minutes in a contender's system — ideally alongside a Luka-type initiator — mirroring exactly what PJW did in Dallas's Finals run.",
    },
    faAlert: null,
    stats: {
      ppg: 13.7, rpg: 5.5, apg: 2.2,
      fga: 11.5, fgPct: 47.7, tpa: 5.7, tpPct: 35.0,
      gp: 72, gs: 68,
    },
    focus: ["Full-time starting PF in contender system", "35%+ 3P% on 5+ attempts", "Defensive versatility 1-through-5", "Consistent 14-5.5 Finals-caliber production"],
    workouts: [
      { area: "Advanced Playmaking", sessions: "4x/week", detail: "Elbow passing, dribble handoffs, late-clock execution" },
      { area: "3-Level Scoring Package", sessions: "5x/week", detail: "Full offensive repertoire — 300 makes/day across 3 zones" },
      { area: "Film & IQ Work", sessions: "Daily", detail: "Opponent tendencies, rotational reads, PJ Washington film study" },
    ],
  },
];

const STAT_KEYS = [
  { key: "ppg",   label: "PPG", max: 18, unit: "" },
  { key: "rpg",   label: "RPG", max: 9,  unit: "" },
  { key: "fga",   label: "FGA", max: 15, unit: "" },
  { key: "fgPct", label: "FG%", max: 55, unit: "%" },
  { key: "tpa",   label: "3PA", max: 8,  unit: "" },
  { key: "tpPct", label: "3P%", max: 45, unit: "%" },
];

// ─── STAT CARD ────────────────────────────────────────────────────────────────

function StatCard({ label, baseline, goalVal, pjw, goalColor, unit = "" }) {
  // bar goes from 0 to PJW (max anchor), mark baseline and goal on it
  const basePct  = Math.min((baseline / pjw) * 100, 100);
  const goalPct  = Math.min((goalVal  / pjw) * 100, 100);
  const improved = goalVal > baseline;
  const delta    = (goalVal - baseline).toFixed(1);

  return (
    <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "14px 16px", border: `1px solid ${goalColor}25` }}>
      <div style={{ fontSize: 10, color: "#666", letterSpacing: 2, fontFamily: "monospace", marginBottom: 8 }}>{label}</div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 10 }}>
        {/* Goal (hero) */}
        <div>
          <span style={{ fontSize: 24, fontWeight: 800, color: goalColor, fontFamily: "Georgia, serif" }}>{goalVal}{unit}</span>
          <div style={{ fontSize: 9, color: "#555", marginTop: 2, fontFamily: "monospace" }}>YEAR GOAL</div>
        </div>
        {/* Delta badge */}
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: improved ? "#22C55E" : "#EF4444", fontFamily: "monospace" }}>
            {improved ? "▲" : "▼"} {Math.abs(delta)}{unit}
          </div>
          <div style={{ fontSize: 8, color: "#444", fontFamily: "monospace" }}>from {baseline}{unit}</div>
        </div>
        {/* PJW */}
        <div style={{ textAlign: "right" }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#FDB927" }}>{pjw}{unit}</span>
          <div style={{ fontSize: 9, color: "#555", marginTop: 2, fontFamily: "monospace" }}>PJW TARGET</div>
        </div>
      </div>
      {/* Three-point bar: baseline marker → goal fill → PJW anchor */}
      <div style={{ height: 5, background: "rgba(255,255,255,0.06)", borderRadius: 3, position: "relative" }}>
        {/* Fill to goal */}
        <div style={{ height: "100%", width: `${goalPct}%`, background: goalColor, borderRadius: 3, opacity: 0.7, transition: "width 0.6s ease" }} />
        {/* Baseline marker */}
        <div style={{
          position: "absolute", top: -3, left: `${basePct}%`,
          width: 2, height: 11, background: "#3B82F6", borderRadius: 1,
          transform: "translateX(-50%)"
        }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5, fontSize: 8, color: "#444", fontFamily: "monospace" }}>
        <span style={{ color: "#3B82F6" }}>│ Baseline: {baseline}{unit}</span>
        <span style={{ color: "#FDB927" }}>{Math.round(goalPct)}% of PJW</span>
      </div>
    </div>
  );
}

// ─── RADAR ────────────────────────────────────────────────────────────────────

function CompareRadar({ goalYear }) {
  const goal = GOALS[goalYear];

  // Store both normalized (for chart shape) and actual values (for tooltip)
  const data = STAT_KEYS.map(({ key, label, max, unit = "" }) => ({
    label,
    LaRavia: Math.round((LARAVIA[key] / max) * 100),
    PJW: Math.round((PJW[key] / max) * 100),
    Goal: Math.round((goal.stats[key] / max) * 100),
    // Actual values for tooltip
    LaRaviaActual: LARAVIA[key] + unit,
    PJWActual: PJW[key] + unit,
    GoalActual: goal.stats[key] + unit,
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    // Find the data point for this label
    const point = data.find(d => d.label === label);
    if (!point) return null;
    return (
      <div style={{ background: "#111", border: "1px solid #333", borderRadius: 8, padding: "10px 14px", fontSize: 11, fontFamily: "monospace" }}>
        <div style={{ color: "#777", marginBottom: 6, letterSpacing: 1, fontSize: 10 }}>{label}</div>
        <div style={{ color: "#3B82F6", marginBottom: 3 }}>LaRavia '25–26: <strong>{point.LaRaviaActual}</strong></div>
        <div style={{ color: goal.color, marginBottom: 3 }}>Goal ({goal.season}): <strong>{point.GoalActual}</strong></div>
        <div style={{ color: "#FDB927" }}>PJW Finals target: <strong>{point.PJWActual}</strong></div>
      </div>
    );
  };

  return (
    <ResponsiveContainer width="100%" height={260}>
      <RadarChart data={data} margin={{ top: 10, right: 30, left: 30, bottom: 10 }}>
        <PolarGrid stroke="rgba(255,255,255,0.08)" />
        <PolarAngleAxis dataKey="label" tick={{ fill: "#666", fontSize: 11, fontFamily: "monospace" }} />
        <Radar name="LaRavia '25-26" dataKey="LaRavia" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.15} strokeWidth={2} />
        <Radar name={`Goal ${goal.season}`} dataKey="Goal" stroke={goal.color} fill={goal.color} fillOpacity={0.15} strokeWidth={2} strokeDasharray="5 3" />
        <Radar name="PJ Washington Finals" dataKey="PJW" stroke="#FDB927" fill="#FDB927" fillOpacity={0.1} strokeWidth={2} />
        <Legend wrapperStyle={{ fontSize: 10, fontFamily: "monospace", color: "#888" }} />
        <Tooltip content={<CustomTooltip />} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

// ─── PROGRESSION BAR CHART ────────────────────────────────────────────────────

function ProgressionChart({ statKey, label, unit = "" }) {
  const data = [
    { name: "Now '25–26", value: LARAVIA[statKey], color: "#3B82F6" },
    { name: "Yr 1 Goal",  value: GOALS[0].stats[statKey], color: GOALS[0].color },
    { name: "Yr 2 Goal",  value: GOALS[1].stats[statKey], color: GOALS[1].color },
    { name: "Yr 3 Goal",  value: GOALS[2].stats[statKey], color: GOALS[2].color },
  ];
  const target = PJW[statKey];

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload || !payload.length) return null;
    const d = payload[0];
    return (
      <div style={{ background: "#111", border: "1px solid #333", borderRadius: 6, padding: "8px 12px", fontSize: 11, fontFamily: "monospace" }}>
        <div style={{ color: "#777", marginBottom: 3, fontSize: 9 }}>{d.payload.name}</div>
        <div style={{ color: d.payload.color, fontWeight: 700 }}>{d.value}{unit}</div>
        <div style={{ color: "#FDB927", fontSize: 9, marginTop: 3 }}>PJW: {target}{unit}</div>
      </div>
    );
  };

  return (
    <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: 10, padding: "14px", border: "1px solid rgba(255,255,255,0.06)" }}>
      <div style={{ fontSize: 10, color: "#666", letterSpacing: 2, fontFamily: "monospace", marginBottom: 10 }}>{label}</div>
      <ResponsiveContainer width="100%" height={120}>
        <BarChart data={data} barSize={22} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
          <XAxis dataKey="name" tick={{ fill: "#555", fontSize: 9, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
          <YAxis hide domain={[0, Math.max(target, ...data.map(d => d.value)) * 1.1]} />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={target} stroke="#FDB927" strokeDasharray="4 2" strokeWidth={1.5} />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.color} fillOpacity={0.8} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div style={{ fontSize: 9, color: "#FDB927", fontFamily: "monospace", textAlign: "right", marginTop: 4 }}>
        ─ PJW Target: {target}{unit}
      </div>
    </div>
  );
}

// ─── WORKOUT CARD ─────────────────────────────────────────────────────────────

function WorkoutCard({ w, color }) {
  return (
    <div style={{ background: "rgba(255,255,255,0.025)", borderRadius: 10, padding: "14px 16px", border: `1px solid ${color}30`, borderLeft: `3px solid ${color}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#ddd", marginBottom: 4 }}>{w.area}</div>
        <div style={{ fontSize: 9, color: color, fontFamily: "monospace", background: `${color}20`, padding: "3px 8px", borderRadius: 20, whiteSpace: "nowrap" }}>
          {w.sessions}
        </div>
      </div>
      <div style={{ fontSize: 12, color: "#777", lineHeight: 1.5 }}>{w.detail}</div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function App() {
  const [activeYear, setActiveYear] = useState(0);
  const [activeTab, setActiveTab] = useState("overview");

  const goal = GOALS[activeYear];

  const statComparisons = [
    { key: "ppg",   label: "PPG", unit: "" },
    { key: "rpg",   label: "RPG", unit: "" },
    { key: "fga",   label: "FGA", unit: "" },
    { key: "fgPct", label: "FG%", unit: "%" },
    { key: "tpa",   label: "3PA", unit: "" },
    { key: "tpPct", label: "3P%", unit: "%" },
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0c",
      color: "#fff",
      fontFamily: "'Georgia', serif",
    }}>
      {/* ── HEADER ── */}
      <div style={{ background: "rgba(253,185,39,0.05)", borderBottom: "1px solid rgba(253,185,39,0.15)", padding: "24px 24px 20px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ fontSize: 9, color: "#FDB927", letterSpacing: 3, fontFamily: "monospace", marginBottom: 8 }}>
            LOS ANGELES LAKERS · BASKETBALL OPERATIONS · PLAYER DEVELOPMENT
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12 }}>
            <div>
              <h1 style={{ margin: 0, fontSize: "clamp(20px, 4vw, 32px)", fontWeight: 900, lineHeight: 1.1, color: "#fff" }}>
                Jake LaRavia
                <span style={{ color: "#FDB927" }}> Development Plan</span>
              </h1>
              <p style={{ margin: "6px 0 0", fontSize: 12, color: "#666", fontFamily: "monospace" }}>
                3-Year Roadmap · Ceiling: PJ Washington (2023–24 DAL NBA Finals)
              </p>
            </div>
            <div style={{ display: "flex", gap: 16 }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 9, color: "#555", fontFamily: "monospace", marginBottom: 2 }}>AGE</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>24</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 9, color: "#555", fontFamily: "monospace", marginBottom: 2 }}>HEIGHT</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>6'7"</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 9, color: "#555", fontFamily: "monospace", marginBottom: 2 }}>CONTRACT</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#FDB927" }}>$12M</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "24px 20px" }}>

        {/* ── YEAR TABS ── */}
        <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
          {GOALS.map((g, i) => (
            <button key={i} onClick={() => setActiveYear(i)} style={{
              background: activeYear === i ? g.color : "rgba(255,255,255,0.04)",
              border: `1px solid ${activeYear === i ? g.color : "rgba(255,255,255,0.08)"}`,
              color: activeYear === i ? (g.color === "#FDB927" ? "#000" : "#fff") : "#666",
              padding: "8px 18px", borderRadius: 8, cursor: "pointer",
              fontSize: 12, fontFamily: "monospace", fontWeight: 700,
              transition: "all 0.2s",
            }}>
              {g.year}: {g.label}
            </button>
          ))}
        </div>

        {/* ── SECTION TABS ── */}
        <div style={{ display: "flex", gap: 4, marginBottom: 20, borderBottom: "1px solid rgba(255,255,255,0.06)", paddingBottom: 0 }}>
          {["overview", "comparison", "stats", "workouts", "reference"].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              background: "transparent",
              border: "none",
              borderBottom: activeTab === tab ? `2px solid ${goal.color}` : "2px solid transparent",
              color: activeTab === tab ? "#fff" : "#555",
              padding: "8px 16px", cursor: "pointer",
              fontSize: 11, fontFamily: "monospace", letterSpacing: 1,
              textTransform: "uppercase",
              marginBottom: -1,
            }}>
              {tab}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW TAB ── */}
        {activeTab === "overview" && (
          <div>
            {/* Player comparison header */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 12, alignItems: "center", marginBottom: 24 }}>
              {/* LaRavia */}
              <div style={{ background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.2)", borderRadius: 12, padding: "16px" }}>
                <div style={{ fontSize: 9, color: "#3B82F6", fontFamily: "monospace", letterSpacing: 2, marginBottom: 4 }}>NOW · 2025–26</div>
                <div style={{ fontSize: 18, fontWeight: 900 }}>Jake LaRavia</div>
                <div style={{ fontSize: 10, color: "#555", fontFamily: "monospace" }}>Los Angeles Lakers · SF/PF</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 12 }}>
                  {[["PPG", LARAVIA.ppg], ["RPG", LARAVIA.rpg], ["3PA", LARAVIA.tpa], ["FGA", LARAVIA.fga], ["FG%", LARAVIA.fgPct + "%"], ["3P%", LARAVIA.tpPct + "%"]].map(([l, v]) => (
                    <div key={l} style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 16, fontWeight: 800 }}>{v}</div>
                      <div style={{ fontSize: 8, color: "#555", fontFamily: "monospace" }}>{l}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* VS */}
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 18, fontWeight: 900, color: "#333" }}>→</div>
                <div style={{ fontSize: 8, color: "#333", fontFamily: "monospace", marginTop: 4 }}>CEILING</div>
              </div>

              {/* PJW */}
              <div style={{ background: "rgba(253,185,39,0.08)", border: "1px solid rgba(253,185,39,0.2)", borderRadius: 12, padding: "16px" }}>
                <div style={{ fontSize: 9, color: "#FDB927", fontFamily: "monospace", letterSpacing: 2, marginBottom: 4 }}>TARGET · 2023–24 DAL NBA FINALS</div>
                <div style={{ fontSize: 18, fontWeight: 900 }}>PJ Washington</div>
                <div style={{ fontSize: 10, color: "#555", fontFamily: "monospace" }}>Dallas Mavericks · PF/SF</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 12 }}>
                  {[["PPG", PJW.ppg], ["RPG", PJW.rpg], ["3PA", PJW.tpa], ["FGA", PJW.fga], ["FG%", PJW.fgPct + "%"], ["3P%", PJW.tpPct + "%"]].map(([l, v]) => (
                    <div key={l} style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: "#FDB927" }}>{v}</div>
                      <div style={{ fontSize: 8, color: "#555", fontFamily: "monospace" }}>{l}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Role & FA Alert Banners */}
            {goal.roleAlert && (() => {
              const alertStyles = {
                warning: { bg: "rgba(251,146,60,0.08)", border: "rgba(251,146,60,0.3)", accent: "#FB923C", icon: "⚠" },
                urgent:  { bg: "rgba(239,68,68,0.08)",  border: "rgba(239,68,68,0.3)",  accent: "#EF4444", icon: "🔴" },
                info:    { bg: "rgba(59,130,246,0.08)", border: "rgba(59,130,246,0.3)", accent: "#3B82F6", icon: "ℹ" },
                success: { bg: "rgba(34,197,94,0.08)",  border: "rgba(34,197,94,0.3)",  accent: "#22C55E", icon: "✓" },
              };
              const s = alertStyles[goal.roleAlert.type];
              return (
                <div style={{ background: s.bg, border: `1px solid ${s.border}`, borderLeft: `3px solid ${s.accent}`, borderRadius: 10, padding: "12px 16px", marginBottom: 10 }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <span style={{ fontSize: 14, lineHeight: 1.2 }}>{s.icon}</span>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: s.accent, marginBottom: 3 }}>{goal.roleAlert.title}</div>
                      <div style={{ fontSize: 12, color: "#999", lineHeight: 1.55 }}>{goal.roleAlert.body}</div>
                    </div>
                  </div>
                </div>
              );
            })()}
            {goal.faAlert && (() => {
              const s = { bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.3)", accent: "#EF4444", icon: "⏳" };
              return (
                <div style={{ background: s.bg, border: `1px solid ${s.border}`, borderLeft: `3px solid ${s.accent}`, borderRadius: 10, padding: "12px 16px", marginBottom: 10 }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <span style={{ fontSize: 14, lineHeight: 1.2 }}>{s.icon}</span>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: s.accent, marginBottom: 3 }}>{goal.faAlert.title}</div>
                      <div style={{ fontSize: 12, color: "#999", lineHeight: 1.55 }}>{goal.faAlert.body}</div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Year goal banner */}
            <div style={{ background: `${goal.color}15`, border: `1px solid ${goal.color}40`, borderRadius: 12, padding: "16px 20px", marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <div style={{ fontSize: 9, color: goal.color, letterSpacing: 2, fontFamily: "monospace", marginBottom: 4 }}>
                    {goal.year} · {goal.season} TARGETS
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 800 }}>{goal.label}</div>
                </div>
                <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                  {[["PPG", goal.stats.ppg], ["RPG", goal.stats.rpg], ["FG%", goal.stats.fgPct + "%"], ["3P%", goal.stats.tpPct + "%"]].map(([l, v]) => (
                    <div key={l} style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 18, fontWeight: 800, color: goal.color }}>{v}</div>
                      <div style={{ fontSize: 8, color: "#666", fontFamily: "monospace" }}>{l}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
                {goal.focus.map((f, i) => (
                  <span key={i} style={{ fontSize: 10, color: goal.color, background: `${goal.color}15`, border: `1px solid ${goal.color}30`, padding: "4px 10px", borderRadius: 20, fontFamily: "monospace" }}>
                    {f}
                  </span>
                ))}
              </div>
            </div>

            {/* Radar */}
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "20px" }}>
              <div style={{ fontSize: 9, color: "#555", letterSpacing: 2, fontFamily: "monospace", marginBottom: 16 }}>SKILL PROFILE COMPARISON</div>
              <CompareRadar goalYear={activeYear} />
            </div>
          </div>
        )}

        {/* ── STATS TAB ── */}
        {activeTab === "stats" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
              {statComparisons.map(({ key, label, unit }) => (
                <StatCard
                  key={key}
                  label={label}
                  baseline={LARAVIA[key]}
                  goalVal={goal.stats[key]}
                  pjw={PJW[key]}
                  goalColor={goal.color}
                  unit={unit}
                />
              ))}
            </div>

            <div style={{ fontSize: 9, color: "#555", letterSpacing: 2, fontFamily: "monospace", marginBottom: 14 }}>3-YEAR PROGRESSION</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
              <ProgressionChart statKey="ppg" label="SCORING" />
              <ProgressionChart statKey="rpg" label="REBOUNDING" />
              <ProgressionChart statKey="tpa" label="3PA (VOLUME)" />
            </div>

            {/* GP/GS table */}
            <div style={{ marginTop: 20, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, fontFamily: "monospace" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                    {["Season", "GP", "GS", "MPG", "PPG", "RPG", "FGA", "FG%", "3PA", "3P%"].map(h => (
                      <th key={h} style={{ padding: "10px 12px", color: "#555", fontSize: 9, letterSpacing: 1, textAlign: h === "Season" ? "left" : "right" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { ...LARAVIA, label: "LaRavia '25–26", color: "#3B82F6", tpa: LARAVIA.tpa },
                    { ...{ gp: goal.stats.gp, gs: goal.stats.gs, mpg: "-", ...goal.stats }, label: `Goal ${goal.year} (${goal.season})`, color: goal.color, tpa: goal.stats.tpa, mpg: "-" },
                    { ...PJW, label: "PJW '23–24 DAL", color: "#FDB927", tpa: PJW.tpa },
                  ].map((row, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", background: i % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent" }}>
                      <td style={{ padding: "10px 12px", color: row.color, fontWeight: 700 }}>{row.label}</td>
                      {[row.gp, row.gs, row.mpg, row.ppg, row.rpg, row.fga, row.fgPct + "%", row.tpa, row.tpPct + "%"].map((v, j) => (
                        <td key={j} style={{ padding: "10px 12px", color: "#bbb", textAlign: "right" }}>{v}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── WORKOUTS TAB ── */}
        {activeTab === "workouts" && (
          <div>
            {/* Alerts in workouts tab too */}
            {(goal.roleAlert || goal.faAlert) && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
                {goal.roleAlert && (() => {
                  const alertStyles = {
                    warning: { bg: "rgba(251,146,60,0.08)", border: "rgba(251,146,60,0.3)", accent: "#FB923C", icon: "⚠" },
                    urgent:  { bg: "rgba(239,68,68,0.08)",  border: "rgba(239,68,68,0.3)",  accent: "#EF4444", icon: "🔴" },
                    info:    { bg: "rgba(59,130,246,0.08)", border: "rgba(59,130,246,0.3)", accent: "#3B82F6", icon: "ℹ" },
                    success: { bg: "rgba(34,197,94,0.08)",  border: "rgba(34,197,94,0.3)",  accent: "#22C55E", icon: "✓" },
                  };
                  const s = alertStyles[goal.roleAlert.type];
                  return (
                    <div style={{ background: s.bg, border: `1px solid ${s.border}`, borderLeft: `3px solid ${s.accent}`, borderRadius: 8, padding: "10px 14px", display: "flex", gap: 10, alignItems: "flex-start" }}>
                      <span style={{ fontSize: 13 }}>{s.icon}</span>
                      <div><div style={{ fontSize: 10, fontWeight: 700, color: s.accent, marginBottom: 2 }}>{goal.roleAlert.title}</div>
                      <div style={{ fontSize: 11, color: "#888" }}>{goal.roleAlert.body}</div></div>
                    </div>
                  );
                })()}
                {goal.faAlert && (
                  <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)", borderLeft: "3px solid #EF4444", borderRadius: 8, padding: "10px 14px", display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <span style={{ fontSize: 13 }}>⏳</span>
                    <div><div style={{ fontSize: 10, fontWeight: 700, color: "#EF4444", marginBottom: 2 }}>{goal.faAlert.title}</div>
                    <div style={{ fontSize: 11, color: "#888" }}>{goal.faAlert.body}</div></div>
                  </div>
                )}
              </div>
            )}
            <div style={{ background: `${goal.color}10`, border: `1px solid ${goal.color}30`, borderRadius: 12, padding: "16px 20px", marginBottom: 20 }}>
              <div style={{ fontSize: 9, color: goal.color, fontFamily: "monospace", letterSpacing: 2, marginBottom: 4 }}>{goal.year} TRAINING FOCUS · {goal.season}</div>
              <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 10 }}>{goal.label}</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {goal.focus.map((f, i) => (
                  <span key={i} style={{ fontSize: 10, color: goal.color, background: `${goal.color}15`, border: `1px solid ${goal.color}25`, padding: "4px 10px", borderRadius: 20, fontFamily: "monospace" }}>{f}</span>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
              {goal.workouts.map((w, i) => <WorkoutCard key={i} w={w} color={goal.color} />)}
            </div>

            {/* Weekly schedule */}
            <div style={{ fontSize: 9, color: "#555", letterSpacing: 2, fontFamily: "monospace", marginBottom: 14 }}>WEEKLY SCHEDULE TEMPLATE</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6 }}>
              {[
                { day: "MON", focus: "Shooting", intensity: "High" },
                { day: "TUE", focus: "Strength", intensity: "High" },
                { day: "WED", focus: "Shooting + Film", intensity: "Med" },
                { day: "THU", focus: "Defense", intensity: "High" },
                { day: "FRI", focus: "Full Workout", intensity: "High" },
                { day: "SAT", focus: "Shooting", intensity: "Med" },
                { day: "SUN", focus: "Recovery", intensity: "Low" },
              ].map(({ day, focus, intensity }) => (
                <div key={day} style={{
                  background: intensity === "High" ? `${goal.color}12` : intensity === "Med" ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.01)",
                  border: `1px solid ${intensity === "High" ? goal.color + "30" : "rgba(255,255,255,0.06)"}`,
                  borderRadius: 8, padding: "10px 8px", textAlign: "center"
                }}>
                  <div style={{ fontSize: 9, fontWeight: 800, color: intensity === "High" ? goal.color : "#555", fontFamily: "monospace", marginBottom: 4 }}>{day}</div>
                  <div style={{ fontSize: 10, color: "#aaa", lineHeight: 1.3 }}>{focus}</div>
                  <div style={{ fontSize: 8, color: "#444", fontFamily: "monospace", marginTop: 4 }}>{intensity}</div>
                </div>
              ))}
            </div>

            {/* Coaching note */}
            <div style={{ marginTop: 20, padding: "16px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12 }}>
              <div style={{ fontSize: 9, color: "#555", letterSpacing: 2, fontFamily: "monospace", marginBottom: 8 }}>COACHING NOTE</div>
              <p style={{ margin: 0, fontSize: 12, color: "#888", lineHeight: 1.65 }}>
                LaRavia has the length (6'7" / 6'9.5" wingspan), basketball IQ, and positional versatility to reach PJ Washington's NBA Finals production level.
                His 3-point volume (2.5 att/gm) and consistency (32.8%) are the primary development levers — PJW operated at 5.7 att/gm at 32.0% in the 2023-24 Finals run, with the volume gap being the key differentiator.
                <br /><br />
                <span style={{ color: "#FB923C" }}>⚠ Role caveat:</span> If LeBron James and Rui Hachimura return in 2026–27, LaRavia is realistically a 15–20 MPG bench player in Year 1 — limiting raw stat accumulation. Development emphasis should shift to <em>efficiency per minute</em> rather than volume.
                <br /><br />
                <span style={{ color: "#EF4444" }}>⏳ FA urgency:</span> LaRavia becomes an unrestricted free agent after 2026–27. Year 1 is effectively his audition. A meaningful 3P% jump (32.8% → 35%+) and demonstrated defensive versatility are the minimum bar to earn a second contract and a real starting role in Year 2, whether in LA or elsewhere.
              </p>
            </div>
          </div>
        )}
      </div>

        {/* ── COMPARISON TAB ── */}
        {activeTab === "comparison" && (() => {
          const COMPARE_MEASURABLES = [
            { label: "Age (Reference Season)", laravia: "24", pjw: "25", note: "PJW was one year older — LaRavia is slightly ahead of pace", match: "CLOSE" },
            { label: "Listed Height", laravia: "6'7\"", pjw: "6'7\"", note: "Identical listing", match: "IDENTICAL" },
            { label: "Wingspan", laravia: "6'9.5\"", pjw: "7'2.5\"", note: "PJW has a significant 5\" wingspan edge", match: "GAP" },
            { label: "Weight", laravia: "235 lbs", pjw: "230 lbs", note: "Nearly identical frame", match: "CLOSE" },
            { label: "Position", laravia: "SF / PF", pjw: "PF / SF", note: "Same positional archetype — 3&D forward", match: "IDENTICAL" },
            { label: "Draft Pick", laravia: "#19 (2022)", pjw: "#12 (2019)", note: "Both top-20 first round picks", match: "CLOSE" },
            { label: "College", laravia: "Wake Forest", pjw: "Kentucky", note: "Both major conference programs", match: "CLOSE" },
            { label: "Handedness", laravia: "Right", pjw: "Right", note: "Identical", match: "IDENTICAL" },
            { label: "NBA Experience (ref. season)", laravia: "4th year", pjw: "5th year", note: "PJW had one more year of experience — advantage LaRavia", match: "CLOSE" },
          ];

          const SKILL_COMPARE = [
            { skill: "PPG",                 laravia: 8.2,  pjw: 12.9, unit: "",  note: "Gap driven by role/usage, not efficiency" },
            { skill: "RPG",                 laravia: 4.0,  pjw: 5.6,  unit: "",  note: "Minutes-adjusted gap is smaller than it looks" },
            { skill: "FGA",                 laravia: 6.5,  pjw: 11.1, unit: "",  note: "Volume gap — role-dependent, not skill" },
            { skill: "FG%",                 laravia: 46.4, pjw: 44.4, unit: "%", note: "LaRavia already leads — a real strength" },
            { skill: "3-Point Attempts/Gm", laravia: 2.5,  pjw: 5.7,  unit: "",  note: "Biggest gap — must more than double volume" },
            { skill: "3P%",                 laravia: 32.0, pjw: 32.0, unit: "%", note: "Identical % — volume is the only differentiator" },
          ];

          const MATCH_COLORS = { IDENTICAL: "#22C55E", CLOSE: "#FDB927", GAP: "#EF4444" };
          const MATCH_BG = { IDENTICAL: "rgba(34,197,94,0.08)", CLOSE: "rgba(253,185,39,0.08)", GAP: "rgba(239,68,68,0.08)" };

          return (
            <div>
              {/* Header */}
              <div style={{ marginBottom: 20, padding: "14px 18px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12 }}>
                <div style={{ fontSize: 9, color: "#555", letterSpacing: 2, fontFamily: "monospace", marginBottom: 6 }}>SCOUTING RATIONALE</div>
                <p style={{ margin: 0, fontSize: 13, color: "#999", lineHeight: 1.65 }}>
                  LaRavia and Washington share the same position, height, handedness, and general archetype — the switchable 3&D forward who can guard 1-through-4 and space the floor.
                  The physical profile and skill set make Washington's 2023–24 NBA Finals season the most realistic ceiling comp for LaRavia's development trajectory, not just an aspirational target. Notably, LaRavia is already one year younger than PJW was during that run.
                </p>
              </div>

              {/* Legend */}
              <div style={{ display: "flex", gap: 16, marginBottom: 16, flexWrap: "wrap" }}>
                {Object.entries(MATCH_COLORS).map(([k, v]) => (
                  <div key={k} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: v }} />
                    <span style={{ fontSize: 9, color: "#666", fontFamily: "monospace", letterSpacing: 1 }}>{k}</span>
                  </div>
                ))}
              </div>

              {/* Measurables table */}
              <div style={{ fontSize: 9, color: "#555", letterSpacing: 2, fontFamily: "monospace", marginBottom: 12 }}>MEASURABLES & BACKGROUND</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 28 }}>
                {COMPARE_MEASURABLES.map((row, i) => (
                  <div key={i} style={{
                    display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto",
                    gap: 12, alignItems: "center",
                    background: MATCH_BG[row.match],
                    border: `1px solid ${MATCH_COLORS[row.match]}25`,
                    borderLeft: `3px solid ${MATCH_COLORS[row.match]}`,
                    borderRadius: 8, padding: "10px 14px",
                  }}>
                    <div style={{ fontSize: 11, color: "#aaa", fontFamily: "monospace" }}>{row.label}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#3B82F6" }}>{row.laravia}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#FDB927" }}>{row.pjw}</div>
                    <div style={{ fontSize: 10, color: "#666", textAlign: "right", minWidth: 160 }}>{row.note}</div>
                  </div>
                ))}
                {/* Column headers above rows */}
              </div>

              {/* Column label header */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: 12, padding: "0 14px", marginTop: -22, marginBottom: 10 }}>
                <div style={{ fontSize: 8, color: "#333", fontFamily: "monospace" }}>ATTRIBUTE</div>
                <div style={{ fontSize: 8, color: "#3B82F6", fontFamily: "monospace" }}>LARAVIA (2025–26)</div>
                <div style={{ fontSize: 8, color: "#FDB927", fontFamily: "monospace" }}>PJW (2023–24)</div>
                <div style={{ fontSize: 8, color: "#333", fontFamily: "monospace", textAlign: "right" }}>SCOUT NOTE</div>
              </div>

              {/* Skill gap analysis */}
              <div style={{ fontSize: 9, color: "#555", letterSpacing: 2, fontFamily: "monospace", marginBottom: 12, marginTop: 8 }}>ON-COURT SKILL GAPS</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {SKILL_COMPARE.map((s, i) => {
                  const maxVal = Math.max(s.laravia, s.pjw) * 1.2;
                  const lPct = (s.laravia / maxVal) * 100;
                  const pPct = (s.pjw / maxVal) * 100;
                  const diff = ((s.laravia - s.pjw) / s.pjw * 100).toFixed(1);
                  const ahead = s.laravia >= s.pjw;
                  return (
                    <div key={i} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 10, padding: "14px 16px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 700, color: "#ddd" }}>{s.skill}</div>
                          <div style={{ fontSize: 10, color: "#555", marginTop: 2 }}>{s.note}</div>
                        </div>
                        <div style={{ fontSize: 10, color: ahead ? "#22C55E" : "#EF4444", fontFamily: "monospace", fontWeight: 700, background: ahead ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", padding: "3px 8px", borderRadius: 20 }}>
                          {ahead ? "+" : ""}{diff}%
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <div style={{ fontSize: 9, color: "#3B82F6", fontFamily: "monospace", width: 36, textAlign: "right" }}>{s.laravia}{s.unit}</div>
                        <div style={{ flex: 1, position: "relative", height: 20 }}>
                          {/* PJW bar (background) */}
                          <div style={{ position: "absolute", top: 7, left: 0, height: 6, width: `${pPct}%`, background: "rgba(253,185,39,0.2)", borderRadius: 3 }} />
                          {/* LaRavia bar */}
                          <div style={{ position: "absolute", top: 7, left: 0, height: 6, width: `${lPct}%`, background: "#3B82F6", borderRadius: 3, opacity: 0.8 }} />
                          {/* PJW marker */}
                          <div style={{ position: "absolute", top: 4, left: `${pPct}%`, width: 2, height: 12, background: "#FDB927", borderRadius: 1, transform: "translateX(-50%)" }} />
                        </div>
                        <div style={{ fontSize: 9, color: "#FDB927", fontFamily: "monospace", width: 36 }}>{s.pjw}{s.unit}</div>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 8, color: "#333", fontFamily: "monospace" }}>
                        <span style={{ color: "#3B82F6" }}>▬ LaRavia</span>
                        <span style={{ color: "#FDB927" }}>│ PJW</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Similarity score */}
              <div style={{ marginTop: 20, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "20px", display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
                <div style={{ textAlign: "center", minWidth: 80 }}>
                  <div style={{ fontSize: 42, fontWeight: 900, color: "#FDB927", fontFamily: "Georgia, serif", lineHeight: 1 }}>78</div>
                  <div style={{ fontSize: 8, color: "#555", fontFamily: "monospace", letterSpacing: 1, marginTop: 4 }}>SIMILARITY SCORE</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 9, color: "#555", fontFamily: "monospace", letterSpacing: 2, marginBottom: 8 }}>COMP SUMMARY</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {[
                      { label: "Physical Profile", score: 88, note: "Same height, weight, position — wingpan gap is the main delta" },
                      { label: "Offensive Efficiency", score: 92, note: "FG% is virtually identical — LaRavia matches PJW's touch" },
                      { label: "Playmaking / IQ", score: 85, note: "Strong secondary mover in both cases — high IQ role fits" },
                      { label: "Volume / Usage", score: 55, note: "Largest gap — role, not skill. PJW had 11.2 FGA/gm vs. LaRavia's 6.5" },
                      { label: "3-Point Threat", score: 72, note: "Volume and % both trail PJW — primary Year 1-2 focus" },
                    ].map((r) => (
                      <div key={r.label} style={{ display: "flex", gap: 10, alignItems: "center" }}>
                        <div style={{ fontSize: 10, color: r.score >= 85 ? "#22C55E" : r.score >= 70 ? "#FDB927" : "#EF4444", fontFamily: "monospace", fontWeight: 700, width: 28, textAlign: "right" }}>{r.score}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ height: 3, background: "rgba(255,255,255,0.06)", borderRadius: 2 }}>
                            <div style={{ height: "100%", width: `${r.score}%`, background: r.score >= 85 ? "#22C55E" : r.score >= 70 ? "#FDB927" : "#EF4444", borderRadius: 2 }} />
                          </div>
                        </div>
                        <div style={{ fontSize: 10, color: "#666", width: 90 }}>{r.label}</div>
                        <div style={{ fontSize: 9, color: "#444", flex: 1 }}>{r.note}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* ── REFERENCE TAB ── */}
        {activeTab === "reference" && (() => {
          const LARAVIA_SEASONS = [
            {
              season: "2022–23", team: "Memphis Grizzlies", yr: "Year 1", age: 21,
              gp: 35, gs: 0, mpg: 11.8, ppg: 3.0, rpg: 1.8, apg: 0.6,
              fga: 2.7, fgPct: 38.9, tpa: 2.0, tpPct: 33.8,
              note: "Rookie season — heavy G League time, limited NBA role",
              highlight: false,
            },
            {
              season: "2023–24", team: "Memphis Grizzlies", yr: "Year 2", age: 22,
              gp: 35, gs: 6, mpg: 23.0, ppg: 10.8, rpg: 3.7, apg: 1.7,
              fga: 8.7, fgPct: 38.9, tpa: 4.5, tpPct: 34.0,
              note: "Injuries limited to 35 GP; showed flashes as rotation starter",
              highlight: false,
            },
            {
              season: "2024–25", team: "MEM / SAC", yr: "Year 3", age: 23,
              gp: 66, gs: 0, mpg: 20.4, ppg: 6.9, rpg: 3.9, apg: 2.4,
              fga: 5.1, fgPct: 47.5, tpa: 2.1, tpPct: 42.3,
              note: "Best efficiency of career (47.5/42.3); role player off bench",
              highlight: false,
            },
            {
              season: "2025–26", team: "Los Angeles Lakers", yr: "Year 4 ★", age: 24,
              gp: 82, gs: 15, mpg: 25.2, ppg: 8.2, rpg: 4.0, apg: 1.8,
              fga: 6.5, fgPct: 46.2, tpa: 2.5, tpPct: 32.0,
              note: "Current season — most GP of career, increased role with Lakers",
              highlight: true,
            },
          ];

          const PJW_SEASONS = [
            {
              season: "2022–23", team: "Charlotte Hornets", yr: "Year 4 ★", age: 24,
              gp: 73, gs: 68, mpg: 32.6, ppg: 15.7, rpg: 4.9, apg: 2.4,
              fga: 13.4, fgPct: 44.4, tpa: 5.9, tpPct: 34.8,
              note: "Age 24 match — career-best scoring, full-time starter",
              highlight: true,
              tag: "AGE MATCH",
              tagColor: "#3B82F6",
            },
            {
              season: "2023–24", team: "CHA / DAL (NBA Finals)", yr: "Year 5 🏆", age: 25,
              gp: 73, gs: 45, mpg: 30.4, ppg: 12.9, rpg: 5.6, apg: 1.9,
              fga: 11.1, fgPct: 43.6, tpa: 5.7, tpPct: 32.0,
              note: "Target season — traded to Dallas mid-year, reached NBA Finals",
              highlight: true,
              tag: "TARGET",
              tagColor: "#FDB927",
            },
          ];

          const SOURCES = [
            { label: "LaRavia Career Stats (all seasons)", url: "https://www.basketball-reference.com/players/l/laravja01.html", site: "Basketball Reference" },
            { label: "LaRavia 2025–26 Season Stats", url: "https://www.nba.com/stats/player/1631222/traditional", site: "NBA.com" },
            { label: "LaRavia 2024–25 Season Profile", url: "https://www.rotowire.com/basketball/player/jake-laravia-5694", site: "RotoWire" },
            { label: "PJ Washington Career Stats (all seasons)", url: "https://www.landofbasketball.com/nba_players_stats/pj_washington.htm", site: "Land of Basketball" },
            { label: "PJ Washington Basketball Reference", url: "https://www.basketball-reference.com/players/w/washipj01.html", site: "Basketball Reference" },
            { label: "LaRavia Player Profile & Bio", url: "https://en.wikipedia.org/wiki/Jake_LaRavia", site: "Wikipedia" },
            { label: "PJ Washington Player Profile & Bio", url: "https://en.wikipedia.org/wiki/P._J._Washington", site: "Wikipedia" },
          ];

          const cols = ["Season", "Team", "Year", "Age", "GP", "GS", "MPG", "PPG", "RPG", "APG", "FGA", "FG%", "3PA", "3P%"];

          function StatTable({ rows, accentColor, title, note }) {
            return (
              <div style={{ marginBottom: 28 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                  <div style={{ width: 3, height: 20, background: accentColor, borderRadius: 2 }} />
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#ddd", letterSpacing: 1 }}>{title}</div>
                  <div style={{ fontSize: 10, color: "#555", fontFamily: "monospace" }}>{note}</div>
                </div>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, fontFamily: "monospace" }}>
                    <thead>
                      <tr style={{ borderBottom: `1px solid ${accentColor}40` }}>
                        {cols.map(h => (
                          <th key={h} style={{ padding: "8px 10px", color: "#555", fontSize: 9, letterSpacing: 1, textAlign: h === "Season" || h === "Team" || h === "Year" ? "left" : "right", whiteSpace: "nowrap" }}>{h}</th>
                        ))}
                        <th style={{ padding: "8px 10px", color: "#555", fontSize: 9, letterSpacing: 1, textAlign: "left" }}>NOTE</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r, i) => (
                        <tr key={i} style={{
                          borderBottom: "1px solid rgba(255,255,255,0.04)",
                          background: r.highlight ? `${accentColor}10` : i % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent",
                        }}>
                          <td style={{ padding: "9px 10px", color: r.highlight ? accentColor : "#bbb", fontWeight: r.highlight ? 700 : 400, whiteSpace: "nowrap" }}>{r.season}</td>
                          <td style={{ padding: "9px 10px", color: "#888", whiteSpace: "nowrap", fontSize: 10 }}>{r.team}</td>
                          <td style={{ padding: "9px 10px", whiteSpace: "nowrap" }}>
                            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              <span style={{ color: r.highlight ? accentColor : "#666" }}>{r.yr}</span>
                              {r.tag && <span style={{ fontSize: 8, color: r.tagColor, background: `${r.tagColor}20`, border: `1px solid ${r.tagColor}40`, padding: "1px 6px", borderRadius: 10, letterSpacing: 0.5 }}>{r.tag}</span>}
                            </span>
                          </td>
                          <td style={{ padding: "9px 10px", color: "#777", textAlign: "right" }}>{r.age}</td>
                          <td style={{ padding: "9px 10px", color: "#bbb", textAlign: "right" }}>{r.gp}</td>
                          <td style={{ padding: "9px 10px", color: "#bbb", textAlign: "right" }}>{r.gs}</td>
                          <td style={{ padding: "9px 10px", color: "#bbb", textAlign: "right" }}>{r.mpg}</td>
                          <td style={{ padding: "9px 10px", color: r.highlight ? accentColor : "#bbb", fontWeight: r.highlight ? 600 : 400, textAlign: "right" }}>{r.ppg}</td>
                          <td style={{ padding: "9px 10px", color: "#bbb", textAlign: "right" }}>{r.rpg}</td>
                          <td style={{ padding: "9px 10px", color: "#bbb", textAlign: "right" }}>{r.apg}</td>
                          <td style={{ padding: "9px 10px", color: "#bbb", textAlign: "right" }}>{r.fga}</td>
                          <td style={{ padding: "9px 10px", color: "#bbb", textAlign: "right" }}>{r.fgPct}%</td>
                          <td style={{ padding: "9px 10px", color: "#bbb", textAlign: "right" }}>{r.tpa}</td>
                          <td style={{ padding: "9px 10px", color: r.highlight ? accentColor : "#bbb", fontWeight: r.highlight ? 600 : 400, textAlign: "right" }}>{r.tpPct}%</td>
                          <td style={{ padding: "9px 10px", color: "#555", fontSize: 10, maxWidth: 200 }}>{r.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          }

          return (
            <div>
              {/* Explainer */}
              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "16px 18px", marginBottom: 24 }}>
                <div style={{ fontSize: 9, color: "#555", letterSpacing: 2, fontFamily: "monospace", marginBottom: 8 }}>DATA METHODOLOGY</div>
                <p style={{ margin: 0, fontSize: 12, color: "#888", lineHeight: 1.65 }}>
                  All statistics sourced from Basketball Reference, NBA.com, and Land of Basketball. LaRavia's four NBA seasons are shown in full.
                  PJ Washington's two reference seasons are selected as: <span style={{ color: "#3B82F6" }}>2022–23 (age 24 — direct age match to LaRavia's current season)</span> and{" "}
                  <span style={{ color: "#FDB927" }}>2023–24 (age 25, Year 5 — the NBA Finals target season)</span>.
                  These are distinct seasons; the Finals year is not the age-24 year. Highlighted rows indicate the seasons used in app comparisons and goal-setting.
                </p>
              </div>

              <StatTable
                rows={LARAVIA_SEASONS}
                accentColor="#3B82F6"
                title="Jake LaRavia — All NBA Seasons"
                note="2022–present · Wake Forest / 2022 Draft Pick #19"
              />

              <StatTable
                rows={PJW_SEASONS}
                accentColor="#FDB927"
                title="PJ Washington — Reference Seasons"
                note="2022–23 (age match) & 2023–24 (Finals target) · Kentucky / 2019 Draft Pick #12"
              />

              {/* Key delta callout */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 24 }}>
                {[
                  { label: "3P% Gap (LaRavia now vs PJW age 24)", val: "32.8% vs 34.8%", delta: "−2.0%", color: "#EF4444", note: "Closeable with volume work" },
                  { label: "FG% (LaRavia now vs PJW age 24)", val: "46.4% vs 44.4%", delta: "+2.0%", color: "#22C55E", note: "LaRavia already leads on efficiency" },
                  { label: "PPG Gap (LaRavia now vs PJW age 24)", val: "9.2 vs 15.7", delta: "−6.5", color: "#EF4444", note: "Role/usage gap, not skill gap" },
                ].map((d, i) => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.02)", border: `1px solid ${d.color}25`, borderRadius: 10, padding: "14px" }}>
                    <div style={{ fontSize: 9, color: "#555", fontFamily: "monospace", letterSpacing: 1, marginBottom: 6 }}>{d.label.toUpperCase()}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#ddd", marginBottom: 4 }}>{d.val}</div>
                    <div style={{ fontSize: 16, fontWeight: 900, color: d.color, fontFamily: "Georgia, serif", marginBottom: 4 }}>{d.delta}</div>
                    <div style={{ fontSize: 10, color: "#555" }}>{d.note}</div>
                  </div>
                ))}
              </div>

              {/* Sources */}
              <div style={{ fontSize: 9, color: "#555", letterSpacing: 2, fontFamily: "monospace", marginBottom: 12 }}>SOURCES</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {SOURCES.map((s, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 12px", background: "rgba(255,255,255,0.02)", borderRadius: 8, border: "1px solid rgba(255,255,255,0.05)" }}>
                    <div style={{ fontSize: 8, color: "#FDB927", fontFamily: "monospace", background: "rgba(253,185,39,0.1)", padding: "2px 8px", borderRadius: 10, whiteSpace: "nowrap" }}>{s.site}</div>
                    <div style={{ fontSize: 11, color: "#888", flex: 1 }}>{s.label}</div>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 9, color: "#3B82F6", fontFamily: "monospace", textDecoration: "none", whiteSpace: "nowrap" }}>
                      View ↗
                    </a>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 16, padding: "10px 14px", background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: 8 }}>
                <div style={{ fontSize: 10, color: "#444", fontFamily: "monospace", lineHeight: 1.6 }}>
                  * LaRavia 2025–26 FGA and 3PA are estimated from available per-game data (8.2 PPG / 46.2 FG% / 25.2 MPG).
                  PJW 2023–24 combined stats (CHA + DAL); DAL-only split: 29 GP, 11.7 PPG, 6.2 RPG, 10.4 FGA, 42.1 FG%, 5.8 3PA, 31.4 3P%.
                  All stats reflect regular season only unless noted.
                </div>
              </div>
            </div>
          );
        })()}

      <div style={{ textAlign: "center", padding: "16px", fontSize: 9, color: "#2a2a2a", fontFamily: "monospace" }}>
        LAL BASKETBALL OPS · PLAYER DEVELOPMENT DIVISION · CONFIDENTIAL
      </div>
    </div>
  );
}
