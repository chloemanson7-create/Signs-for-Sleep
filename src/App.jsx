// Signs for Sleep - Practice Management App
// Stack: React (single component) + Supabase
// Replace SUPABASE_URL and SUPABASE_ANON_KEY with your actual values

import React, { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@supabase/supabase-js";

// ── CONFIG ─────────────────────────────────────────────────────────────────
const SUPABASE_URL = "https://zkesnhhduxtxinjdkbyn.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InprZXNuaGhkdXh0eGluamRrYnluIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY2NDI3OTgsImV4cCI6MjA5MjIxODc5OH0.6yG-4vONpCxi8k_kZm4vIAtUJIV8yxk6PtcKMJKK1Ho";
const COACH_PASSWORD = "sleep2024"; // Change this via Settings inside the app

// Bump the ?v= number any time you replace the logo file in Supabase Storage.
// Supabase's CDN caches files by URL, so re-uploading a file with the SAME
// name won't show up until the URL itself changes — bumping this version
// number forces browsers/the CDN to fetch the new file instead of a cached
// copy of the old one.
const LOGO_URL = "https://zkesnhhduxtxinjdkbyn.supabase.co/storage/v1/object/public/assets/logo.png?v=2";
const DEFAULT_SUPPORT_DAYS = 28;
const DEFAULT_CONTACT_EVERY = 7;

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Shown in small print under the diary so it's easy to confirm which version a
// device is actually running (installed web apps can hang on to an old one).
const APP_BUILD = "8 Nov 2026 · collapsible diary + quick buttons";

// iOS's "Add to Home Screen" web apps run in standalone mode, with no Safari
// UI around them — and window.print() silently does nothing there (no
// dialog, no error, nothing). It's a WebKit limitation, not something a web
// app can override. Detect it so the print buttons can guide someone to open
// the same page in an actual Safari tab instead, where Print → Save to Files
// works exactly as expected.
const isIosStandalone = () => {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent || navigator.platform || "");
  const standalone = navigator.standalone === true
    || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  return isIos && !!standalone;
};

// Every "Print / Save PDF" button in the app should call this instead of
// window.print() directly. On iPhone/iPad's installed Home Screen app,
// window.print() silently does nothing — showIosHelp (a useState setter
// passed in by the caller) opens IosPrintHelpModal instead of a plain
// alert(), because a native alert() can't hold a tappable link or QR code.
const printOrGuide = (showIosHelp) => {
  if (isIosStandalone()) {
    if (showIosHelp) showIosHelp(true);
    return;
  }
  window.print();
};

// Shown instead of a plain alert() when Print/Save PDF is tapped from an
// iPhone/iPad's installed Home Screen app. A same-origin link tapped from
// inside that installed app doesn't reliably launch real Safari — iOS keeps
// it inside the app's own standalone window rather than actually breaking
// out — so instead of a link, this gives two things that genuinely do work:
// a "Copy link" button (paste into Safari's address bar) and a QR code
// (scanning it with the iPhone's Camera app opens Safari directly, since
// that's a completely separate context from this installed app).
function IosPrintHelpModal({ open, onClose }) {
  const [copied, setCopied] = useState(false);
  if (!open) return null;

  const url = typeof window !== "undefined" ? window.location.origin : "";
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      // Clipboard API can fail without permission — the link is still shown
      // on screen below so it can be selected and copied manually.
    }
  };

  const steps = [
    "Long-press the QR code below, then choose \"Open in Safari\" — or scan it with your Camera app.",
    "Log in and go back to this page.",
    "Tap the Share icon, then \"Print\".",
    "On the print preview, tap the Share icon again and choose \"Save to Files\".",
  ];

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 2100,
      background: "rgba(44,36,32,0.55)", display: "flex",
      alignItems: "center", justifyContent: "center", padding: 20,
    }}>
      <div style={{
        background: C.white, borderRadius: 16, padding: 24,
        maxWidth: 340, width: "100%", textAlign: "center",
        maxHeight: "90vh", overflowY: "auto", boxSizing: "border-box",
      }}>
        <div style={{ fontSize: 30, marginBottom: 8 }}>🖨️</div>
        <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 8px", fontSize: 18 }}>
          Printing needs Safari
        </h3>
        <p style={{ fontSize: 13, color: C.dark, lineHeight: 1.6, marginBottom: 16 }}>
          The installed app can't open the print dialog on iPhone/iPad — that's
          an Apple restriction on Home Screen apps. To save this as a PDF:
        </p>

        <img src={qrSrc} alt="QR code to open this app in Safari" style={{ width: 110, height: 110, margin: "0 auto 14px", display: "block" }} />

        <ol style={{ textAlign: "left", fontSize: 12.5, color: C.dark, lineHeight: 1.6, margin: "0 0 18px", paddingLeft: 20 }}>
          {steps.map((step, i) => <li key={i} style={{ marginBottom: 6 }}>{step}</li>)}
        </ol>

        <button onClick={copyLink} style={{ ...gStyle.btnPrimary, marginBottom: 6 }}>
          {copied ? "✓ Link copied" : "📋 Copy link instead"}
        </button>
        <p style={{ fontSize: 11, color: C.muted, marginBottom: 18 }}>
          Then open Safari and paste it into the address bar
        </p>

        <button onClick={onClose} style={{ ...gStyle.btnSecondary, width: "100%" }}>
          Close
        </button>
      </div>
    </div>
  );
}

// ── PALETTE & STYLES ───────────────────────────────────────────────────────
const C = {
  terracotta: "#C4714A",
  terracottaLight: "#F0DDD4",
  terracottaDark: "#8C4E30",
  blue: "#6B8FA8",
  blueLight: "#D6E4EE",
  blueDark: "#3D5F74",
  gold: "#C9A84C",
  goldLight: "#F2E8CC",
  cream: "#FAF7F2",
  dark: "#2C2420",
  mid: "#6B5E58",
  muted: "#9E8E88",
  white: "#FFFFFF",
  success: "#5A8A6A",
  successLight: "#D6EAD8",
  danger: "#B85450",
  dangerLight: "#F0D6D4",
  warning: "#C9A84C",
  warningLight: "#F2E8CC",
  border: "rgba(196,113,74,0.18)",
};

const font = {
  display: "'Playfair Display', Georgia, serif",
  body: "'DM Sans', system-ui, sans-serif",
};

const gStyle = {
  app: {
    minHeight: "100vh",
    background: C.cream,
    fontFamily: font.body,
    color: C.dark,
  },
  card: {
    background: C.white,
    borderRadius: 16,
    border: `1px solid ${C.border}`,
    padding: "24px",
    marginBottom: 16,
  },
  input: {
    width: "100%",
    padding: "10px 14px",
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    fontFamily: font.body,
    fontSize: 14,
    background: C.white,
    color: C.dark,
    outline: "none",
    boxSizing: "border-box",
  },
  label: {
    display: "block",
    fontSize: 12,
    fontWeight: 600,
    color: C.mid,
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  btnPrimary: {
    background: C.terracotta,
    color: C.white,
    border: "none",
    borderRadius: 10,
    padding: "12px 24px",
    fontFamily: font.body,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    width: "100%",
  },
  btnSecondary: {
    background: "transparent",
    color: C.terracotta,
    border: `1.5px solid ${C.terracotta}`,
    borderRadius: 10,
    padding: "10px 20px",
    fontFamily: font.body,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  btnGold: {
    background: C.gold,
    color: C.white,
    border: "none",
    borderRadius: 10,
    padding: "10px 20px",
    fontFamily: font.body,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  btnDanger: {
    background: "transparent",
    color: C.danger,
    border: `1.5px solid ${C.danger}`,
    borderRadius: 10,
    padding: "8px 16px",
    fontFamily: font.body,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  header: {
    background: C.white,
    borderBottom: `1px solid ${C.border}`,
    padding: "16px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  logo: {
    fontFamily: font.display,
    fontSize: 22,
    color: C.terracotta,
    fontWeight: 700,
    letterSpacing: "-0.02em",
  },
  logoSub: {
    fontSize: 10,
    color: C.gold,
    fontWeight: 600,
    letterSpacing: "0.15em",
    textTransform: "uppercase",
    display: "block",
  },
  tag: (color, bg) => ({
    display: "inline-block",
    padding: "3px 10px",
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: "0.04em",
    color,
    background: bg,
  }),
};

// Dark ("night mode") counterpart to C — same key names, so any component
// that swaps `const T = isDark ? DARK_C : C` picks up a full theme without
// touching individual style rules. Used by the Sleep Diary's night mode.
const DARK_C = {
  terracotta: "#D98457",
  terracottaLight: "rgba(196,113,74,0.22)",
  terracottaDark: "#F0C4AC",
  blue: "#8FB2CC",
  blueLight: "rgba(107,143,168,0.22)",
  blueDark: "#C7DCE9",
  gold: "#D9BB66",
  goldLight: "rgba(201,168,76,0.22)",
  cream: "#1A1613",
  dark: "#F3EDE6",
  mid: "#C9BEB6",
  muted: "#948880",
  white: "#241F1B",
  success: "#8FC49E",
  successLight: "rgba(90,138,106,0.22)",
  danger: "#E0938E",
  dangerLight: "rgba(184,84,80,0.22)",
  warning: "#D9BB66",
  warningLight: "rgba(201,168,76,0.22)",
  border: "rgba(201,168,76,0.22)",
};

// Same idea for the wheel-picker popovers (TimeSelect/DurationSelect) and
// SuggestField, which build their styles from hardcoded hex rather than C.
const LIGHT_PICKER = {
  border: "rgba(196,113,74,0.18)", borderStrong: "rgba(196,113,74,0.25)", borderInput: "rgba(196,113,74,0.35)",
  bgDisabled: "#FAF7F2", bg: "#FFFFFF", text: "#2C2420", textMuted: "#9E8E88",
  gold: "#C9A84C", shadow: "rgba(44,36,32,0.18)", shadowSoft: "rgba(44,36,32,0.14)",
  accent: "#C4714A", accentText: "#8A4B2A", danger: "#B4453A", success: "#4A7C59",
};
const DARK_PICKER = {
  border: "rgba(201,168,76,0.25)", borderStrong: "rgba(201,168,76,0.35)", borderInput: "rgba(201,168,76,0.4)",
  bgDisabled: "#1F1B17", bg: "#241F1B", text: "#F3EDE6", textMuted: "#9E948C",
  gold: "#D9BB66", shadow: "rgba(0,0,0,0.45)", shadowSoft: "rgba(0,0,0,0.35)",
  accent: "#D98457", accentText: "#F0C4AC", danger: "#E0938E", success: "#8FC49E",
};

// ── HELPERS ────────────────────────────────────────────────────────────────
const toMin = (h, m) => parseInt(h || 0) * 60 + parseInt(m || 0);
const fromMin = (mins) => {
  if (mins < 0) mins += 1440;
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
};
const parseTime = (t) => {
  if (!t) return null;
  const parts = t.split(":").map(Number);
  return parts[0] * 60 + (parts[1] || 0); // handles HH:MM and HH:MM:SS
};
const diffMins = (start, end) => {
  let d = end - start;
  if (d < 0) d += 1440;
  return d;
};
const fmtDuration = (mins) => {
  if (!mins && mins !== 0) return "—";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
};

// Flips a 24-hour "HH:MM" between AM and PM (09:15 <-> 21:15).
const flipAmPm = (t) => {
  const mins = parseTime(t);
  if (mins === null) return null;
  const h = Math.floor(mins / 60), m = mins % 60;
  return `${String((h + 12) % 24).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

// A mistyped AM/PM shows up as a duration that silently wraps past midnight —
// e.g. 12:35 PM to 1:08 AM reads as a 12h 33m "nap". Rather than guess and
// change the data, this returns a flag plus the correction that WOULD make it
// plausible, so the parent can confirm with one tap. Returns null when the
// duration is unremarkable.
const implausibleDuration = (start, end, maxMins) => {
  if (!start || !end) return null;
  const dur = diffMins(parseTime(start), parseTime(end));
  if (dur <= maxMins) return null;
  // Try flipping each side; a single flip that lands in a sensible range is
  // almost always what was meant.
  const candidates = [
    { fixField: "end",   fixValue: flipAmPm(end),   dur: diffMins(parseTime(start), parseTime(flipAmPm(end))) },
    { fixField: "start", fixValue: flipAmPm(start), dur: diffMins(parseTime(flipAmPm(start)), parseTime(end)) },
  ].filter(c => c.fixValue && c.dur > 0 && c.dur <= maxMins);
  candidates.sort((a, b) => a.dur - b.dur);
  return { dur, suggestion: candidates[0] || null };
};

// Night-specific version of the check above. Unlike a same-day nap, flipping
// EITHER the bed_time or the wake_time by 12h produces the exact same
// "fixed" duration (shifting either side of a difference by 12h changes the
// mod-24h result by the same amount either way), so duration alone can never
// tell us which field was actually mistyped — always defaulting to "fix the
// second field" would keep suggesting the wrong one. Instead this leans on
// what time of day each field is: bedtimes are almost always PM/evening (or
// just after midnight), wake times are almost always AM/morning. Whichever
// entered value sits outside its expected half of the day is the one this
// suggests changing.
const implausibleNightDuration = (bedTime, wakeTime, maxMins) => {
  if (!bedTime || !wakeTime) return null;
  const dur = diffMins(parseTime(bedTime), parseTime(wakeTime));
  if (dur <= maxMins) return null;
  const candidates = [
    { fixField: "start", fixValue: flipAmPm(bedTime),  dur: diffMins(parseTime(flipAmPm(bedTime)), parseTime(wakeTime)) },
    { fixField: "end",   fixValue: flipAmPm(wakeTime), dur: diffMins(parseTime(bedTime), parseTime(flipAmPm(wakeTime))) },
  ].filter(c => c.fixValue && c.dur > 0 && c.dur <= maxMins);
  if (candidates.length === 0) return { dur, suggestion: null };
  const bedHour = Math.floor(parseTime(bedTime) / 60);
  const wakeHour = Math.floor(parseTime(wakeTime) / 60);
  const bedLooksWrong = bedHour >= 4 && bedHour < 12;   // entered as morning hours — unusual for a bedtime
  const wakeLooksWrong = wakeHour >= 12;                // entered as afternoon/evening hours — unusual for a wake time
  let suggestion;
  if (bedLooksWrong && !wakeLooksWrong) {
    suggestion = candidates.find(c => c.fixField === "start") || candidates[0];
  } else if (wakeLooksWrong && !bedLooksWrong) {
    suggestion = candidates.find(c => c.fixField === "end") || candidates[0];
  } else {
    // Genuinely ambiguous (both or neither look off) — fall back to shortest resulting duration.
    suggestion = [...candidates].sort((a, b) => a.dur - b.dur)[0];
  }
  return { dur, suggestion };
};
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};
const daysBetween = (a, b) =>
  Math.floor((new Date(b) - new Date(a)) / 86400000);

// Safe date offset using string arithmetic — avoids UTC timezone shift issues
// e.g. offsetDate("2026-05-06", -1) => "2026-05-05"
const offsetDate = (dateStr, delta) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d + delta); // local time, no UTC conversion
  return `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,"0")}-${String(dt.getDate()).padStart(2,"0")}`;
};

// ── SUPPORT PAUSE ────────────────────────────────────────────────────────────
// Chloé can pause a client's support (Foundations / Gentle Start). While paused the progress bar
// stays exactly where it was, the days paused are counted, and the support end date (plus the
// Gentle Start text-support week, if the pause falls inside it) moves out by those days.
// Columns on clients (see support-pause.sql):
//   support_paused_from (date)        the day the CURRENT pause starts (future date = scheduled)
//   support_paused_reason (text)      Chloé's private note for the current pause
//   support_paused_total_days (int)   days from pauses that have already finished
//   support_pause_log (jsonb)         [{ from, to, days, reason }] finished pauses
const startOfLocalDay = (ymd) => {
  const [y, m, d] = String(ymd).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
};
const fmtYmd = (ymd, withYear = true) =>
  startOfLocalDay(ymd).toLocaleDateString("en-AU", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
const dayWord = (n) => `${n} day${n === 1 ? "" : "s"}`;

const supportPauseState = (c) => {
  const from = c && c.support_paused_from ? String(c.support_paused_from).slice(0, 10) : null;
  const t = today();
  const banked = parseInt(c && c.support_paused_total_days, 10) || 0;
  const active = !!from && from <= t;
  const scheduled = !!from && from > t;
  const currentDays = active ? Math.max(0, daysBetween(from, t)) : 0;
  const log = c && Array.isArray(c.support_pause_log) ? c.support_pause_log : [];
  return {
    from, active, scheduled, currentDays, banked, log,
    totalPaused: banked + currentDays,
    reason: (c && c.support_paused_reason) || "",
  };
};

// Day X of Y, days left, % and the end date, with pauses taken out. While a pause is running
// "elapsed" doesn't move (so the bar stays put) and the end date slides out a day at a time.
const supportProgress = (c) => {
  const start = c && c.support_start_date ? String(c.support_start_date).slice(0, 10) : null;
  const total = (c && c.support_days) || DEFAULT_SUPPORT_DAYS;
  const pause = supportPauseState(c);
  const elapsed = start ? Math.max(0, daysBetween(start, today()) - pause.totalPaused) : 0;
  const left = total - elapsed;
  const pct = Math.min(100, Math.round((elapsed / total) * 100));
  const endDate = start ? offsetDate(start, total + pause.totalPaused) : null;
  return { start, total, elapsed, left, pct, pause, endDate };
};

// ── TIME WHEEL PICKER ─────────────────────────────────────────────────────
// Scroll-wheel style picker: Hour | Minute | AM/PM
// Output: clean HH:MM 24hr string — identical format to previous dropdown
// Input: HH:MM or HH:MM:SS (Supabase format) — both handled correctly

const WHEEL_HOURS = ["12","1","2","3","4","5","6","7","8","9","10","11"];
const WHEEL_MINS  = Array.from({ length: 60 }, (_, i) => String(i).padStart(2,"0"));
const WHEEL_AMPM  = ["am","pm"];
const ITEM_H = 40;  // px height of each item
const VISIBLE = 5;  // items visible, centre = selected
const REPEATS = 9;  // odd number of copies stacked for the circular/infinite-scroll effect
const MID_COPY = Math.floor(REPEATS / 2);

function parse24ToWheel(t) {
  if (!t) return { h: null, m: null, ampm: null };
  const parts = t.slice(0,5).split(":").map(Number);
  const h24 = parts[0], m = parts[1];
  const ampm = h24 < 12 ? "am" : "pm";
  const h12  = h24 === 0 ? 12 : h24 > 12 ? h24 - 12 : h24;
  return { h: h12, m, ampm };
}

// Gets the device's current time in HH:MM 24-hour format
const getCurrentTime = () => {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
};

function wheelTo24(h, m, ampm) {
  if (h === null || m === null || !ampm) return "";
  let h24 = parseInt(h);
  if (ampm === "am" && h24 === 12) h24 = 0;
  if (ampm === "pm" && h24 !== 12) h24 += 12;
  return `${String(h24).padStart(2,"0")}:${String(m).padStart(2,"0")}`;
}

// Parses free-typed 24-hour text into a canonical "HH:MM" string.
// Deliberately permissive about separators/padding ("930", "9:30", "09.30" all
// work) but strict about the resulting range, so an out-of-range or half-typed
// entry returns null and is simply never committed — the previously saved value
// stays untouched rather than being overwritten with something invalid.
// allowHourOnly lets 1–2 digits mean a whole hour ("12" -> 12:00). That's only
// safe once the client has finished typing, so it's used for the preview line
// and the on-blur commit, never for the as-you-type commit (where "12" is far
// more likely to be halfway to "12:30" than a finished entry).
const parseManual24 = (raw, { allowHourOnly = false } = {}) => {
  if (!raw) return null;
  const digits = String(raw).replace(/[^0-9]/g, "");
  let h, m;
  if (digits.length === 1 || digits.length === 2) {
    if (!allowHourOnly) return null;
    h = parseInt(digits, 10);
    m = 0;
  } else if (digits.length === 3 || digits.length === 4) {
    h = parseInt(digits.slice(0, digits.length - 2), 10);
    m = parseInt(digits.slice(-2), 10);
  } else {
    return null;
  }
  if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

// Renders a 24-hour "HH:MM" value back as friendly 12-hour text, used for the
// read-back confirmation line under the manual input.
const to12hLabel = (t) => {
  const p = parse24ToWheel(t);
  if (p.h === null) return "";
  return `${p.h}:${String(p.m).padStart(2, "0")} ${p.ampm.toUpperCase()}`;
};

// Scroll-wheel column used by TimeSelect and DurationSelect.
// circular=true (default) makes it wrap infinitely (12→1→...→11→12, etc) by
// stacking the item list several times and silently recentring the scroll
// position near the middle copy once you drift toward either outer edge —
// since every copy is visually identical, that recentre is imperceptible.
// circular=false gives a plain, non-wrapping list (used for AM/PM, where
// wrapping a 2-item list doesn't add anything).
function WheelColumn({ items, selected, onSelect, circular = true }) {
  const scrollRef = useRef(null);
  const timerRef  = useRef(null);
  const n = items.length;
  const selStr = selected !== null ? String(selected) : null;
  const selectedIdx = selStr !== null ? items.indexOf(selStr) : 0; // untouched wheels rest on item 0

  const scrollToIndex = (itemIdx) => {
    if (!scrollRef.current) return;
    const target = circular ? MID_COPY * n + itemIdx : itemIdx;
    scrollRef.current.scrollTop = target * ITEM_H;
  };

  // Re-sync scroll position whenever the selected value changes from OUTSIDE
  // (e.g. switching to a different saved diary entry), not on every render.
  useEffect(() => {
    scrollToIndex(selectedIdx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selStr]);

  const onScroll = () => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (!scrollRef.current) return;
      const rawIndex = Math.round(scrollRef.current.scrollTop / ITEM_H);
      let itemIdx, finalRaw;
      if (circular) {
        itemIdx = ((rawIndex % n) + n) % n;
        const copy = Math.floor(rawIndex / n);
        finalRaw = (copy <= 1 || copy >= REPEATS - 2) ? MID_COPY * n + itemIdx : rawIndex;
      } else {
        itemIdx = Math.max(0, Math.min(n - 1, rawIndex));
        finalRaw = itemIdx;
      }
      scrollRef.current.scrollTop = finalRaw * ITEM_H;
      onSelect(items[itemIdx]);
    }, 100);
  };

  const fullList = circular
    ? Array.from({ length: REPEATS * n }, (_, i) => items[i % n])
    : items;

  return (
    <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
      {/* Selection band */}
      <div style={{
        position: "absolute", pointerEvents: "none", zIndex: 1,
        top: ITEM_H * Math.floor(VISIBLE / 2), left: 0, right: 0, height: ITEM_H,
        background: "rgba(196,113,74,0.1)",
        borderTop: "1.5px solid rgba(196,113,74,0.4)",
        borderBottom: "1.5px solid rgba(196,113,74,0.4)",
        borderRadius: 6,
      }} />
      {/* Top fade */}
      <div style={{
        position: "absolute", pointerEvents: "none", zIndex: 2,
        top: 0, left: 0, right: 0, height: ITEM_H * Math.floor(VISIBLE / 2),
        background: "linear-gradient(to bottom, rgba(255,255,255,0.9) 60%, transparent)",
      }} />
      {/* Bottom fade */}
      <div style={{
        position: "absolute", pointerEvents: "none", zIndex: 2,
        bottom: 0, left: 0, right: 0, height: ITEM_H * Math.floor(VISIBLE / 2),
        background: "linear-gradient(to top, rgba(255,255,255,0.9) 60%, transparent)",
      }} />
      <div
        ref={scrollRef}
        onScroll={onScroll}
        style={{
          height: ITEM_H * VISIBLE,
          overflowY: "scroll",
          scrollSnapType: "y mandatory",
          WebkitOverflowScrolling: "touch",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        <div style={{ height: ITEM_H * Math.floor(VISIBLE / 2) }} />
        {fullList.map((item, i) => {
          const itemIdx = i % n;
          const active = selStr !== null ? item === selStr : itemIdx === 0;
          return (
            <div
              key={i}
              onClick={() => {
                onSelect(item);
                scrollToIndex(itemIdx);
              }}
              style={{
                height: ITEM_H, display: "flex",
                alignItems: "center", justifyContent: "center",
                fontSize: active ? 20 : 17,
                fontFamily: "'DM Sans', system-ui, sans-serif",
                fontWeight: active ? 700 : 400,
                color: active ? "#C4714A" : "#9E8E88",
                cursor: "pointer",
                scrollSnapAlign: "center",
                userSelect: "none",
                transition: "font-size 0.1s, color 0.1s",
              }}
            >
              {item.toUpperCase()}
            </div>
          );
        })}
        <div style={{ height: ITEM_H * Math.floor(VISIBLE / 2) }} />
      </div>
    </div>
  );
}

function TimeSelect({ value, onChange, disabled, placeholder, dark = false }) {
  const p = dark ? DARK_PICKER : LIGHT_PICKER;
  // When opening with empty value, default to current device time instead of nulls
  const init = parse24ToWheel(value || getCurrentTime());
  const [h,    setH]    = useState(init.h);
  const [m,    setM]    = useState(init.m);
  const [ampm, setAmpm] = useState(init.ampm || "am");
  const [open, setOpen] = useState(false);
  // "wheel" | "manual" — purely a display preference for this picker. Both modes
  // read from and write to the same HH:MM value, so switching never alters or
  // clears what's already saved; it only changes how the value is edited.
  const [mode, setMode] = useState("wheel");
  // Draft text for the manual box. Held separately so half-typed input ("9",
  // "93") stays local and is never pushed to onChange — only a fully valid time
  // is ever committed, leaving any existing saved value intact until then.
  const [manualDraft, setManualDraft] = useState(value ? value.slice(0, 5) : "");
  // True while the manual box has focus. While the client is mid-type, the sync
  // effect below must NOT rewrite what they've typed — doing so was what turned
  // "1200" into "01:200" (a 3-digit commit fired, then overwrote the draft).
  const manualFocused = useRef(false);
  const wrapRef = useRef(null);
  // The panel has a 220px minimum width, but in the two-column nap grid each
  // field is only about half the screen. Anchored left, the right-hand field's
  // panel therefore spills past the viewport edge — which is what made the page
  // appear zoomed/scrolled sideways. When there isn't room to the right, anchor
  // the panel to the field's right edge so it opens inward instead.
  const [alignRight, setAlignRight] = useState(false);
  useEffect(() => {
    if (!open || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const PANEL_MIN = 220;
    setAlignRight(rect.left + Math.max(PANEL_MIN, rect.width) > window.innerWidth - 8);
  }, [open]);

  // Sync when external value changes (loading saved data)
  useEffect(() => {
    const p = parse24ToWheel(value);
    if (p.h !== null) { setH(p.h); setM(p.m); setAmpm(p.ampm); }
    if (!manualFocused.current) setManualDraft(value ? value.slice(0, 5) : "");
  }, [value]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const fn = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        // Commit anything pending in the manual box first — clicking away
        // unmounts the input, so blur can't be relied on to fire here.
        if (manualFocused.current) onManualBlur();
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [open, manualDraft, value]);

  // Only fires when a wheel is genuinely touched (click or scroll-settle).
  // At that moment, any OTHER wheel that's still untouched (null) commits to
  // whatever it's currently resting on — so tapping just the hour wheel while
  // minutes rests on "00" correctly saves ":00" instead of silently staying
  // unset. Opening the picker and closing it without touching anything still
  // leaves the value blank, since handle() never fires in that case.
  const handle = (field, val) => {
    const nextH = field === "h" ? val : (h !== null ? h : 12);
    const nextM = field === "m" ? val : (m !== null ? m : 0);
    const nextAmpm = field === "ampm" ? val : (ampm || "am");
    if (field === "h") setH(val); else if (h === null) setH(12);
    if (field === "m") setM(val); else if (m === null) setM(0);
    if (field === "ampm") setAmpm(val); else if (!ampm) setAmpm("am");
    const result = wheelTo24(nextH, nextM, nextAmpm);
    if (result) onChange(result);
  };

  // While typing, only a complete 4-digit time commits. A 3-digit string like
  // "120" is ambiguous — it's a valid 1:20, but far more often it's someone
  // halfway through "1200" — so it's left alone until they finish or move on.
  const onManualType = (raw) => {
    setManualDraft(raw);
    const digits = String(raw).replace(/[^0-9]/g, "");
    if (digits.length === 4) {
      const parsed = parseManual24(raw);
      if (parsed && parsed !== value) onChange(parsed);
    }
  };

  // On blur the entry is finished, so shorter forms are safe to accept:
  // "730" -> 07:30, "12" -> 12:00. The box is then normalised to "HH:MM".
  const onManualBlur = () => {
    manualFocused.current = false;
    const parsed = parseManual24(manualDraft, { allowHourOnly: true });
    if (parsed) {
      setManualDraft(parsed);
      if (parsed !== value) onChange(parsed);
    } else {
      // Unparseable — restore whatever was actually saved rather than leaving
      // stray text sitting in the box looking like it was accepted.
      setManualDraft(value ? value.slice(0, 5) : "");
    }
  };

  const manualParsed = parseManual24(manualDraft, { allowHourOnly: true });
  const manualInvalid = manualDraft.trim() !== "" && !manualParsed;

  // Derived from the saved value, NOT the wheel state — the wheels pre-seed to
  // the current device time so they open somewhere useful, but an untouched
  // picker must still read as empty rather than appearing to hold a time.
  const label = value ? to12hLabel(value) : (placeholder || "Select time…");

  return (
    <div ref={wrapRef} style={{ position: "relative" }}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(o => !o)}
        style={{
          width: "100%", padding: "10px 14px",
          border: `1px solid ${p.border}`,
          borderRadius: 8,
          fontFamily: "'DM Sans', system-ui, sans-serif",
          fontSize: 14,
          background: disabled ? p.bgDisabled : p.bg,
          color: value ? p.text : p.textMuted,
          outline: "none", cursor: disabled ? "default" : "pointer",
          textAlign: "left", display: "flex",
          alignItems: "center", justifyContent: "space-between",
          boxSizing: "border-box",
        }}
      >
        <span>{label}</span>
        {!disabled && <span style={{ color: p.gold, fontSize: 11 }}>{open ? "▲" : "▼"}</span>}
      </button>

      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 6px)", zIndex: 9999,
          ...(alignRight ? { right: 0 } : { left: 0 }),
          background: p.bg,
          border: `1px solid ${p.borderStrong}`,
          borderRadius: 14,
          boxShadow: `0 12px 40px ${p.shadow}`,
          padding: "8px 8px 10px",
          width: "100%", minWidth: 220,
          maxWidth: "calc(100vw - 16px)", boxSizing: "border-box",
        }}>
          {/* Mode toggle — display preference only. Both modes edit the same
              underlying HH:MM value, so switching never clears anything. */}
          <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
            {[["wheel", "Time wheel"], ["manual", "Type it in"]].map(([key, text]) => (
              <button
                key={key}
                type="button"
                onClick={() => setMode(key)}
                style={{
                  flex: 1, padding: "6px 8px", borderRadius: 7,
                  border: `1px solid ${p.accent}`,
                  background: mode === key ? p.accent : "transparent",
                  color: mode === key ? "#FFFFFF" : p.accentText,
                  fontSize: 12, fontWeight: 600, cursor: "pointer",
                  fontFamily: "'DM Sans', system-ui, sans-serif",
                }}
              >
                {text}
              </button>
            ))}
          </div>

          {mode === "wheel" ? (
            <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
              <WheelColumn
                items={WHEEL_HOURS}
                selected={h !== null ? String(h) : null}
                onSelect={(v) => handle("h", parseInt(v))}
              />
              <div style={{ color: p.textMuted, fontSize: 20, fontWeight: 700, paddingBottom: 2 }}>:</div>
              <WheelColumn
                items={WHEEL_MINS}
                selected={m !== null ? String(m).padStart(2,"0") : null}
                onSelect={(v) => handle("m", parseInt(v))}
              />
              <WheelColumn
                items={WHEEL_AMPM}
                selected={ampm}
                onSelect={(v) => handle("ampm", v)}
                circular={false}
              />
            </div>
          ) : (
            <div style={{ padding: "4px 4px 2px" }}>
              <label style={{
                display: "block", fontSize: 11, fontWeight: 600, letterSpacing: 0.3,
                color: p.textMuted, marginBottom: 5, textTransform: "uppercase",
                fontFamily: "'DM Sans', system-ui, sans-serif",
              }}>
                24-hour time
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={manualDraft}
                onChange={(e) => onManualType(e.target.value)}
                onFocus={() => { manualFocused.current = true; }}
                onBlur={onManualBlur}
                placeholder="e.g. 07:00, 13:30, 19:45"
                style={{
                  width: "100%", padding: "10px 12px", boxSizing: "border-box",
                  border: `1px solid ${manualInvalid ? p.danger : p.borderInput}`,
                  borderRadius: 8, fontSize: 16, letterSpacing: 1,
                  fontFamily: "'DM Sans', system-ui, sans-serif",
                  color: p.text, outline: "none",
                }}
              />
              {/* Read-back line: the AM/PM safeguard. Typing 24-hour removes the
                  ambiguity at entry, and this confirms how it was understood. */}
              <div style={{ marginTop: 7, fontSize: 12, minHeight: 17, fontFamily: "'DM Sans', system-ui, sans-serif" }}>
                {manualParsed ? (
                  <span style={{ color: p.success, fontWeight: 600 }}>✓ {to12hLabel(manualParsed)}</span>
                ) : manualInvalid ? (
                  <span style={{ color: p.danger }}>Enter a time between 00:00 and 23:59</span>
                ) : (
                  <span style={{ color: p.textMuted }}>Midnight is 00:00 · midday is 12:00</span>
                )}
              </div>
            </div>
          )}
          <button
            onClick={() => setOpen(false)}
            style={{
              marginTop: 8, width: "100%", padding: "9px",
              border: "none", borderRadius: 8,
              background: p.accent, color: "#FFFFFF",
              fontSize: 13, fontFamily: "'DM Sans', system-ui, sans-serif",
              fontWeight: 600, cursor: "pointer",
            }}
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}

// ── DURATION WHEEL PICKER ───────────────────────────────────────────────────
// Same scroll-wheel style as TimeSelect, but for a length of time rather than
// a clock time — no AM/PM column. Value is stored/returned as total minutes.
const WHEEL_DUR_HOURS = Array.from({ length: 10 }, (_, i) => String(i)); // 0–9 hours

function parseMinsToWheel(mins) {
  if (mins === null || mins === undefined || mins === "") return { h: null, m: null };
  const total = parseInt(mins);
  if (isNaN(total)) return { h: null, m: null };
  return { h: Math.floor(total / 60), m: total % 60 };
}

function wheelToMins(h, m) {
  if (h === null || m === null) return null;
  return parseInt(h) * 60 + parseInt(m);
}

function DurationSelect({ value, onChange, disabled, placeholder, dark = false }) {
  const p = dark ? DARK_PICKER : LIGHT_PICKER;
  const init = parseMinsToWheel(value);
  const [h,    setH]    = useState(init.h);
  const [m,    setM]    = useState(init.m);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  // Same viewport-overflow guard as TimeSelect — see the comment there.
  const [alignRight, setAlignRight] = useState(false);
  useEffect(() => {
    if (!open || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const PANEL_MIN = 220;
    setAlignRight(rect.left + Math.max(PANEL_MIN, rect.width) > window.innerWidth - 8);
  }, [open]);

  // Sync when external value changes (loading saved data)
  useEffect(() => {
    const p = parseMinsToWheel(value);
    setH(p.h); setM(p.m);
  }, [value]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const fn = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [open]);

  const handle = (field, val) => {
    const nextH = field === "h" ? val : (h !== null ? h : 0);
    const nextM = field === "m" ? val : (m !== null ? m : 0);
    if (field === "h") setH(val); else if (h === null) setH(0);
    if (field === "m") setM(val); else if (m === null) setM(0);
    onChange(wheelToMins(nextH, nextM));
  };

  const label = h !== null && m !== null
    ? fmtDuration(wheelToMins(h, m))
    : placeholder || "Select duration…";

  return (
    <div ref={wrapRef} style={{ position: "relative" }}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(o => !o)}
        style={{
          width: "100%", padding: "10px 14px",
          border: `1px solid ${p.border}`,
          borderRadius: 8,
          fontFamily: "'DM Sans', system-ui, sans-serif",
          fontSize: 14,
          background: disabled ? p.bgDisabled : p.bg,
          color: h !== null ? p.text : p.textMuted,
          outline: "none", cursor: disabled ? "default" : "pointer",
          textAlign: "left", display: "flex",
          alignItems: "center", justifyContent: "space-between",
          boxSizing: "border-box",
        }}
      >
        <span>{label}</span>
        {!disabled && <span style={{ color: p.gold, fontSize: 11 }}>{open ? "▲" : "▼"}</span>}
      </button>

      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 6px)", zIndex: 9999,
          ...(alignRight ? { right: 0 } : { left: 0 }),
          background: p.bg,
          border: `1px solid ${p.borderStrong}`,
          borderRadius: 14,
          boxShadow: `0 12px 40px ${p.shadow}`,
          padding: "8px 8px 10px",
          width: "100%", minWidth: 220,
          maxWidth: "calc(100vw - 16px)", boxSizing: "border-box",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
            <WheelColumn
              items={WHEEL_DUR_HOURS}
              selected={h !== null ? String(h) : null}
              onSelect={(v) => handle("h", parseInt(v))}
            />
            <div style={{ color: p.textMuted, fontSize: 13, fontWeight: 700, paddingBottom: 2 }}>hr</div>
            <WheelColumn
              items={WHEEL_MINS}
              selected={m !== null ? String(m).padStart(2,"0") : null}
              onSelect={(v) => handle("m", parseInt(v))}
            />
            <div style={{ color: p.textMuted, fontSize: 13, fontWeight: 700, paddingBottom: 2 }}>min</div>
          </div>
          <button
            onClick={() => setOpen(false)}
            style={{
              marginTop: 8, width: "100%", padding: "9px",
              border: "none", borderRadius: 8,
              background: p.accent, color: "#FFFFFF",
              fontSize: 13, fontFamily: "'DM Sans', system-ui, sans-serif",
              fontWeight: 600, cursor: "pointer",
            }}
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}

// ── INTAKE QUESTIONS ───────────────────────────────────────────────────────
const PRONOUNS = ["She/her", "They/them", "He/him", "Prefer not to say"];

const PM_TIMES = Array.from({ length: 24 }, (_, i) => {
  const h = Math.floor(i / 2) + 12 > 12 ? Math.floor(i / 2) + 12 - 12 : Math.floor(i / 2) + 12;
  const m = i % 2 === 0 ? "00" : "30";
  const ampm = Math.floor(i / 2) + 12 >= 12 && Math.floor(i / 2) + 12 < 24 ? "pm" : "am";
  return `${h}:${m}${ampm}`;
});
const AM_TIMES = Array.from({ length: 24 }, (_, i) => {
  const base = i + 4;
  const h = base % 12 === 0 ? 12 : base % 12;
  const ampm = base < 12 ? "am" : "pm";
  return `${h}:00${ampm}`;
});
const BEDTIMES = ["6:00pm","6:30pm","7:00pm","7:30pm","8:00pm","8:30pm","9:00pm","9:30pm","10:00pm","10:30pm","11:00pm","11:30pm","12:00am"];
const WAKETIMES = ["4:00am","4:30am","5:00am","5:30am","6:00am","6:30am","7:00am","7:30am","8:00am","8:30am","9:00am","9:30am","10:00am"];
const SLEEP_ASSOCIATIONS = ["Dummy/pacifier","Rocking","Patting","Singing","Lullaby","White/pink noise","Sleep sack","Soft toy/comforter","Feed to sleep","Contact/holding","Motion (pram/car)","Other"];
const TIRED_CUES = ["Yawning","Rubbing eyes","Red eyebrows/rimmed eyes","Irritable/fussy","Glazed eyes","Becomes clumsy","Pulling ears","Zoning out","None obvious"];

const INTAKE_SECTIONS = [
  {
    title: "About You",
    fields: [
      { key: "parent_name", label: "Your name", type: "text" },
      { key: "parent_pronouns", label: "Your preferred pronouns", type: "select", options: PRONOUNS },
      { key: "parent_email", label: "Your email address", type: "email" },
      { key: "partner_name", label: "Partner's name (if applicable)", type: "text" },
      { key: "partner_pronouns", label: "Partner's preferred pronouns (if applicable)", type: "select", options: PRONOUNS },
      { key: "child_name", label: "Child's name", type: "text" },
      { key: "child_dob", label: "Child's date of birth", type: "date" },
      { key: "child_age_weeks", label: "Child's corrected age (if premature, in weeks)", type: "text" },
      { key: "siblings", label: "Name and age/s of sibling/s (if applicable)", type: "text" },
    ],
  },
  {
  title: "Family & Household",
  fields: [
    { key: "household_members", label: "Who lives in the household, including other children and their ages?", type: "textarea" },
    { key: "sleep_space_sharing", label: "Does your child share a room with a sibling, or is a room-share/co-sleeping situation part of your setup?", type: "textarea" },
    { key: "caregiver_night_roles", label: "Who currently handles night wakings, and how is that shared between caregivers?", type: "textarea" },
    { key: "other_support", label: "Do you have regular support from family, friends, or paid help (e.g. grandparents, a cleaner, a nanny)?", type: "textarea" },
    { key: "pets_household", label: "Any pets in the home that are part of the sleep environment (e.g. sleep in the bedroom)?", type: "text" },
    { key: "household_noise", label: "Is the home generally quiet, or is there regular noise/activity during nap and bed times (other kids, traffic, shared walls, etc.)?", type: "textarea" },
  ],
},
  {
    title: "Child's Health History",
    fields: [
      { key: "birth_type", label: "How was your baby born?", type: "select", options: ["Vaginally","Caesarean","Vaginal after caesarean (VBAC)","Assisted (forceps/vacuum)"] },
      { key: "birth_weight", label: "Birth weight", type: "text" },
      { key: "health_conditions", label: "Any diagnosed health conditions or medical history relevant to sleep (e.g. reflux, tongue tie, allergies)?", type: "textarea" },
      { key: "medications", label: "Is your child taking any prescribed, over the counter, herbal or naturopathic medicines, vitamins or supplements?", type: "textarea" },
      { key: "weight_concerns", label: "Are there any concerns about your child's weight?", type: "textarea" },
      { key: "other_practitioners", label: "Is your child currently seeing any other health care professional or alternative/complementary therapist? Please specify:", type: "textarea" },
      { key: "snoring", label: "Does your child ever snore and/or sleep with their mouth open? If so, how often and for how long?", type: "textarea" },
      { key: "health_notes", label: "Any other health information you'd like me to know?", type: "textarea" },
    ],
  },
  {
    title: "Current Sleep Situation",
    fields: [
      { key: "sleep_location", label: "Where does your child currently sleep?", type: "text" },
      { key: "sleep_associations", label: "What does your child need to fall asleep? (select all that apply)", type: "multicheck", options: SLEEP_ASSOCIATIONS, otherKey: "sleep_associations_other" },
      { key: "typical_bedtime", label: "What time does your child usually go to sleep?", type: "select", options: BEDTIMES },
      { key: "typical_wake_time", label: "What time does your child usually wake for the day?", type: "select", options: WAKETIMES },
      { key: "night_wakings_count", label: "On an average night, how many times does your child wake overnight?", type: "select", options: Array.from({ length: 26 }, (_, i) => `${i}`) },
      { key: "night_wakings_duration", label: "How long are they typically awake?", type: "select", options: ["Less than 15 minutes","15-30 minutes","30-60 minutes","More than 60 minutes","Varies"] },
      { key: "night_wakings_notes", label: "Any additional details about night wakings", type: "textarea" },
      { key: "nap_number", label: "How many naps per day?", type: "select", options: Array.from({ length: 16 }, (_, i) => `${i}`) },
      { key: "nap_details", label: "Describe a typical nap (duration, location, how they fall asleep)", type: "textarea" },
      { key: "wake_window", label: "What is your child's typical amount of time awake before becoming tired?", type: "text" },
      { key: "tired_cues", label: "What tired cues does your child show? (select all that apply)", type: "multicheck", options: TIRED_CUES, otherKey: "tired_cues_other" },
      { key: "sleep_problem_overview", label: "Please give a brief overview of your child's sleep problem/issue and what methods (if any) you have tried so far to alleviate this.", type: "textarea" },
      { key: "daytime_temperament", label: "What is your child's temperament usually like during the day?", type: "textarea" },
      { key: "daytime_rhythm", label: "What does a typical day look like outside of sleep — outdoor time, movement, screen time, daylight exposure?", type: "textarea" },
{ key: "temperament_sensory", label: "Would you describe your child as sensitive to their environment (noise, light, touch, transitions), or fairly easygoing?", type: "textarea" },
{ key: "siblings_impact", label: "If you have other children, how does their routine or sleep interact with this child's sleep?", type: "textarea" },
    ],
  },
  {
    title: "Feeding",
    fields: [
      { key: "feeding_type", label: "How is your child currently fed? (breastfed / expressed / formula / solids / combination)", type: "text" },
      { key: "meal_times", label: "What are your child's approximate meal/feed times in 24 hours?", type: "textarea" },
      { key: "night_feeds", label: "Does your child feed overnight? How often and how long?", type: "textarea" },
      { key: "feed_to_sleep", label: "Is there anything you are doing in relation to getting your child to/back to sleep that you want to stop doing?", type: "text" },
      { key: "solids_started", label: "Have solids been introduced? If so, how are they with eating (amount/variation/enjoy or dislike meal times etc.)?", type: "textarea" },
      { key: "feeding_concerns", label: "Any feeding concerns or difficulties?", type: "textarea" },
    ],
  },
  {
  title: "You & Your Wellbeing",
  fields: [
    { key: "parent_sleep_impact", label: "How is your own sleep and energy being affected right now?", type: "textarea" },
    { key: "capacity_for_change", label: "Realistically, how much time and energy do you feel you have for making changes at the moment?", type: "textarea" },
    { key: "support_network", label: "Who do you feel you can lean on for support during this process?", type: "textarea" },
    { key: "pregnancy_birth_wellbeing", label: "If you carried and gave birth to your child, how was your pregnancy and birth experience for you, physically and emotionally? (For example, any significant anxiety, complications, or a birth that was hard to process.) Share only what you're comfortable with, or skip this if it doesn't apply.", type: "textarea" },
    { key: "postnatal_wellbeing", label: "Since becoming a parent, have you experienced postnatal depression or anxiety, or a period of low mood or heightened worry? If so, did you get the support you needed, and are any aspects still with you today? Share only what you're comfortable with.", type: "textarea" },
    { key: "previous_approaches_feelings", label: "If you've tried other sleep approaches before, how did they feel to follow — for you, not just whether they worked?", type: "textarea" },
    { key: "non_negotiables", label: "Is there anything you know you're not willing to try, or won't work for your family, regardless of whether it 'works' (e.g. co-sleeping, waking your baby up at a set time each morning even if they're still asleep)?", type: "textarea" },
  ],
},
  {
  title: "Parenting Values & Approach",
  fields: [
    { key: "parenting_style", label: "How would you describe your parenting style or values? (e.g. attachment-focused, routine-based, gentle/responsive, still figuring it out)", type: "textarea" },
    { key: "cultural_family_considerations", label: "Are there any cultural, family, or personal values around sleep, feeding, or parenting that are important to factor in?", type: "textarea" },
    { key: "communication_tools", label: "Do you currently use any signing, key words, or other communication tools with your child? Is this something you'd like to learn more about & how it can help with sleep?", type: "textarea" },
    { key: "caregiver_alignment", label: "If there are two (or more) caregivers, are you both/all aligned on the approach you'd like to take? Any differences worth knowing about?", type: "textarea" },
  ],
},
  {
    title: "Your Concerns & Goals",
    fields: [
      { key: "main_concerns", label: "What are your main sleep concerns?", type: "textarea" },
      { key: "family_impact", label: "Explain how the problem/issue affects you, your child and the rest of the family.", type: "textarea" },
      { key: "goals", label: "What does success look like for you? What are your sleep goals?", type: "textarea" },
      { key: "anything_else", label: "Is there anything else you'd like me to know before we start?", type: "textarea" },
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════════════════

// Generate a unique token for this browser session
const genToken = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // Register the PWA service worker so the app can be installed to a
  // phone's home screen and load instantly / work offline. Silently does
  // nothing on browsers that don't support it.
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem("sfs_session");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Coach sessions don't need token validation
        if (parsed.role === "coach") {
          setSession(parsed);
          setLoading(false);
          return;
        }
        // For clients, verify the token still matches Supabase
        if (parsed.role === "client" && parsed.token && parsed.clientId) {
          supabase
            .from("clients")
            .select("session_token, name")
            .eq("id", parsed.clientId)
            .maybeSingle()
            .then(({ data }) => {
              if (data && data.session_token === parsed.token) {
                setSession(parsed);
              } else {
                // Token mismatch — another device has logged in
                localStorage.removeItem("sfs_session");
              }
              setLoading(false);
            });
          return;
        }
      } catch {}
    }
    setLoading(false);
  }, []);

  const login = async (s) => {
    // For client logins, write a session token to Supabase
    if (s.role === "client") {
      const token = genToken();
      await supabase
        .from("clients")
        .update({ session_token: token })
        .eq("id", s.clientId);
      const sessionWithToken = { ...s, token };
      setSession(sessionWithToken);
      localStorage.setItem("sfs_session", JSON.stringify(sessionWithToken));
    } else {
      setSession(s);
      localStorage.setItem("sfs_session", JSON.stringify(s));
    }
  };

  const logout = async (clientId) => {
    if (clientId) {
      await supabase
        .from("clients")
        .update({ session_token: null })
        .eq("id", clientId);
    }
    setSession(null);
    localStorage.removeItem("sfs_session");
  };

  if (loading) return <Splash />;
  if (!session) return <LoginScreen onLogin={login} />;
  if (session.role === "coach") return <CoachApp session={session} onLogout={() => logout(null)} />;
  return <ClientApp session={session} onLogout={() => logout(session.clientId)} />;
}

// ── SPLASH ──────────────────────────────────────────────────────────────────
function Splash() {
  return (
    <div style={{ ...gStyle.app, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ ...gStyle.logo, fontSize: 32, marginBottom: 8 }}>Signs for Sleep</div>
        <div style={{ color: C.muted, fontSize: 14 }}>Loading…</div>
      </div>
    </div>
  );
}

// ── STAR positions for login background ─────────────────────────────────────
const STARS = [
  { top: "5%",  left: "6%",  size: 28, op: 0.75 },
  { top: "10%", left: "84%", size: 22, op: 0.65 },
  { top: "3%",  left: "50%", size: 16, op: 0.55 },
  { top: "24%", left: "92%", size: 24, op: 0.7  },
  { top: "38%", left: "2%",  size: 18, op: 0.6  },
  { top: "58%", left: "91%", size: 26, op: 0.65 },
  { top: "70%", left: "4%",  size: 20, op: 0.6  },
  { top: "80%", left: "82%", size: 22, op: 0.65 },
  { top: "87%", left: "16%", size: 24, op: 0.6  },
  { top: "92%", left: "60%", size: 16, op: 0.55 },
  { top: "32%", left: "94%", size: 14, op: 0.5  },
  { top: "52%", left: "1%",  size: 18, op: 0.55 },
  { top: "17%", left: "42%", size: 13, op: 0.45 },
  { top: "74%", left: "36%", size: 15, op: 0.5  },
  { top: "45%", left: "88%", size: 12, op: 0.45 },
  { top: "63%", left: "12%", size: 14, op: 0.5  },
];

function GoldStar({ top, left, size, op }) {
  return (
    <svg style={{ position: "absolute", top, left, opacity: op, pointerEvents: "none" }}
      width={size} height={size} viewBox="0 0 20 20" fill="none">
      <path d="M10 0 L11.2 8.8 L20 10 L11.2 11.2 L10 20 L8.8 11.2 L0 10 L8.8 8.8 Z"
        fill="#C9A84C"/>
    </svg>
  );
}

// ── LOGIN ───────────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError("");
    setLoading(true);
    const upper = code.trim().toUpperCase();

    const { data: settings } = await supabase
      .from("settings")
      .select("value")
      .eq("key", "coach_password")
      .maybeSingle();
    const storedPw = settings?.value || COACH_PASSWORD;

    if (upper === storedPw.toUpperCase()) {
      onLogin({ role: "coach" });
      setLoading(false);
      return;
    }

    let { data: client } = await supabase
      .from("clients")
      .select("id, name")
      .eq("access_code", upper)
      .eq("status", "active")
      .maybeSingle();
    // Clients whose support period has been closed since lifetime access was introduced
    // keep their app login for good. (Separate lookup, so a hiccup here can never stop an
    // active client logging in.)
    if (!client) {
      const kept = await supabase
        .from("clients")
        .select("id, name")
        .eq("access_code", upper)
        .eq("lifetime_access", true)
        .maybeSingle();
      if (kept.data) client = kept.data;
    }

    if (client) {
      onLogin({ role: "client", clientId: client.id, clientName: client.name });
    } else {
      setError("Code not recognised. Please check with your consultant.");
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#F2EDE6",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24, position: "relative", overflow: "hidden",
      fontFamily: font.body,
    }}>
      {/* Scattered gold stars */}
      {STARS.map((s, i) => <GoldStar key={i} {...s} />)}

      <div style={{ width: "100%", maxWidth: 700, position: "relative", zIndex: 1, textAlign: "center" }}>

        {/* Logo — doubled in size, equidistant from divider */}
        <div style={{ marginBottom: 32 }}>
          <img
            src={LOGO_URL}
            alt="Signs for Sleep"
            style={{ maxWidth: 680, width: "100%", height: "auto" }}
            onError={(e) => { e.target.style.display = "none"; }}
          />
        </div>

        {/* Thin gold divider */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, maxWidth: 680, margin: "0 auto 32px" }}>
          <div style={{ flex: 1, height: "0.5px", background: C.gold, opacity: 0.6 }} />
          <svg width="10" height="10" viewBox="0 0 20 20" fill="none">
            <path d="M10 0 L11.2 8.8 L20 10 L11.2 11.2 L10 20 L8.8 11.2 L0 10 L8.8 8.8 Z" fill="#C9A84C" opacity="0.8"/>
          </svg>
          <div style={{ flex: 1, height: "0.5px", background: C.gold, opacity: 0.6 }} />
        </div>

        {/* Login area */}
        <div>
          <p style={{ fontSize: 13, color: C.mid, marginBottom: 32, lineHeight: 1.7, letterSpacing: "0.01em" }}>
            Enter the access code provided by your sleep consultant.
          </p>

          <label style={{ ...gStyle.label, textAlign: "center", display: "block", marginBottom: 8 }}>
            Access Code
          </label>

          <input
            style={{
              width: "52%",
              padding: "10px 16px",
              border: `1px solid ${C.border}`,
              borderRadius: 8,
              fontFamily: font.body,
              fontSize: 16,
              letterSpacing: "0.2em",
              textAlign: "center",
              background: "rgba(255,255,255,0.55)",
              color: C.dark,
              outline: "none",
              boxSizing: "border-box",
              display: "block",
              margin: "0 auto 14px",
            }}
            placeholder="LUNA42"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          />

          {error && <p style={{ color: C.danger, fontSize: 13, marginBottom: 12 }}>{error}</p>}

          <button
            style={{
              ...gStyle.btnPrimary,
              width: "52%",
              borderRadius: 8,
              padding: "11px 24px",
              fontSize: 13,
              letterSpacing: "0.05em",
              display: "block",
              margin: "0 auto",
            }}
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? "Checking…" : "Enter"}
          </button>
        </div>

        <p style={{ textAlign: "center", fontSize: 11, color: C.muted, marginTop: 28, letterSpacing: "0.03em" }}>
          Sleep consultants: use your admin password to access the coach dashboard.
        </p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// COACH APP
// ═══════════════════════════════════════════════════════════════════════════
function CoachApp({ session, onLogout }) {
  const [view, setView] = useState("dashboard"); // dashboard | client | sensecheck | resources | settings
  const [selectedClient, setSelectedClient] = useState(null);
  const [selectedSenseCheck, setSelectedSenseCheck] = useState(null);
  const [clients, setClients] = useState([]);
  const [senseChecks, setSenseChecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clientNotesFeed, setClientNotesFeed] = useState([]);

  const fetchClients = useCallback(async () => {
    const { data } = await supabase
      .from("clients")
      .select("*")
      .order("created_at", { ascending: false });
    setClients(data || []);
    setLoading(false);
  }, []);

  // Sleep Sense-Check Consults (one-off call + written summary, no app login)
  const fetchSenseChecks = useCallback(async () => {
    const { data } = await supabase
      .from("sense_check_clients")
      .select("*")
      .order("created_at", { ascending: false });
    setSenseChecks(data || []);
  }, []);

  // Notes clients have left for the coach (just ids + times), so each client
  // card can show a bell for notes the coach hasn't opened yet.
  const fetchNotesFeed = useCallback(async () => {
    const { data, error } = await supabase.from("client_notes").select("client_id, created_at").eq("author", "client");
    if (!error) setClientNotesFeed(data || []);
  }, []);

  useEffect(() => { fetchClients(); fetchSenseChecks(); fetchNotesFeed(); }, [fetchClients, fetchSenseChecks, fetchNotesFeed]);

  useEffect(() => {
    const tickRefresh = () => { if (!document.hidden) { fetchClients(); fetchNotesFeed(); } };
    const id = setInterval(tickRefresh, 30000);
    document.addEventListener("visibilitychange", tickRefresh);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", tickRefresh); };
  }, [fetchClients, fetchNotesFeed]);

  const unreadByClient = {};
  clientNotesFeed.forEach((n) => {
    const c = clients.find((x) => x.id === n.client_id);
    const seen = c && c.coach_notes_seen_at;
    if (seen && n.created_at > seen) unreadByClient[n.client_id] = (unreadByClient[n.client_id] || 0) + 1;
  });

  const openClient = (c) => { setSelectedClient(c); setView("client"); };
  const back = () => { setView("dashboard"); setSelectedClient(null); fetchClients(); fetchNotesFeed(); };
  const openSenseCheck = (c) => { setSelectedSenseCheck(c); setView("sensecheck"); };
  const backFromSenseCheck = () => { setView("dashboard"); setSelectedSenseCheck(null); fetchSenseChecks(); };

  return (
    <div style={gStyle.app}>
      <Header
        subtitle="Coach Dashboard"
        right={
          <div style={{ display: "flex", gap: 8 }}>
            <button style={{ ...gStyle.btnSecondary, padding: "8px 14px" }} onClick={() => setView("resources")}>📚 Resources</button>
            <button style={{ ...gStyle.btnSecondary, padding: "8px 14px" }} onClick={() => setView("settings")}>Settings</button>
            <button style={{ ...gStyle.btnSecondary, padding: "8px 14px" }} onClick={onLogout}>Log out</button>
          </div>
        }
      />
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "24px 16px" }}>
        {view === "dashboard" && (
          <Dashboard
            clients={clients}
            senseChecks={senseChecks}
            loading={loading}
            onSelectClient={openClient}
            onSelectSenseCheck={openSenseCheck}
            onRefresh={fetchClients}
            unreadByClient={unreadByClient}
            onRefreshSenseChecks={fetchSenseChecks}
            onOpenSettings={() => setView("settings")}
          />
        )}
        {view === "client" && selectedClient && (
          <ClientDetail client={selectedClient} onBack={back} onRefresh={fetchClients} />
        )}
        {view === "sensecheck" && selectedSenseCheck && (
          <SenseCheckDetail record={selectedSenseCheck} onBack={backFromSenseCheck} onRefresh={fetchSenseChecks} />
        )}
        {view === "resources" && (
          <ResourceLibraryManager onBack={() => setView("dashboard")} />
        )}
        {view === "settings" && (
          <CoachSettings onBack={() => setView("dashboard")} />
        )}
      </div>
    </div>
  );
}

function Header({ subtitle, right, dark = false }) {
  const T = dark ? DARK_C : C;
  return (
    <div style={{ ...gStyle.header, background: T.white, borderColor: T.border }} data-print-hide="true" className="no-print">
      <div>
        <div style={{ ...gStyle.logo, color: T.terracotta }}>Signs for Sleep</div>
        {subtitle && <span style={{ fontSize: 11, color: T.muted }}>{subtitle}</span>}
      </div>
      {right}
    </div>
  );
}

// ── DASHBOARD ───────────────────────────────────────────────────────────────
function Dashboard({ clients, senseChecks = [], loading, onSelectClient, onSelectSenseCheck, onRefresh, onRefreshSenseChecks, onOpenSettings, unreadByClient = {} }) {
  const [showAdd, setShowAdd] = useState(false);
  const [showAddSC, setShowAddSC] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newCode, setNewCode] = useState("");
  const [newSupportDays, setNewSupportDays] = useState(DEFAULT_SUPPORT_DAYS);
  const [newContactEvery, setNewContactEvery] = useState(DEFAULT_CONTACT_EVERY);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");

  const addClient = async () => {
    if (!newName.trim() || !newCode.trim()) return;
    setSaving(true);
    await supabase.from("clients").insert({
      name: newName.trim(),
      ...(newEmail.trim() ? { email: newEmail.trim() } : {}),
      access_code: newCode.trim().toUpperCase(),
      status: "active",
      support_start_date: today(),
      support_days: parseInt(newSupportDays),
      contact_every_days: parseInt(newContactEvery),
    });
    setSaving(false);
    setShowAdd(false);
    setNewName(""); setNewCode(""); setNewEmail("");
    setNewSupportDays(DEFAULT_SUPPORT_DAYS);
    setNewContactEvery(DEFAULT_CONTACT_EVERY);
    onRefresh();
  };

  const filtered = filter === "sensecheck"
    ? []
    : clients.filter((c) => (filter === "all" ? true : c.status === filter));
  const visibleSenseChecks = filter === "all" || filter === "sensecheck" ? senseChecks : [];
  // One list, newest first, so Sense-Check cards sit alongside everyone else
  const merged = [
    ...filtered.map((c) => ({ kind: "client", row: c })),
    ...visibleSenseChecks.map((r) => ({ kind: "sensecheck", row: r })),
  ].sort((x, y) => new Date(y.row.created_at || 0) - new Date(x.row.created_at || 0));
  const active = clients.filter((c) => c.status === "active").length;

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: font.display, fontSize: 28, color: C.terracotta, margin: 0 }}>My Clients</h1>
          <p style={{ color: C.muted, fontSize: 14, margin: "4px 0 0" }}>
            {active} active{senseChecks.length > 0 ? ` · ${senseChecks.length} Sense-Check${senseChecks.length === 1 ? "" : "s"}` : ""}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button style={gStyle.btnSecondary} onClick={() => setShowExport((v) => !v)}>
            📊 Export to Sheet
          </button>
          <button style={{ ...gStyle.btnSecondary, color: C.blueDark, borderColor: C.blue }} onClick={() => { setShowAddSC(true); setShowAdd(false); }}>
            + Sense-Check
          </button>
          <button onClick={() => { setShowAdd(true); setShowAddSC(false); }} style={{ ...gStyle.btnPrimary, width: "auto" }}>
            + Add Client
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {[["all", "All"], ["active", "Active"], ["closed", "Closed"], ["sensecheck", "Sense-Checks"]].map(([f, label]) => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "6px 16px", borderRadius: 20, border: "none", cursor: "pointer",
            fontFamily: font.body, fontSize: 13, fontWeight: 600,
            background: filter === f ? C.terracotta : C.terracottaLight,
            color: filter === f ? C.white : C.terracottaDark,
          }}>
            {label}
          </button>
        ))}
      </div>

      {/* Add client form */}
      {showAdd && (
        <div style={{ ...gStyle.card, borderColor: C.terracotta, marginBottom: 24 }}>
          <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 16px" }}>New Client</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div>
              <label style={gStyle.label}>Client name</label>
              <input style={gStyle.input} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Sarah Johnson" />
            </div>
            <div>
              <label style={gStyle.label}>Access code</label>
              <input style={gStyle.input} value={newCode} onChange={(e) => setNewCode(e.target.value.toUpperCase())} placeholder="LUNA42" />
            </div>
            <div>
              <label style={gStyle.label}>Support period (days)</label>
              <input style={gStyle.input} type="number" value={newSupportDays} onChange={(e) => setNewSupportDays(e.target.value)} />
            </div>
            <div>
              <label style={gStyle.label}>Contact reminder every (days)</label>
              <input style={gStyle.input} type="number" value={newContactEvery} onChange={(e) => setNewContactEvery(e.target.value)} />
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={gStyle.label}>Email (optional)</label>
              <input style={gStyle.input} type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="Used for the Google Sheet export" />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button style={gStyle.btnPrimary} onClick={addClient} disabled={saving} style={{ ...gStyle.btnPrimary, width: "auto" }}>
              {saving ? "Saving…" : "Add Client"}
            </button>
            <button style={gStyle.btnSecondary} onClick={() => setShowAdd(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Sense-Check form + export panel */}
      {showAddSC && (
        <AddSenseCheckForm
          onCancel={() => setShowAddSC(false)}
          onDone={() => { setShowAddSC(false); onRefreshSenseChecks(); }}
        />
      )}
      {showExport && (
        <ClientExportPanel
          clients={clients}
          senseChecks={senseChecks}
          onClose={() => setShowExport(false)}
          onOpenSettings={onOpenSettings}
        />
      )}

      {/* Client list */}
      {loading ? (
        <p style={{ color: C.muted, textAlign: "center", padding: 40 }}>Loading clients…</p>
      ) : merged.length === 0 ? (
        <div style={{ ...gStyle.card, textAlign: "center", padding: 48, color: C.muted }}>
          <p style={{ fontSize: 16 }}>
            {filter === "sensecheck"
              ? 'No Sense-Check Consults yet. Click "+ Sense-Check" to add one.'
              : 'No clients yet. Click "+ Add Client" to get started.'}
          </p>
        </div>
      ) : (
        merged.map((item) =>
          item.kind === "sensecheck"
            ? <SenseCheckCard key={`sc-${item.row.id}`} record={item.row} onClick={() => onSelectSenseCheck(item.row)} onRefresh={onRefreshSenseChecks} />
            : <ClientCard key={item.row.id} client={item.row} onClick={() => onSelectClient(item.row)} onRefresh={onRefresh} unreadNotes={unreadByClient[item.row.id] || 0} />
        )
      )}
    </>
  );
}

// Testimonial status config
const TESTIMONIAL_STATUSES = [
  { key: "requested",   label: "Requested",   color: C.blue,          bg: C.blueLight },
  { key: "followed_up", label: "Followed up",  color: C.gold,          bg: C.goldLight },
  { key: "received",    label: "Received ✓",   color: C.success,       bg: C.successLight },
];

function ClientCard({ client, onClick, onRefresh, unreadNotes = 0 }) {
  const { elapsed: daysElapsed, total, pct, left: daysLeft, pause, endDate } = supportProgress(client);
  const paused = pause.active && client.status === "active";
  const ending = daysLeft <= 5 && client.status === "active" && !paused;
  const contactEvery = client.contact_every_days || DEFAULT_CONTACT_EVERY;
  const daysSinceContact = client.last_contact_date
    ? daysBetween(client.last_contact_date, today())
    : daysElapsed;
  const contactDue = daysSinceContact >= contactEvery && client.status === "active" && !paused;

  const pkg = client.package && PACKAGES[client.package] ? PACKAGES[client.package] : null;
  const testimonialStatus = TESTIMONIAL_STATUSES.find(s => s.key === client.testimonial_status);

  const cycleTestimonial = async (e) => {
    e.stopPropagation(); // don't open client detail
    const keys = [null, "requested", "followed_up", "received"];
    const current = keys.indexOf(client.testimonial_status || null);
    const next = keys[(current + 1) % keys.length];
    await supabase.from("clients")
      .update({ testimonial_status: next })
      .eq("id", client.id);
    onRefresh();
  };

  return (
    <div onClick={onClick} style={{
      ...gStyle.card, cursor: "pointer",
      borderColor: ending ? C.danger : contactDue ? C.gold : C.border,
      transition: "box-shadow 0.15s",
    }}
      onMouseEnter={(e) => e.currentTarget.style.boxShadow = "0 4px 16px rgba(196,113,74,0.12)"}
      onMouseLeave={(e) => e.currentTarget.style.boxShadow = "none"}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontWeight: 700, fontSize: 16, color: C.dark }}>{client.name}</span>
            {/* Package badge */}
            {pkg && (
              <span style={gStyle.tag(C.terracottaDark, C.terracottaLight)}>
                {pkg.label}
              </span>
            )}
            {(client.extension_weeks || 0) > 0 && (
              <span style={gStyle.tag(C.gold, C.goldLight)}>
                +{client.extension_weeks}wk
              </span>
            )}
            {paused && (
              <span title="Support is paused: the progress bar is on hold and the end date moves out by the days paused" style={gStyle.tag(C.terracottaDark, C.goldLight)}>
                ⏸ Support paused · {pause.currentDays === 0 ? "today" : dayWord(pause.currentDays)}
              </span>
            )}
            {pause.scheduled && client.status === "active" && (
              <span title="A pause is scheduled for this client" style={gStyle.tag(C.terracottaDark, C.goldLight)}>
                ⏸ Pause from {fmtYmd(pause.from, false)}
              </span>
            )}
            {client.feedback_response && !client.feedback_response.declined && (
              <span style={gStyle.tag(C.white, C.gold)}>💬 Feedback in</span>
            )}
            {unreadNotes > 0 && (
              <span title="New notes from this client" style={gStyle.tag(C.white, C.terracotta)}>
                🔔 {unreadNotes} new note{unreadNotes === 1 ? "" : "s"}
              </span>
            )}
          </div>
          <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Code: {client.access_code}</div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end", alignItems: "flex-start" }}>
          <span style={gStyle.tag(client.status === "active" ? C.success : C.muted, client.status === "active" ? C.successLight : "#f0f0f0")}>
            {client.status}
          </span>
          {client.status === "closed" && client.lifetime_access && (
            <span title="Support is closed on your side, but this client keeps their app login for life" style={gStyle.tag(C.gold, C.goldLight)}>🔓 Lifetime app access</span>
          )}
          {contactDue && <span style={gStyle.tag(C.warning, C.warningLight)}>Contact due</span>}
          {ending && <span style={gStyle.tag(C.danger, C.dangerLight)}>Ending soon</span>}
        </div>
      </div>

      {client.status === "active" && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: C.muted, marginBottom: 4 }}>
            <span>Day {daysElapsed} of {total}</span>
            <span>{paused ? "Progress on hold · " : ""}{daysLeft} days remaining</span>
          </div>
          <div style={{ height: 6, background: C.terracottaLight, borderRadius: 3, overflow: "hidden", marginBottom: 10 }}>
            <div style={{ height: "100%", width: `${pct}%`, background: paused ? C.gold : ending ? C.danger : C.terracotta, borderRadius: 3, transition: "width 0.3s" }} />
          </div>
          {endDate && pause.totalPaused > 0 && (
            <div style={{ fontSize: 11, color: C.muted, marginBottom: 10 }}>
              Ends {fmtYmd(endDate)} (+{dayWord(pause.totalPaused)} paused)
            </div>
          )}
        </>
      )}

      {/* Testimonial button */}
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button
          onClick={cycleTestimonial}
          style={{
            padding: "5px 12px", borderRadius: 20, border: "none",
            cursor: "pointer", fontFamily: font.body, fontSize: 11, fontWeight: 600,
            background: testimonialStatus ? testimonialStatus.bg : "#f0f0f0",
            color: testimonialStatus ? testimonialStatus.color : C.muted,
          }}
          title="Click to cycle through testimonial status"
        >
          ⭐ {testimonialStatus ? testimonialStatus.label : "Testimonial"}
        </button>
      </div>
    </div>
  );
}

// ── CLIENT DETAIL (coach view) ──────────────────────────────────────────────
function ClientDetail({ client, onBack, onRefresh }) {
  const [tab, setTab] = useState("overview");
  const [clientData, setClientData] = useState(client);
  const [unreadNotes, refreshUnreadNotes] = useUnreadNotes(client.id, true);
  // Night mode state lives here now (SleepDiaryViewer takes it as props) so
  // it can be shared with a screen's header/chrome if that's ever wanted for
  // the coach view too — for now this just keeps the diary's own toggle
  // working the same as before.
  const [isDark, themeMode, setThemeMode] = useDiaryNightMode();

  const refresh = async () => {
    const { data } = await supabase.from("clients").select("*").eq("id", client.id).maybeSingle();
    if (data) setClientData(data);
    onRefresh();
  };

  const tabs = [
    { key: "overview", label: "Overview" },
    { key: "intake", label: "Intake" },
    { key: "diary", label: "Sleep Diary", badge: unreadNotes },
    { key: "analysis", label: "📊 Analysis" },
    { key: "plan", label: "📋 Sleep Plan" },
    { key: "progress", label: "🎉 Progress" },
    { key: "toolbox", label: "🧰 Toolbox" },
    { key: "resources", label: "🎬 Resources" },
    { key: "notes", label: "Notes" },
    { key: "settings", label: "Settings" },
  ];

  return (
    <>
      <button onClick={onBack} className="no-print" style={{ ...gStyle.btnSecondary, marginBottom: 20 }}>← All Clients</button>

      <div className="no-print" style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: font.display, fontSize: 26, color: C.terracotta, margin: "0 0 4px" }}>{clientData.name}</h1>
        <span style={{ fontSize: 13, color: C.muted }}>Code: <strong>{clientData.access_code}</strong></span>
      </div>

      {/* Tabs */}
      <div className="no-print" style={{ display: "flex", gap: 4, marginBottom: 24, overflowX: "auto", paddingBottom: 4 }}>
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            padding: "8px 16px", borderRadius: 8, border: "none", cursor: "pointer",
            fontFamily: font.body, fontSize: 13, fontWeight: 600, whiteSpace: "nowrap",
            background: tab === t.key ? C.terracotta : C.terracottaLight,
            color: tab === t.key ? C.white : C.terracottaDark,
          }}>
            {t.label}
            {t.badge > 0 && (
              <span style={{
                display: "inline-flex", alignItems: "center", marginLeft: 6, padding: "1px 7px", borderRadius: 10,
                background: tab === t.key ? C.white : C.terracotta, color: tab === t.key ? C.terracotta : C.white,
                fontSize: 11, fontWeight: 700, lineHeight: 1.5,
              }}>🔔 {t.badge}</span>
            )}
          </button>
        ))}
      </div>

      {tab === "overview" && <ClientOverview client={clientData} onRefresh={refresh} />}
      {tab === "intake" && <IntakeViewer clientId={client.id} />}
      {tab === "diary" && (
        <>
          <SleepDiaryViewer clientId={client.id} isCoach isDark={isDark} themeMode={themeMode} setThemeMode={setThemeMode} />
          <NotesToRemember clientId={client.id} isCoach onSeen={() => { refreshUnreadNotes(); onRefresh(); }} />
        </>
      )}
      {tab === "analysis" && <SleepAnalysis client={clientData} isCoach />}
      {tab === "plan" && <SleepPlanEditor clientId={client.id} clientData={clientData} isCoach={true} />}
      {tab === "progress" && <ProgressTab clientId={client.id} clientData={clientData} isCoach={true} />}
      {tab === "toolbox" && <KnowledgeToolbox clientId={client.id} clientData={clientData} isCoach={true} />}
      {tab === "resources" && <ClientResourceGrants clientId={client.id} clientData={clientData} />}
      {tab === "notes" && <CoachNotes clientId={client.id} />}
      {tab === "settings" && <ClientSettings client={clientData} onRefresh={refresh} onDelete={onBack} />}
    </>
  );
}

function ClientOverview({ client, onRefresh }) {
  const { elapsed: daysElapsed, total, pct, left: daysLeft, pause, endDate } = supportProgress(client);
  const paused = pause.active && client.status === "active";
  const canPause = client.package === "foundations" || client.package === "gentle_start" || !!pause.from;
  const contactEvery = client.contact_every_days || DEFAULT_CONTACT_EVERY;
  const daysSinceContact = client.last_contact_date
    ? daysBetween(client.last_contact_date, today()) : daysElapsed;

  const markContacted = async () => {
    await supabase.from("clients").update({ last_contact_date: today() }).eq("id", client.id);
    onRefresh();
  };

  // Closing ends YOUR side of things (support period, reminders, "Active" list), but the
  // client keeps their app login for life.
  const closeClient = async () => {
    const { error } = await supabase.from("clients").update({ status: "closed", lifetime_access: true }).eq("id", client.id);
    if (error) {
      // The lifetime_access column isn't in the database yet: still close them, but tell Chloé plainly
      await supabase.from("clients").update({ status: "closed" }).eq("id", client.id);
      alert("This client has been closed, BUT their lifetime app access couldn't be saved yet, so they'll be locked out. Please run the lifetime-access SQL in Supabase, then close them again (reopen, then close).");
    }
    onRefresh();
  };

  const reopenClient = async () => {
    await supabase.from("clients").update({ status: "active", support_start_date: today() }).eq("id", client.id);
    // a fresh support period starts with a clean slate (the pause history log is kept). Separate
    // update so reopening still works before the pause columns exist.
    if (client.support_paused_from || client.support_paused_total_days) {
      await supabase.from("clients").update({ support_paused_from: null, support_paused_reason: null, support_paused_total_days: 0 }).eq("id", client.id);
    }
    onRefresh();
  };

  return (
    <div style={gStyle.card}>
      <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 20px" }}>Support Period</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px,1fr))", gap: 12, marginBottom: 20 }}>
        {[
          { label: "Day", value: `${daysElapsed} of ${total}` },
          { label: "Days left", value: daysLeft },
          ...(pause.totalPaused > 0 || pause.active ? [{ label: "Days paused", value: pause.totalPaused }] : []),
          { label: "Progress", value: `${pct}%` },
          { label: "Contact every", value: `${contactEvery}d` },
          { label: "Since last contact", value: `${daysSinceContact}d` },
        ].map((s) => (
          <div key={s.label} style={{ background: C.cream, borderRadius: 10, padding: "12px 16px" }}>
            <div style={{ fontSize: 11, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: C.terracotta, marginTop: 4 }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: C.muted, marginBottom: 4 }}>
          <span>Support period progress</span>
          <span>{pct}%</span>
        </div>
        <div style={{ height: 8, background: C.terracottaLight, borderRadius: 4 }}>
          <div style={{ height: "100%", width: `${pct}%`, background: paused ? C.gold : daysLeft <= 5 ? C.danger : C.terracotta, borderRadius: 4 }} />
        </div>
        {endDate && client.status === "active" && (
          <div style={{ fontSize: 12, color: C.muted, marginTop: 6 }}>
            Support ends {fmtYmd(endDate)}{pause.totalPaused > 0 ? ` (+${dayWord(pause.totalPaused)} paused)` : ""}
          </div>
        )}
      </div>

      {client.status === "active" && canPause && <SupportPausePanel client={client} onRefresh={onRefresh} />}

      {!paused && daysSinceContact >= contactEvery && (
        <div style={{ background: C.warningLight, borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: C.terracottaDark }}>
          ⏰ Contact is due — last contact was {daysSinceContact} days ago.
        </div>
      )}
      {!paused && daysLeft <= 5 && client.status === "active" && (
        <div style={{ background: C.dangerLight, borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: C.danger }}>
          ⚠️ Support period ending in {daysLeft} day{daysLeft !== 1 ? "s" : ""}.
        </div>
      )}

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {client.status === "active" && (
          <button style={{ ...gStyle.btnGold, flex: 1 }} onClick={markContacted}>✓ Mark as contacted today</button>
        )}
        {client.status === "active" ? (
          <button style={{ ...gStyle.btnDanger, flex: 1 }} onClick={closeClient}>Close support period</button>
        ) : (
          <button style={{ ...gStyle.btnGold, flex: 1 }} onClick={reopenClient}>↩ Reopen as active client</button>
        )}
      </div>
      <p style={{ fontSize: 12, color: C.muted, margin: "10px 0 0", lineHeight: 1.5 }}>
        {client.status === "active"
          ? "Closing ends the support period on your side. The client keeps access to the app for life."
          : client.lifetime_access
            ? "🔓 Support is closed on your side. This client keeps their app login for life."
            : "Closed before lifetime access was introduced, so this client can no longer log in. Reopening makes them active again."}
      </p>
    </div>
  );
}

// ── SUPPORT PAUSE PANEL (coach side, Support Period card) ────────────────────
function SupportPausePanel({ client, onRefresh }) {
  const pause = supportPauseState(client);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("now"); // "now" | "date"
  const [fromDate, setFromDate] = useState(today());
  const [reason, setReason] = useState(pause.reason);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => { setReason(pause.reason); }, [client.id, client.support_paused_from]); // eslint-disable-line react-hooks/exhaustive-deps

  const flash = (t, ms = 2500) => { setMsg(t); setTimeout(() => setMsg(""), ms); };
  const needSql = "Couldn't save. Run the support-pause SQL in Supabase first.";
  const paused = pause.active || pause.scheduled;
  const reasonChanged = reason !== pause.reason;
  const minDate = client.support_start_date ? String(client.support_start_date).slice(0, 10) : undefined;

  const startPause = async () => {
    const from = mode === "now" ? today() : fromDate;
    if (!from) return;
    setBusy(true);
    const { error } = await supabase.from("clients").update({
      support_paused_from: from,
      support_paused_reason: reason.trim() || null,
    }).eq("id", client.id);
    setBusy(false);
    if (error) { flash(needSql, 7000); return; }
    setOpen(false);
    onRefresh();
  };

  const saveReason = async () => {
    setBusy(true);
    const { error } = await supabase.from("clients").update({ support_paused_reason: reason.trim() || null }).eq("id", client.id);
    setBusy(false);
    if (error) { flash(needSql, 7000); return; }
    flash("Note saved");
    onRefresh();
  };

  const resume = async () => {
    setBusy(true);
    let patch;
    if (pause.active) {
      // bank the finished pause so the days paused keep counting after support resumes
      const entry = { from: pause.from, to: today(), days: pause.currentDays, reason: reason.trim() || null };
      patch = {
        support_paused_from: null,
        support_paused_reason: null,
        support_paused_total_days: pause.banked + pause.currentDays,
        support_pause_log: [...pause.log, entry],
      };
    } else {
      patch = { support_paused_from: null, support_paused_reason: null }; // scheduled pause cancelled before it started
    }
    const { error } = await supabase.from("clients").update(patch).eq("id", client.id);
    setBusy(false);
    if (error) { flash(needSql, 7000); return; }
    setOpen(false);
    onRefresh();
  };

  const noteBox = (
    <div style={{ marginTop: 10 }}>
      <label style={gStyle.label}>Reason for pausing (only you can see this)</label>
      <textarea
        style={{ ...gStyle.input, minHeight: 64, resize: "vertical" }}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="e.g. family away for two weeks, unwell, travelling…"
      />
    </div>
  );

  return (
    <div style={{ background: C.cream, border: `1px solid ${C.border}`, borderRadius: 12, padding: 14, marginBottom: 16 }}>
      {!paused && !open && (
        <>
          <button type="button" style={{ ...gStyle.btnSecondary, width: "100%" }} onClick={() => setOpen(true)}>⏸ Support paused</button>
          <p style={{ fontSize: 12, color: C.muted, margin: "8px 0 0", lineHeight: 1.5 }}>
            Pauses the progress bar and counts the days paused. Their end date moves out by the same number of days.
          </p>
        </>
      )}

      {!paused && open && (
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, color: C.terracottaDark, marginBottom: 10 }}>Pause support</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            {[{ key: "now", label: "From now" }, { key: "date", label: "From a date" }].map((o) => (
              <button key={o.key} type="button" onClick={() => setMode(o.key)} style={{
                padding: "8px 14px", borderRadius: 8, border: "none", cursor: "pointer",
                fontFamily: font.body, fontSize: 13, fontWeight: 600,
                background: mode === o.key ? C.terracotta : C.terracottaLight,
                color: mode === o.key ? C.white : C.terracottaDark,
              }}>{o.label}</button>
            ))}
          </div>
          {mode === "date" && (
            <div>
              <input type="date" style={{ ...gStyle.input, maxWidth: 220 }} value={fromDate} min={minDate} onChange={(e) => setFromDate(e.target.value)} />
              <p style={{ fontSize: 12, color: C.muted, margin: "6px 0 0", lineHeight: 1.5 }}>
                A future date schedules the pause (no days are counted until it starts). A past date backdates it.
              </p>
            </div>
          )}
          {noteBox}
          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
            <button type="button" style={{ ...gStyle.btnPrimary, flex: 1, opacity: busy ? 0.6 : 1 }} disabled={busy || (mode === "date" && !fromDate)} onClick={startPause}>
              {busy ? "Saving…" : "Pause support"}
            </button>
            <button type="button" style={gStyle.btnSecondary} onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </div>
      )}

      {paused && (
        <div>
          <div style={{ background: C.goldLight, borderRadius: 8, padding: "10px 14px", fontSize: 13, color: C.dark, lineHeight: 1.6 }}>
            {pause.active ? (
              <>
                <strong style={{ color: C.terracottaDark }}>⏸ Support paused since {fmtYmd(pause.from)}</strong>
                <div>{pause.currentDays === 0 ? "Paused today" : `Paused for ${dayWord(pause.currentDays)}`}{pause.banked > 0 ? ` (${dayWord(pause.totalPaused)} paused in total)` : ""}. Their progress bar is on hold and their end date is moving out.</div>
              </>
            ) : (
              <>
                <strong style={{ color: C.terracottaDark }}>⏸ Pause scheduled from {fmtYmd(pause.from)}</strong>
                <div>Nothing changes for them until then.</div>
              </>
            )}
          </div>
          {noteBox}
          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap", alignItems: "center" }}>
            <button type="button" style={{ ...gStyle.btnGold, flex: 1, opacity: busy ? 0.6 : 1 }} disabled={busy} onClick={resume}>
              {pause.active ? "▶ Resume support" : "Cancel scheduled pause"}
            </button>
            {reasonChanged && (
              <button type="button" style={gStyle.btnSecondary} disabled={busy} onClick={saveReason}>Save note</button>
            )}
          </div>
        </div>
      )}

      {msg && <p style={{ fontSize: 12, color: msg.startsWith("Couldn't") ? C.danger : C.success, margin: "10px 0 0", lineHeight: 1.5 }}>{msg}</p>}

      {pause.log.length > 0 && (
        <div style={{ marginTop: 12, paddingTop: 10, borderTop: `1px solid ${C.border}` }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: C.muted, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>Past pauses</div>
          {pause.log.slice().reverse().map((e, i) => (
            <div key={i} style={{ fontSize: 12, color: C.mid, lineHeight: 1.6 }}>
              {fmtYmd(e.from, false)} – {fmtYmd(e.to, false)} · {dayWord(e.days || 0)}{e.reason ? ` · ${e.reason}` : ""}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Reads a client's intake answers. Normally there's one row per client, but if a
// slow connection ever created two, a plain single-row read errors and the form
// would look blank / "not submitted". This picks the most complete row and fills
// any gaps from the others, so nothing is hidden.
const INTAKE_SYS_KEYS = ["id", "client_id", "created_at", "updated_at", "completed"];
const intakeAnswerEmpty = (v) => v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
async function fetchIntakeRow(clientId) {
  const { data, error } = await supabase.from("intake_responses").select("*").eq("client_id", clientId);
  if (error) return { row: null, id: null, completed: false, count: 0, error };
  const rows = data || [];
  if (rows.length === 0) return { row: null, id: null, completed: false, count: 0, error: null };
  const filled = (r) => Object.keys(r).filter((k) => !INTAKE_SYS_KEYS.includes(k) && !intakeAnswerEmpty(r[k])).length;
  const ranked = [...rows].sort((a, b) => ((b.completed ? 1e6 : 0) + filled(b)) - ((a.completed ? 1e6 : 0) + filled(a)));
  const row = { ...ranked[0] };
  ranked.slice(1).forEach((r) => Object.keys(r).forEach((k) => {
    if (!INTAKE_SYS_KEYS.includes(k) && intakeAnswerEmpty(row[k]) && !intakeAnswerEmpty(r[k])) row[k] = r[k];
  }));
  if (rows.some((r) => r.completed === true)) row.completed = true;
  return { row, id: ranked[0].id, completed: rows.some((r) => r.completed === true), count: rows.length, error: null };
}

function IntakeViewer({ clientId }) {
  const [intake, setIntake] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIntakeRow(clientId).then(({ row }) => { setIntake(row); setLoading(false); });
  }, [clientId]);

  if (loading) return <p style={{ color: C.muted, padding: 40 }}>Loading…</p>;

  if (!intake || !intake.completed) return (
    <div style={{ ...gStyle.card, color: C.muted, textAlign: "center", padding: 40 }}>
      {intake ? "Client has started but not yet submitted their intake questionnaire." : "Client hasn't completed their intake questionnaire yet."}
    </div>
  );

  return (
    <div>
      {INTAKE_SECTIONS.map((section) => (
        <div key={section.title} style={gStyle.card}>
          <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 16px" }}>{section.title}</h3>
          {section.fields.map((f) => (
            <div key={f.key} style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 12, color: C.muted, fontWeight: 600, marginBottom: 2 }}>{f.label}</div>
              <div style={{ fontSize: 14, color: C.dark, whiteSpace: "pre-wrap" }}>{intake[f.key] || <em style={{ color: C.muted }}>Not answered</em>}</div>
            </div>
          ))}
        </div>
      ))}
      {intake.what_tried && (
        <div style={gStyle.card}>
          <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 16px" }}>From an earlier version of the form</h3>
          <div style={{ fontSize: 12, color: C.muted, fontWeight: 600, marginBottom: 2 }}>What approaches have you already tried, if any?</div>
          <div style={{ fontSize: 14, color: C.dark, whiteSpace: "pre-wrap" }}>{intake.what_tried}</div>
        </div>
      )}
    </div>
  );
}

function CoachNotes({ clientId }) {
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState(true);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    supabase.from("coach_notes").select("notes").eq("client_id", clientId).maybeSingle()
      .then(({ data }) => {
        setNotes(data?.notes || "");
        setLoaded(true);
      });
  }, [clientId]);

  useEffect(() => {
    if (!loaded) return;
    setSaved(false);
    const t = setTimeout(async () => {
      await supabase.from("coach_notes").upsert({ client_id: clientId, notes }, { onConflict: "client_id" });
      setSaved(true);
    }, 800);
    return () => clearTimeout(t);
  }, [notes]);

  return (
    <div style={gStyle.card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: 0 }}>Private Notes</h3>
        <span style={{ fontSize: 12, color: saved ? C.success : C.muted }}>{saved ? "✓ Saved" : "Saving…"}</span>
      </div>
      <textarea
        style={{ ...gStyle.input, minHeight: 300, resize: "vertical", lineHeight: 1.6 }}
        placeholder="Add private coaching notes here. These are not visible to the client."
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />
    </div>
  );
}

function ClientSettings({ client, onRefresh, onDelete }) {
  const [supportDays, setSupportDays] = useState(client.support_days || DEFAULT_SUPPORT_DAYS);
  const [contactEvery, setContactEvery] = useState(client.contact_every_days || DEFAULT_CONTACT_EVERY);
  const [code, setCode] = useState(client.access_code);
  const [startDate, setStartDate] = useState(client.support_start_date || today());
  const [packageStartDate, setPackageStartDate] = useState(client.package_start_date || "");
  const [pkg, setPkg] = useState(client.package || "");
  const [email, setEmail] = useState(client.email || "");
  const [extensionWeeks, setExtensionWeeks] = useState(client.extension_weeks || 0);
  const [callsUsed, setCallsUsed] = useState(client.calls_used || 0);
  const [consultBooked, setConsultBooked] = useState(client.consult_booked || false);
  const [isAppTester, setIsAppTester] = useState(client.is_app_tester || false);
  const [testimonialText, setTestimonialText] = useState(client.testimonial_text || "");
  const [feedbackText, setFeedbackText] = useState(client.feedback_text || "");
  // Gentle Start "text support" window (WhatsApp message button), see useCoachContact
  const [textUntil, setTextUntil] = useState(client.text_support_until ? String(client.text_support_until).slice(0, 10) : "");
  const [textInfo, setTextInfo] = useState(null);
  useEffect(() => { loadTextSupportInfo(client.id).then(setTextInfo); }, [client.id]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  // When package changes, auto-set support days and calls total
  const handlePackageChange = (newPkg) => {
    setPkg(newPkg);
    if (newPkg && PACKAGES[newPkg]) {
      const baseDays = PACKAGES[newPkg].days + (extensionWeeks * EXTENSION.days);
      const baseCalls = PACKAGES[newPkg].calls + (extensionWeeks * EXTENSION.calls);
      setSupportDays(baseDays);
    }
  };

  const handleExtensionChange = (weeks) => {
    const w = parseInt(weeks) || 0;
    setExtensionWeeks(w);
    if (pkg && PACKAGES[pkg]) {
      setSupportDays(PACKAGES[pkg].days + (w * EXTENSION.days));
    }
  };

  const callsTotal = pkg && PACKAGES[pkg]
    ? PACKAGES[pkg].calls + (extensionWeeks * EXTENSION.calls)
    : extensionWeeks * EXTENSION.calls;

  const save = async () => {
    setSaving(true);
    await supabase.from("clients").update({
      support_days: parseInt(supportDays),
      contact_every_days: parseInt(contactEvery),
      access_code: code.toUpperCase(),
      support_start_date: startDate,
      package: pkg || null,
      package_start_date: packageStartDate || null,
      // only sent when changed, so saving still works before the email column exists
      ...(email.trim() !== (client.email || "") ? { email: email.trim() || null } : {}),
      testimonial_text: testimonialText || null,
      feedback_text: feedbackText || null,
      extension_weeks: extensionWeeks,
      calls_total: callsTotal,
      calls_used: callsUsed,
      consult_booked: consultBooked,
      is_app_tester: isAppTester,
    }).eq("id", client.id);
    // Saved on its own so the rest of the settings still save if this column isn't in the database yet
    let textErr = false;
    if (textUntil !== (client.text_support_until ? String(client.text_support_until).slice(0, 10) : "")) {
      const r = await supabase.from("clients").update({ text_support_until: textUntil || null }).eq("id", client.id);
      textErr = !!r.error;
      if (!r.error) loadTextSupportInfo(client.id).then(setTextInfo);
    }
    setSaving(false);
    setMsg(textErr ? "Saved, but the text support date couldn't be saved (run the text-support SQL in Supabase)" : "Saved!");
    setTimeout(() => setMsg(""), textErr ? 6000 : 2000);
    onRefresh();
  };

  const deleteClient = async () => {
    await supabase.from("clients").delete().eq("id", client.id);
    onDelete();
  };

  return (
    <div>
      {/* Contact email (used by the Google Sheet export) */}
      <div style={gStyle.card}>
        <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 4px" }}>Contact email</h3>
        <p style={{ fontSize: 12, color: C.muted, margin: "0 0 12px" }}>
          Optional. If this is blank, the export uses the email from their intake form.
        </p>
        <input style={gStyle.input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
      </div>

      {/* Text support window — Gentle Start only */}
      {pkg === "gentle_start" && (() => {
        const fmt = (d) => d.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
        const effective = textInfo ? textSupportEnd({ ...textInfo, override: textUntil || null }) : null;
        const defaultEnd = textInfo && textInfo.firstShareAt ? textSupportEnd({ ...textInfo, override: null }) : null;
        const open = textInfo ? textSupportOpen({ ...textInfo, override: textUntil || null }) : true;
        return (
          <div style={gStyle.card}>
            <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 4px" }}>Text support until</h3>
            <p style={{ fontSize: 12, color: C.muted, margin: "0 0 12px", lineHeight: 1.5 }}>
              Gentle Start clients get a 💬 Message button for the first week of their plan, then only ✉️ Email.
              By default the week is {TEXT_SUPPORT_DAYS} days from when you first shared their sleep plan. Pick a date to extend or end it
              for this client, or clear it to go back to the default.
            </p>
            <input type="date" style={{ ...gStyle.input, maxWidth: 220 }} value={textUntil} onChange={(e) => setTextUntil(e.target.value)} />
            {textUntil && (
              <button type="button" onClick={() => setTextUntil("")} style={{ ...gStyle.btnSecondary, marginLeft: 8, padding: "8px 12px", fontSize: 12 }}>Use default</button>
            )}
            <p style={{ fontSize: 12, color: C.dark, margin: "12px 0 0", lineHeight: 1.6 }}>
              {!textInfo ? "Checking…" : !textInfo.firstShareAt && !textUntil
                ? "The sleep plan hasn't been shared yet, so the 💬 Message button shows. The week starts when you first share it."
                : <>
                    {textInfo.firstShareAt && <>Sleep plan first shared {fmt(new Date(textInfo.firstShareAt))}. {defaultEnd && <>Default end: {fmt(defaultEnd)}. </>}</>}
                    {textUntil && effective && <>Set to end {fmt(effective)}. </>}
                    {textSupportPausedDays({ ...textInfo, override: textUntil || null }) > 0 && <>Includes {dayWord(textSupportPausedDays({ ...textInfo, override: textUntil || null }))} added for support pauses. </>}
                    <strong>{open ? "💬 Message button is showing" : "💬 Message button is hidden (email only)"}</strong>
                    {effective && open ? ` until the end of ${fmt(effective)}.` : "."}
                  </>}
            </p>
          </div>
        );
      })()}

      {/* Package Selection */}
      <div style={gStyle.card}>
        <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 16px" }}>Package</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          {/* Package selector */}
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={gStyle.label}>Package</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {[
                { key: "", label: "None" },
                { key: "gentle_start", label: `Gentle Start — ${PACKAGES.gentle_start.weeks}wk ${PACKAGES.gentle_start.price}` },
                { key: "foundations", label: `Foundations — ${PACKAGES.foundations.weeks}wk ${PACKAGES.foundations.price}` },
              ].map(opt => (
                <button key={opt.key} onClick={() => handlePackageChange(opt.key)} style={{
                  padding: "8px 14px", borderRadius: 8, border: "none", cursor: "pointer",
                  fontFamily: font.body, fontSize: 13, fontWeight: 600,
                  background: pkg === opt.key ? C.terracotta : C.terracottaLight,
                  color: pkg === opt.key ? C.white : C.terracottaDark,
                }}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Extension weeks */}
          <div>
            <label style={gStyle.label}>Extension Weeks (+{EXTENSION.price}/wk)</label>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button onClick={() => handleExtensionChange(Math.max(0, extensionWeeks - 1))}
                style={{ ...gStyle.btnSecondary, padding: "6px 12px", fontSize: 16 }}>−</button>
              <span style={{ fontSize: 18, fontWeight: 700, color: C.terracotta, minWidth: 24, textAlign: "center" }}>
                {extensionWeeks}
              </span>
              <button onClick={() => handleExtensionChange(extensionWeeks + 1)}
                style={{ ...gStyle.btnSecondary, padding: "6px 12px", fontSize: 16 }}>+</button>
              {extensionWeeks > 0 && (
                <span style={{ fontSize: 12, color: C.muted }}>
                  +{extensionWeeks * EXTENSION.days}d, +{extensionWeeks * EXTENSION.calls} call{extensionWeeks > 1 ? "s" : ""}
                </span>
              )}
            </div>
          </div>

          {/* Consult booked toggle */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input type="checkbox" id="consultBooked" checked={consultBooked}
              onChange={(e) => setConsultBooked(e.target.checked)}
              style={{ accentColor: C.terracotta, width: 16, height: 16 }} />
            <label htmlFor="consultBooked" style={{ fontSize: 13, color: C.dark, cursor: "pointer" }}>
              Initial consult booked
            </label>
          </div>

          {/* Founding Family / app tester toggle — shows the "Give Feedback" button in this client's app */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input type="checkbox" id="isAppTester" checked={isAppTester}
              onChange={(e) => setIsAppTester(e.target.checked)}
              style={{ accentColor: C.gold, width: 16, height: 16 }} />
            <label htmlFor="isAppTester" style={{ fontSize: 13, color: C.dark, cursor: "pointer" }}>
              🧪 Founding Family (app tester)
            </label>
          </div>
        </div>

        {/* Call tracking — Foundations or Extension only */}
        {callsTotal > 0 && (
          <div style={{ background: C.blueLight, borderRadius: 10, padding: "14px 16px", marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: C.blueDark }}>
                Check-in calls: {callsUsed} of {callsTotal} used · {Math.max(0, callsTotal - callsUsed)} remaining
              </span>
            </div>
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
              {Array.from({ length: callsTotal }).map((_, i) => (
                <div key={i} style={{
                  width: 32, height: 32, borderRadius: "50%", display: "flex",
                  alignItems: "center", justifyContent: "center", fontSize: 14,
                  background: i < callsUsed ? C.blue : C.white,
                  border: `2px solid ${i < callsUsed ? C.blue : C.border}`,
                  color: i < callsUsed ? C.white : C.muted,
                  cursor: "pointer",
                }} onClick={() => setCallsUsed(i < callsUsed ? i : i + 1)}
                  title={i < callsUsed ? "Click to unmark" : "Click to mark as used"}>
                  {i < callsUsed ? "✓" : i + 1}
                </div>
              ))}
              <span style={{ fontSize: 11, color: C.muted, marginLeft: 4 }}>Click to mark used</span>
            </div>
          </div>
        )}

        {/* Package summary */}
        {pkg && (
          <div style={{ background: C.goldLight, borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: C.dark }}>
            {PACKAGES[pkg].label} · {parseInt(supportDays)} days total
            {extensionWeeks > 0 ? ` (incl. ${extensionWeeks} extension wk${extensionWeeks > 1 ? "s" : ""})` : ""}
            {callsTotal > 0 ? ` · ${callsTotal} check-in calls` : ""}
          </div>
        )}
      </div>

      {/* General settings */}
      <div style={gStyle.card}>
        <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 20px" }}>Client Settings</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          <div>
            <label style={gStyle.label}>Access code</label>
            <input style={gStyle.input} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
          </div>
          <div>
            <label style={gStyle.label}>Support start date</label>
            <input style={gStyle.input} type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div>
            <label style={gStyle.label}>Package start date (auto-set)</label>
            <input style={gStyle.input} type="date" value={packageStartDate} onChange={(e) => setPackageStartDate(e.target.value)} />
          </div>
          <div>
            <label style={gStyle.label}>Support period (days)</label>
            <input style={gStyle.input} type="number" value={supportDays} onChange={(e) => setSupportDays(e.target.value)} />
          </div>
          <div>
            <label style={gStyle.label}>Contact reminder every (days)</label>
            <input style={gStyle.input} type="number" value={contactEvery} onChange={(e) => setContactEvery(e.target.value)} />
          </div>
        </div>
        {msg && <p style={{ color: C.success, fontSize: 13, marginBottom: 8 }}>{msg}</p>}
        <button style={{ ...gStyle.btnPrimary, width: "auto" }} onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </div>

      <CoachFeedbackPanel client={client} />

      {/* Testimonial & Feedback */}
      <div style={gStyle.card}>
        <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 16px" }}>Testimonial & Feedback</h3>
        <div style={{ marginBottom: 16 }}>
          <label style={gStyle.label}>Testimonial</label>
          <textarea
            style={{ ...gStyle.input, minHeight: 100, resize: "vertical", lineHeight: 1.6 }}
            placeholder="Paste client testimonial here once received…"
            value={testimonialText}
            onChange={(e) => setTestimonialText(e.target.value)}
          />
        </div>
        <div>
          <label style={gStyle.label}>Feedback / Notes</label>
          <textarea
            style={{ ...gStyle.input, minHeight: 100, resize: "vertical", lineHeight: 1.6 }}
            placeholder="Private feedback or notes about this client's program…"
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
          />
        </div>
        <p style={{ fontSize: 11, color: C.muted, marginTop: 8 }}>
          Saved when you click Save Changes above. Not visible to the client.
        </p>
      </div>

      <div style={{ ...gStyle.card, borderColor: C.danger }}>
        <h3 style={{ fontFamily: font.display, color: C.danger, margin: "0 0 8px" }}>Danger Zone</h3>
        <p style={{ fontSize: 13, color: C.mid, marginBottom: 16 }}>
          Permanently deletes this client and all their data including intake responses, sleep diary entries and coaching notes. This cannot be undone.
        </p>
        {!confirmDelete ? (
          <button style={gStyle.btnDanger} onClick={() => setConfirmDelete(true)}>
            Delete client permanently
          </button>
        ) : (
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: C.danger, marginBottom: 12 }}>
              Are you sure? This will delete everything for {client.name}.
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ ...gStyle.btnDanger, flex: 1 }} onClick={deleteClient}>
                Yes, delete permanently
              </button>
              <button style={{ ...gStyle.btnSecondary, flex: 1 }} onClick={() => setConfirmDelete(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CoachSettings({ onBack }) {
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [defaultDays, setDefaultDays] = useState(DEFAULT_SUPPORT_DAYS);
  const [defaultContact, setDefaultContact] = useState(DEFAULT_CONTACT_EVERY);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [sheetUrl, setSheetUrl] = useState("");
  const [sheetMsg, setSheetMsg] = useState("");

  useEffect(() => {
    supabase.from("settings").select("value").eq("key", "sheets_webhook_url").maybeSingle()
      .then(({ data }) => { if (data?.value) setSheetUrl(data.value); });
  }, []);

  const changePw = async () => {
    setError("");
    const { data } = await supabase.from("settings").select("value").eq("key", "coach_password").maybeSingle();
    const stored = data?.value || COACH_PASSWORD;
    if (currentPw !== stored) { setError("Current password incorrect."); return; }
    if (newPw !== confirmPw) { setError("New passwords don't match."); return; }
    if (newPw.length < 4) { setError("Password must be at least 4 characters."); return; }
    await supabase.from("settings").upsert({ key: "coach_password", value: newPw }, { onConflict: "key" });
    setMsg("Password changed!"); setCurrentPw(""); setNewPw(""); setConfirmPw("");
    setTimeout(() => setMsg(""), 2000);
  };

  const saveSheetUrl = async () => {
    const url = sheetUrl.trim();
    if (url && !/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(url)) {
      setSheetMsg("That doesn't look like an Apps Script web app URL. It should start with https://script.google.com/macros/s/ and end with /exec");
      return;
    }
    const { error: err } = await supabase.from("settings").upsert({ key: "sheets_webhook_url", value: url }, { onConflict: "key" });
    setSheetMsg(err ? "Couldn't save. Please try again." : "Saved!");
    if (!err) setTimeout(() => setSheetMsg(""), 2000);
  };

  return (
    <>
      <button onClick={onBack} style={{ ...gStyle.btnSecondary, marginBottom: 20 }}>← Back</button>
      <h1 style={{ fontFamily: font.display, fontSize: 26, color: C.terracotta, margin: "0 0 24px" }}>Settings</h1>

      <div style={gStyle.card}>
        <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 16px" }}>Change Password</h3>
        {[
          { label: "Current password", val: currentPw, set: setCurrentPw },
          { label: "New password", val: newPw, set: setNewPw },
          { label: "Confirm new password", val: confirmPw, set: setConfirmPw },
        ].map((f) => (
          <div key={f.label} style={{ marginBottom: 12 }}>
            <label style={gStyle.label}>{f.label}</label>
            <input type="password" style={gStyle.input} value={f.val} onChange={(e) => f.set(e.target.value)} />
          </div>
        ))}
        {error && <p style={{ color: C.danger, fontSize: 13, marginBottom: 8 }}>{error}</p>}
        {msg && <p style={{ color: C.success, fontSize: 13, marginBottom: 8 }}>{msg}</p>}
        <button style={{ ...gStyle.btnPrimary, width: "auto" }} onClick={changePw}>Change Password</button>
      </div>

      <div style={gStyle.card}>
        <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 6px" }}>Google Sheets export</h3>
        <p style={{ fontSize: 13, color: C.muted, margin: "0 0 14px", lineHeight: 1.6 }}>
          Paste the web app URL from your Google Apps Script (setup steps are in the sheets-export.gs file).
          The "Export to Sheet" button on the dashboard sends client details there.
        </p>
        <label style={gStyle.label}>Apps Script web app URL</label>
        <input style={{ ...gStyle.input, marginBottom: 12 }} value={sheetUrl}
          onChange={(e) => setSheetUrl(e.target.value)}
          placeholder="https://script.google.com/macros/s/.../exec" />
        {sheetMsg && <p style={{ color: sheetMsg === "Saved!" ? C.success : C.danger, fontSize: 13, marginBottom: 8 }}>{sheetMsg}</p>}
        <button style={{ ...gStyle.btnPrimary, width: "auto" }} onClick={saveSheetUrl}>Save</button>
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SLEEP SENSE-CHECK CONSULTS
// A one-off phone call plus a written summary. These families never get an
// app login, so they're tracked in their own table (sense_check_clients) and
// only ever appear on the coach side.
// ═══════════════════════════════════════════════════════════════════════════

const SENSE_CHECK = { label: "Sleep Sense-Check Consult", price: "$100" };
const SENSE_CHECK_STATUSES = [
  { key: "booked",       label: "Call booked",    color: C.blueDark, bg: C.blueLight },
  { key: "call_done",    label: "Call done",      color: C.terracottaDark, bg: C.goldLight },
  { key: "summary_sent", label: "Summary sent ✓", color: C.success,  bg: C.successLight },
];

// "2026-10-10" -> "10 October 2026" (parsed as a local date, so no UTC day-shift)
const fmtLongDate = (d) => {
  if (!d) return "";
  const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
  if (!y) return "";
  return new Date(y, m - 1, day).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });
};
const fmtShortDate = (d) => {
  if (!d) return "";
  const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
  if (!y) return "";
  return new Date(y, m - 1, day).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });
};
const scFullName = (r) => [r.first_name, r.last_name].filter(Boolean).join(" ");

// "Mary Anne Smith" -> { first: "Mary Anne", last: "Smith" }
const splitName = (full) => {
  const parts = String(full || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { first: parts[0] || "", last: "" };
  return { first: parts.slice(0, -1).join(" "), last: parts[parts.length - 1] };
};

// ── Dashboard card ──────────────────────────────────────────────────────────
// Follow-up date = two weeks after the summary was shared, unless Chloé has
// set her own date. Used to remind her to follow up and request a testimonial.
const SENSE_CHECK_FOLLOWUP_DAYS = 14;
const scFollowUpDate = (r) => {
  if (r.followup_date) return String(r.followup_date).slice(0, 10);
  if (r.summary_date) return offsetDate(String(r.summary_date).slice(0, 10), SENSE_CHECK_FOLLOWUP_DAYS);
  return "";
};

function SenseCheckCard({ record, onClick, onRefresh }) {
  const status = SENSE_CHECK_STATUSES.find((s) => s.key === record.status) || SENSE_CHECK_STATUSES[0];
  const childLine = [record.child_name, record.child_age].filter(Boolean).join(" · ");
  const testimonialStatus = TESTIMONIAL_STATUSES.find((s) => s.key === record.testimonial_status);
  const followUp = scFollowUpDate(record);
  const received = record.testimonial_status === "received";
  const followUpDue = !!followUp && followUp <= today() && !received;

  const cycleTestimonial = async (e) => {
    e.stopPropagation(); // don't open the card
    const keys = [null, "requested", "followed_up", "received"];
    const next = keys[(keys.indexOf(record.testimonial_status || null) + 1) % keys.length];
    await supabase.from("sense_check_clients").update({ testimonial_status: next }).eq("id", record.id);
    if (onRefresh) onRefresh();
  };
  const changeFollowUp = async (e) => {
    e.stopPropagation();
    await supabase.from("sense_check_clients").update({ followup_date: e.target.value || null }).eq("id", record.id);
    if (onRefresh) onRefresh();
  };

  return (
    <div onClick={onClick} style={{
      ...gStyle.card, cursor: "pointer", borderLeft: `4px solid ${C.blue}`,
      transition: "box-shadow 0.15s",
    }}
      onMouseEnter={(e) => e.currentTarget.style.boxShadow = "0 4px 16px rgba(107,143,168,0.2)"}
      onMouseLeave={(e) => e.currentTarget.style.boxShadow = "none"}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontWeight: 700, fontSize: 16, color: C.dark }}>{scFullName(record)}</span>
            <span style={gStyle.tag(C.blueDark, C.blueLight)}>{SENSE_CHECK.label}</span>
          </div>
          <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>
            {record.call_date ? `Call: ${fmtShortDate(record.call_date)}` : "Call date not set"}
            {childLine ? ` · ${childLine}` : ""}
          </div>
        </div>
        <span style={gStyle.tag(status.color, status.bg)}>{status.label}</span>
      </div>

      {record.email && (
        <div style={{ fontSize: 12, color: C.mid, marginBottom: 6 }}>✉️ {record.email}</div>
      )}
      {record.sleep_issue && (
        <div style={{
          fontSize: 13, color: C.mid, lineHeight: 1.5,
          display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
        }}>
          {record.sleep_issue}
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.terracotta }}>
          📄 {record.sum_call ? "Open call summary →" : "Write call summary →"}
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
          {/* Follow-up date: tap to change (a transparent date input sits over the chip) */}
          <label
            onClick={(e) => e.stopPropagation()}
            title="Tap to change the follow-up date"
            style={{
              position: "relative", display: "inline-flex", alignItems: "center", cursor: "pointer",
              padding: "5px 12px", borderRadius: 20, fontFamily: font.body, fontSize: 11, fontWeight: 600,
              background: followUpDue ? C.warningLight : "#f0f0f0",
              color: followUpDue ? C.warning : C.muted,
            }}
          >
            📅 {followUp ? `${followUpDue ? "Follow up due" : "Follow up"} · ${fmtShortDate(followUp)}` : "Set follow-up date"}
            <input type="date" value={followUp} onChange={changeFollowUp}
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0, cursor: "pointer" }} />
          </label>
          <button
            onClick={cycleTestimonial}
            title="Click to cycle through testimonial status"
            style={{
              padding: "5px 12px", borderRadius: 20, border: "none", cursor: "pointer",
              fontFamily: font.body, fontSize: 11, fontWeight: 600,
              background: testimonialStatus ? testimonialStatus.bg : "#f0f0f0",
              color: testimonialStatus ? testimonialStatus.color : C.muted,
            }}
          >
            ⭐ {testimonialStatus ? testimonialStatus.label : "Testimonial"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Add form (shown on the dashboard) ───────────────────────────────────────
function AddSenseCheckForm({ onDone, onCancel }) {
  const [f, setF] = useState({
    first_name: "", last_name: "", email: "", child_name: "",
    child_age: "", call_date: today(), sleep_issue: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const save = async () => {
    if (!f.first_name.trim()) { setError("Please add a first name."); return; }
    setSaving(true); setError("");
    const { error: err } = await supabase.from("sense_check_clients").insert({
      first_name: f.first_name.trim(),
      last_name: f.last_name.trim() || null,
      email: f.email.trim() || null,
      child_name: f.child_name.trim() || null,
      child_age: f.child_age.trim() || null,
      call_date: f.call_date || null,
      sleep_issue: f.sleep_issue.trim() || null,
      status: "booked",
    });
    setSaving(false);
    if (err) {
      console.error("Sense-Check save error:", err);
      const detail = [err.code, err.message].filter(Boolean).join(": ");
      setError(`Couldn't save. Supabase said: ${detail || "unknown error"}`);
      return;
    }
    onDone();
  };

  return (
    <div style={{ ...gStyle.card, borderColor: C.blue, marginBottom: 24 }}>
      <h3 style={{ fontFamily: font.display, color: C.blueDark, margin: "0 0 4px" }}>New {SENSE_CHECK.label}</h3>
      <p style={{ fontSize: 12, color: C.muted, margin: "0 0 16px" }}>
        One-off call with a written summary. No app login is created for these families.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
        <div>
          <label style={gStyle.label}>First name</label>
          <input style={gStyle.input} value={f.first_name} onChange={set("first_name")} />
        </div>
        <div>
          <label style={gStyle.label}>Last name</label>
          <input style={gStyle.input} value={f.last_name} onChange={set("last_name")} />
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <label style={gStyle.label}>Email</label>
          <input style={gStyle.input} type="email" value={f.email} onChange={set("email")} placeholder="name@example.com" />
        </div>
        <div>
          <label style={gStyle.label}>Child's name</label>
          <input style={gStyle.input} value={f.child_name} onChange={set("child_name")} />
        </div>
        <div>
          <label style={gStyle.label}>Child's age</label>
          <input style={gStyle.input} value={f.child_age} onChange={set("child_age")} placeholder="e.g. 14 months" />
        </div>
        <div>
          <label style={gStyle.label}>Date of call</label>
          <input style={gStyle.input} type="date" value={f.call_date} onChange={set("call_date")} />
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <label style={gStyle.label}>Summary of their sleep issue</label>
          <textarea style={{ ...gStyle.input, minHeight: 90, resize: "vertical", lineHeight: 1.6 }}
            value={f.sleep_issue} onChange={set("sleep_issue")}
            placeholder="What the family wants help with…" />
        </div>
      </div>
      {error && <p style={{ color: C.danger, fontSize: 13, marginBottom: 10 }}>{error}</p>}
      <div style={{ display: "flex", gap: 8 }}>
        <button style={{ ...gStyle.btnPrimary, width: "auto" }} onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Add Sense-Check"}
        </button>
        <button style={gStyle.btnSecondary} onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}

// ── Detail view (coach) ─────────────────────────────────────────────────────
function SenseCheckDetail({ record, onBack, onRefresh }) {
  const [tab, setTab] = useState("summary");
  const [data, setData] = useState(record);

  const refresh = async () => {
    const { data: d } = await supabase.from("sense_check_clients").select("*").eq("id", record.id).maybeSingle();
    if (d) setData(d);
    onRefresh();
  };

  const tabs = [
    { key: "details", label: "Details" },
    { key: "summary", label: "📄 Call Summary" },
  ];

  return (
    <>
      <button onClick={onBack} className="no-print" style={{ ...gStyle.btnSecondary, marginBottom: 20 }}>← All Clients</button>

      <div className="no-print" style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: font.display, fontSize: 26, color: C.terracotta, margin: "0 0 6px" }}>{scFullName(data)}</h1>
        <span style={gStyle.tag(C.blueDark, C.blueLight)}>{SENSE_CHECK.label}</span>
      </div>

      <div className="no-print" style={{ display: "flex", gap: 4, marginBottom: 24, overflowX: "auto", paddingBottom: 4 }}>
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            padding: "8px 16px", borderRadius: 8, border: "none", cursor: "pointer",
            fontFamily: font.body, fontSize: 13, fontWeight: 600, whiteSpace: "nowrap",
            background: tab === t.key ? C.terracotta : C.terracottaLight,
            color: tab === t.key ? C.white : C.terracottaDark,
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "details" && <SenseCheckDetails record={data} onSaved={refresh} onDeleted={onBack} />}
      {tab === "summary" && (
        <SenseCheckSummary
          record={data}
          onSaved={(patch) => setData((prev) => ({ ...prev, ...patch }))}
        />
      )}
    </>
  );
}

function SenseCheckDetails({ record, onSaved, onDeleted }) {
  const [f, setF] = useState({
    first_name: record.first_name || "",
    last_name: record.last_name || "",
    email: record.email || "",
    child_name: record.child_name || "",
    child_age: record.child_age || "",
    call_date: record.call_date || "",
    sleep_issue: record.sleep_issue || "",
    call_notes: record.call_notes || "",
    status: record.status || "booked",
    followup_date: record.followup_date ? String(record.followup_date).slice(0, 10) : "",
    testimonial_status: record.testimonial_status || "",
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const save = async () => {
    if (!f.first_name.trim()) { setMsg("Please add a first name."); return; }
    setSaving(true);
    const { error } = await supabase.from("sense_check_clients").update({
      first_name: f.first_name.trim(),
      last_name: f.last_name.trim() || null,
      email: f.email.trim() || null,
      child_name: f.child_name.trim() || null,
      child_age: f.child_age.trim() || null,
      call_date: f.call_date || null,
      sleep_issue: f.sleep_issue.trim() || null,
      call_notes: f.call_notes.trim() || null,
      status: f.status,
      followup_date: f.followup_date || null,
      testimonial_status: f.testimonial_status || null,
    }).eq("id", record.id);
    setSaving(false);
    setMsg(error ? "Couldn't save. Please try again." : "Saved!");
    if (!error) { setTimeout(() => setMsg(""), 2000); onSaved(); }
  };

  const deleteRecord = async () => {
    await supabase.from("sense_check_clients").delete().eq("id", record.id);
    onDeleted();
  };

  return (
    <div>
      <div style={gStyle.card}>
        <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 16px" }}>Client details</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          <div>
            <label style={gStyle.label}>First name</label>
            <input style={gStyle.input} value={f.first_name} onChange={set("first_name")} />
          </div>
          <div>
            <label style={gStyle.label}>Last name</label>
            <input style={gStyle.input} value={f.last_name} onChange={set("last_name")} />
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={gStyle.label}>Email</label>
            <input style={gStyle.input} type="email" value={f.email} onChange={set("email")} />
          </div>
          <div>
            <label style={gStyle.label}>Child's name</label>
            <input style={gStyle.input} value={f.child_name} onChange={set("child_name")} />
          </div>
          <div>
            <label style={gStyle.label}>Child's age</label>
            <input style={gStyle.input} value={f.child_age} onChange={set("child_age")} placeholder="e.g. 14 months" />
          </div>
          <div>
            <label style={gStyle.label}>Date of call</label>
            <input style={gStyle.input} type="date" value={f.call_date} onChange={set("call_date")} />
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={gStyle.label}>Summary of their sleep issue</label>
            <textarea style={{ ...gStyle.input, minHeight: 120, resize: "vertical", lineHeight: 1.6 }}
              value={f.sleep_issue} onChange={set("sleep_issue")} />
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={gStyle.label}>Notes for the call</label>
            <div style={{ fontSize: 12, color: C.muted, marginBottom: 6 }}>
              Your private prep notes. These never appear on the client's written summary.
            </div>
            <textarea style={{ ...gStyle.input, minHeight: 140, resize: "vertical", lineHeight: 1.6 }}
              placeholder="Questions to ask, things to listen for, ideas to raise…"
              value={f.call_notes} onChange={set("call_notes")} />
          </div>
        </div>

        <label style={gStyle.label}>Status</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
          {SENSE_CHECK_STATUSES.map((s) => (
            <button key={s.key} onClick={() => setF((p) => ({ ...p, status: s.key }))} style={{
              padding: "8px 14px", borderRadius: 8, border: "none", cursor: "pointer",
              fontFamily: font.body, fontSize: 13, fontWeight: 600,
              background: f.status === s.key ? C.terracotta : C.terracottaLight,
              color: f.status === s.key ? C.white : C.terracottaDark,
            }}>
              {s.label}
            </button>
          ))}
        </div>

        <label style={gStyle.label}>Follow-up date</label>
        <div style={{ fontSize: 12, color: C.muted, marginBottom: 6 }}>
          A reminder to follow up and request a testimonial. Leave blank to use two weeks after the summary was shared
          {record.summary_date ? ` (${fmtLongDate(offsetDate(String(record.summary_date).slice(0, 10), SENSE_CHECK_FOLLOWUP_DAYS))})` : ""}.
        </div>
        <input type="date" style={{ ...gStyle.input, maxWidth: 220, marginBottom: 16 }}
          value={f.followup_date} onChange={set("followup_date")} />

        <label style={gStyle.label}>Testimonial</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
          {[{ key: "", label: "Not requested", color: C.terracottaDark, bg: C.terracottaLight }, ...TESTIMONIAL_STATUSES].map((t) => (
            <button key={t.key || "none"} onClick={() => setF((p) => ({ ...p, testimonial_status: t.key }))} style={{
              padding: "8px 14px", borderRadius: 8, border: "none", cursor: "pointer",
              fontFamily: font.body, fontSize: 13, fontWeight: 600,
              background: f.testimonial_status === t.key ? C.terracotta : C.terracottaLight,
              color: f.testimonial_status === t.key ? C.white : C.terracottaDark,
            }}>
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <button style={{ ...gStyle.btnPrimary, width: "auto" }} onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </button>
          {msg && <span style={{ fontSize: 13, color: msg === "Saved!" ? C.success : C.danger }}>{msg}</span>}
        </div>
      </div>

      <div style={gStyle.card}>
        <h3 style={{ fontFamily: font.display, color: C.danger, margin: "0 0 8px" }}>Delete this record</h3>
        {!confirmDelete ? (
          <button style={gStyle.btnDanger} onClick={() => setConfirmDelete(true)}>Delete Sense-Check</button>
        ) : (
          <div>
            <p style={{ fontSize: 13, color: C.dark, marginBottom: 10 }}>
              This permanently deletes the record and its written summary. Are you sure?
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ ...gStyle.btnPrimary, width: "auto", background: C.danger }} onClick={deleteRecord}>Yes, delete</button>
              <button style={gStyle.btnSecondary} onClick={() => setConfirmDelete(false)}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Call summary: editor + print-ready document ─────────────────────────────
// Mirrors the Sleep Plan pattern: an on-screen editor (auto-saves) plus a
// print-only document, so "Print / Save PDF" gives a clean branded PDF.
// Layout and wording follow the Sleep Sense-Check Summary template.
const SC_PRINT_CSS = `
  @page { margin: 10mm; }
  .sc-doc { font-family: 'DM Sans', system-ui, sans-serif; color: #2C2420; font-size: 14.5px; line-height: 1.65; }
  .sc-doc .sc-header { text-align: center; margin-bottom: 8px; }
  .sc-doc .sc-header img { width: 190px; height: auto; margin-bottom: 4px; }
  .sc-doc .sc-title { text-align: center; font-family: 'Playfair Display', Georgia, serif; font-weight: 700; font-size: 26px; color: #4A6274; margin: 18px 0 2px; }
  .sc-doc .sc-subtitle { text-align: center; color: #8A8580; font-size: 12.5px; margin: 0 0 18px; }
  .sc-doc .sc-divider { border: none; border-top: 2.5px solid #FFD056; margin: 0 0 30px; }
  .sc-doc h2 { font-family: 'Playfair Display', Georgia, serif; font-weight: 700; font-size: 18px; color: #C4714A; margin: 30px 0 10px; break-after: avoid-page; page-break-after: avoid; }
  .sc-doc .sc-first { margin-top: 0; }
  .sc-doc p { margin: 0 0 8px; white-space: pre-wrap; }
  .sc-doc ul { margin: 6px 0 8px; padding-left: 20px; }
  .sc-doc li { margin-bottom: 4px; white-space: pre-wrap; }
  .sc-doc .sc-credit { background: #FCEFE2; border: 1.5px solid #FFD056; border-radius: 8px; padding: 20px 24px; margin: 28px 0; break-inside: avoid; page-break-inside: avoid; }
  .sc-doc .sc-credit h2 { margin-top: 0; margin-bottom: 8px; }
  .sc-doc .sc-credit p { margin-bottom: 0; white-space: normal; }
  .sc-doc .sc-footer { margin-top: 44px; padding-top: 22px; border-top: 1px solid #EFE7DC; text-align: center; break-inside: avoid; page-break-inside: avoid; }
  .sc-doc .sc-thanks { font-family: 'Playfair Display', Georgia, serif; font-weight: 600; font-size: 15px; color: #4A6274; margin-bottom: 10px; display: flex; align-items: center; justify-content: center; gap: 6px; line-height: 1.4; }
  .sc-doc .sc-heart { display: inline-flex; align-items: center; line-height: 1; font-size: 14px; font-family: 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif; position: relative; top: 1px; }
  .sc-doc .sc-links { font-size: 13px; color: #C4714A; }
  .sc-doc .sc-links a { color: #C4714A; text-decoration: none; font-weight: 500; }
  .sc-doc .sc-sep { color: #8A8580; margin: 0 8px; }
  .sc-doc .sc-tagline { margin-top: 12px; font-size: 11.5px; color: #8A8580; }
  .sc-paper { background: #fff; border: 1px solid ${C.border}; border-radius: 12px; padding: 32px 40px; max-width: 760px; margin: 0 auto 24px; }
  @media print {
    .no-print { display: none !important; }
    .print-only { display: block !important; }
    body { background: white !important; }
    button { display: none !important; }
    .sc-paper { border: none; border-radius: 0; padding: 0; margin: 0; max-width: none; }
    .sc-doc, .sc-doc * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }
  }
`;

function SenseCheckDocument({ record, doc }) {
  const child = (record.child_name || "").trim();
  const suggestions = (doc.sum_suggestions || []).filter((s) => s && s.trim());
  const has = (v) => v && v.trim();
  const redeem = doc.credit_redeem_by ? fmtLongDate(doc.credit_redeem_by) : "";
  let firstDone = false;
  const cls = () => { if (firstDone) return undefined; firstDone = true; return "sc-first"; };

  return (
    <div className="sc-doc">
      <div className="sc-header">
        <img src={LOGO_URL} alt="Signs for Sleep" />
      </div>
      <div className="sc-title">Sleep Sense-Check Summary{child ? ` for ${child}` : ""}</div>
      {doc.summary_date && <div className="sc-subtitle">Shared {fmtLongDate(doc.summary_date)}</div>}
      <hr className="sc-divider" />

      {has(doc.sum_call) && (<><h2 className={cls()}>Call Summary</h2><p>{doc.sum_call}</p></>)}
      {has(doc.sum_going_on) && (<><h2 className={cls()}>What's Likely Going On</h2><p>{doc.sum_going_on}</p></>)}
      {suggestions.length > 0 && (
        <>
          <h2 className={cls()}>What I'd Suggest Trying</h2>
          <ul>{suggestions.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </>
      )}
      {has(doc.sum_expect) && (<><h2 className={cls()}>What to Expect</h2><p>{doc.sum_expect}</p></>)}

      {doc.include_credit && (
        <div className="sc-credit">
          <h2>Your Sleep Sense-Check Credit</h2>
          <p>
            As a thank-you for booking your Sleep Sense-Check, the full {SENSE_CHECK.price} you've paid for this consult can be
            credited toward <strong>Gentle Start</strong> or <strong>Foundations of Sleep</strong>
            {redeem ? <> if you book by <strong>{redeem}</strong></> : null}.
            {" "}Just let me know when you're ready and I'll apply it for you.
          </p>
        </div>
      )}

      <div className="sc-footer">
        <div className="sc-thanks"><span>Thank you for trusting me with your family's sleep</span><span className="sc-heart">🧡</span></div>
        <div className="sc-links">
          <a href="https://signsforsleep.com">signsforsleep.com</a>
          <span className="sc-sep">&bull;</span>
          <a href="https://instagram.com/signsforsleep">@signsforsleep</a>
          <span className="sc-sep">&bull;</span>
          <a href="https://www.facebook.com/profile.php?id=61589863820750">Facebook</a>
        </div>
        <div className="sc-tagline">Signs for Sleep &mdash; Supporting sleep through connection and communication</div>
      </div>
    </div>
  );
}

function SenseCheckSummary({ record, onSaved }) {
  const [doc, setDoc] = useState(() => ({
    summary_date: record.summary_date || today(),
    sum_call: record.sum_call || "",
    sum_going_on: record.sum_going_on || "",
    sum_suggestions: Array.isArray(record.sum_suggestions) && record.sum_suggestions.length
      ? record.sum_suggestions : ["", "", ""],
    sum_expect: record.sum_expect || "",
    include_credit: record.include_credit !== false,
    credit_redeem_by: record.credit_redeem_by || "",
  }));
  const [preview, setPreview] = useState(false);
  const [saveState, setSaveState] = useState("idle"); // idle | saving | saved | error
  const [iosHelpOpen, setIosHelpOpen] = useState(false);
  const docRef = useRef(doc);
  const timerRef = useRef(null);
  const dirtyRef = useRef(false);
  const persistRef = useRef(() => {});

  const persist = useCallback(async () => {
    const d = docRef.current;
    dirtyRef.current = false;
    setSaveState("saving");
    const payload = {
      summary_date: d.summary_date || null,
      sum_call: d.sum_call,
      sum_going_on: d.sum_going_on,
      sum_suggestions: d.sum_suggestions,
      sum_expect: d.sum_expect,
      include_credit: d.include_credit,
      credit_redeem_by: d.credit_redeem_by || null,
    };
    const { error } = await supabase.from("sense_check_clients").update(payload).eq("id", record.id);
    if (error) {
      console.error("Sense-Check summary save error:", error);
      dirtyRef.current = true;
      setSaveState("error");
      return;
    }
    onSaved(payload);
    setSaveState("saved");
    setTimeout(() => setSaveState((s) => (s === "saved" ? "idle" : s)), 2000);
  }, [record.id, onSaved]);
  persistRef.current = persist;

  const update = (patch) => {
    const next = { ...docRef.current, ...patch };
    docRef.current = next;
    setDoc(next);
    dirtyRef.current = true;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => persistRef.current(), 1500);
  };

  // Save anything still pending if the coach switches tab / leaves the screen.
  // (Uses a ref so this only runs on unmount, not on every re-render.)
  useEffect(() => () => {
    clearTimeout(timerRef.current);
    if (dirtyRef.current) persistRef.current();
  }, []);

  const setSuggestion = (i, v) => update({ sum_suggestions: doc.sum_suggestions.map((s, idx) => (idx === i ? v : s)) });
  const addSuggestion = () => update({ sum_suggestions: [...doc.sum_suggestions, ""] });
  const removeSuggestion = (i) => update({ sum_suggestions: doc.sum_suggestions.filter((_, idx) => idx !== i) });

  const child = (record.child_name || "").trim();
  const mailto = record.email
    ? `mailto:${record.email}?subject=${encodeURIComponent(`Your Sleep Sense-Check summary${child ? ` for ${child}` : ""}`)}&body=${encodeURIComponent(
        `Hi ${record.first_name},\n\nThank you for your Sleep Sense-Check call. Your written summary is attached.\n\nIf you have any questions as you read through it, just reply to this email.\n\nWarmly,\nChloé`
      )}`
    : null;

  const taStyle = { ...gStyle.input, minHeight: 110, resize: "vertical", lineHeight: 1.7 };
  const h3Style = { fontFamily: font.display, color: C.terracotta, margin: "0 0 4px", fontSize: 16 };
  const hintStyle = { fontSize: 11, color: C.muted, margin: "0 0 8px" };
  const saveLabel = saveState === "saving" ? "Saving…" : saveState === "saved" ? "✓ Saved"
    : saveState === "error" ? "⚠ Couldn't save. Check your connection" : "Auto-saves as you type";

  return (
    <div>
      <style>{SC_PRINT_CSS}</style>

      {/* Toolbar */}
      <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: font.display, fontSize: 22, color: C.terracotta, margin: 0 }}>
            {child ? `Sense-Check Summary for ${child}` : "Sense-Check Summary"}
          </h2>
          <p style={{ fontSize: 12, color: saveState === "error" ? C.danger : C.muted, marginTop: 4 }}>{saveLabel}</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button style={gStyle.btnSecondary} onClick={() => setPreview((p) => !p)}>
            {preview ? "✏️ Back to editing" : "👁 Preview"}
          </button>
          {mailto && <a href={mailto} style={{ ...gStyle.btnSecondary, textDecoration: "none", display: "inline-block" }}>✉️ Email client</a>}
          <button style={gStyle.btnGold} onClick={() => printOrGuide(setIosHelpOpen)}>🖨 Print / Save PDF</button>
        </div>
      </div>

      {/* Editor */}
      <div className="no-print" style={{ display: preview ? "none" : "block" }}>
        <div style={gStyle.card}>
          <h3 style={h3Style}>Date shared</h3>
          <p style={hintStyle}>Shown under the title on the summary.</p>
          <input type="date" style={{ ...gStyle.input, maxWidth: 220 }} value={doc.summary_date}
            onChange={(e) => update({ summary_date: e.target.value })} />
        </div>

        <div style={gStyle.card}>
          <h3 style={h3Style}>Call Summary</h3>
          <p style={hintStyle}>2–3 sentences recapping the question or challenge the family brought, and the key details about their child's sleep right now.</p>
          <textarea style={taStyle} value={doc.sum_call} onChange={(e) => update({ sum_call: e.target.value })} />
        </div>

        <div style={gStyle.card}>
          <h3 style={h3Style}>What's Likely Going On</h3>
          <p style={hintStyle}>Your read on what's driving things: developmental, environmental, habit-based, or a mix. Keep it to the one or two things most relevant to this family.</p>
          <textarea style={taStyle} value={doc.sum_going_on} onChange={(e) => update({ sum_going_on: e.target.value })} />
        </div>

        <div style={gStyle.card}>
          <h3 style={h3Style}>What I'd Suggest Trying</h3>
          <p style={hintStyle}>One suggestion per box. Specific and actionable. Empty boxes are left out.</p>
          {doc.sum_suggestions.map((s, i) => (
            <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 8 }}>
              <textarea style={{ ...gStyle.input, minHeight: 60, resize: "vertical", lineHeight: 1.6 }}
                value={s} onChange={(e) => setSuggestion(i, e.target.value)}
                placeholder={`Suggestion ${i + 1}`} />
              {doc.sum_suggestions.length > 1 && (
                <button onClick={() => removeSuggestion(i)} aria-label="Remove suggestion"
                  style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 20, padding: "6px 4px" }}>×</button>
              )}
            </div>
          ))}
          <button style={{ ...gStyle.btnSecondary, width: "100%", borderStyle: "dashed" }} onClick={addSuggestion}>+ Add suggestion</button>
        </div>

        <div style={gStyle.card}>
          <h3 style={h3Style}>What to Expect</h3>
          <p style={hintStyle}>A short, honest note on realistic timelines, or what progress might look like, so the family isn't expecting an overnight fix.</p>
          <textarea style={taStyle} value={doc.sum_expect} onChange={(e) => update({ sum_expect: e.target.value })} />
        </div>

        <div style={gStyle.card}>
          <h3 style={h3Style}>Sense-Check credit</h3>
          <p style={hintStyle}>The {SENSE_CHECK.price} credit box towards Gentle Start or Foundations of Sleep.</p>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <input type="checkbox" id="scCredit" checked={doc.include_credit}
              onChange={(e) => update({ include_credit: e.target.checked })}
              style={{ accentColor: C.terracotta, width: 16, height: 16 }} />
            <label htmlFor="scCredit" style={{ fontSize: 13, color: C.dark, cursor: "pointer" }}>Include credit box</label>
          </div>
          {doc.include_credit && (
            <>
              <label style={gStyle.label}>Redeem by</label>
              <input type="date" style={{ ...gStyle.input, maxWidth: 220 }} value={doc.credit_redeem_by}
                onChange={(e) => update({ credit_redeem_by: e.target.value })} />
              {!doc.credit_redeem_by && (
                <p style={{ fontSize: 12, color: C.warning, marginTop: 8 }}>
                  No redeem-by date set, so the "if you book by…" part is left out of the credit note.
                </p>
              )}
            </>
          )}
        </div>
      </div>

      {/* Document: always printed; also shown on screen in Preview */}
      <div className="print-only" style={{ display: preview ? "block" : "none" }}>
        <div className="sc-paper">
          <SenseCheckDocument record={record} doc={doc} />
        </div>
      </div>

      <IosPrintHelpModal open={iosHelpOpen} onClose={() => setIosHelpOpen(false)} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// EXPORT TO GOOGLE SHEET
// Pulls every client (app clients + Sense-Check Consults) for a chosen period
// and sends first name, last name, email, package and onboarding date to a
// Google Apps Script web app, which writes them to a "Client Export" tab.
// ═══════════════════════════════════════════════════════════════════════════

// Australian financial year: 1 July – 30 June. Returns the year it starts in.
const fyStartOf = (dateStr) => {
  const [y, m] = String(dateStr).split("-").map(Number);
  return m >= 7 ? y : y - 1;
};

function ClientExportPanel({ clients, senseChecks, onClose, onOpenSettings }) {
  const [mode, setMode] = useState("all"); // all | fy | month | custom
  const [fy, setFy] = useState(fyStartOf(today()));
  const [month, setMonth] = useState(today().slice(0, 7));
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [intakeEmails, setIntakeEmails] = useState({});
  const [webhook, setWebhook] = useState(undefined); // undefined = still loading
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    // Most app clients only have an email on their intake form, so pull those in too
    supabase.from("intake_responses").select("client_id, parent_email").then(({ data }) => {
      const map = {};
      (data || []).forEach((r) => { if (r.parent_email) map[r.client_id] = r.parent_email; });
      setIntakeEmails(map);
    });
    supabase.from("settings").select("value").eq("key", "sheets_webhook_url").maybeSingle()
      .then(({ data }) => setWebhook(data?.value || ""));
  }, []);

  const allRows = [
    ...clients.map((c) => {
      const { first, last } = splitName(c.name);
      return {
        first, last,
        email: c.email || intakeEmails[c.id] || "",
        pkg: c.package && PACKAGES[c.package] ? PACKAGES[c.package].label : "No package recorded",
        date: c.support_start_date || String(c.created_at || "").slice(0, 10),
      };
    }),
    ...senseChecks.map((s) => ({
      first: s.first_name || "", last: s.last_name || "",
      email: s.email || "",
      pkg: SENSE_CHECK.label,
      date: s.call_date || String(s.created_at || "").slice(0, 10),
    })),
  ].filter((r) => r.date).sort((a, b) => a.date.localeCompare(b.date));

  const inRange = (d) => {
    if (mode === "all") return true;
    if (mode === "fy") return d >= `${fy}-07-01` && d <= `${fy + 1}-06-30`;
    if (mode === "month") return d.slice(0, 7) === month;
    return (!from || d >= from) && (!to || d <= to);
  };
  const rows = allRows.filter((r) => inRange(r.date));

  const firstFy = allRows.length ? fyStartOf(allRows[0].date) : fyStartOf(today());
  const fyOptions = [];
  for (let y = fyStartOf(today()); y >= Math.min(firstFy, fyStartOf(today())); y--) fyOptions.push(y);

  const rangeLabel =
    mode === "all" ? "All clients"
    : mode === "fy" ? `FY ${fy}–${String(fy + 1).slice(2)}`
    : mode === "month" ? (() => {
        const [y, m] = month.split("-").map(Number);
        return y ? new Date(y, m - 1, 1).toLocaleDateString("en-AU", { month: "long", year: "numeric" }) : "Month";
      })()
    : `${from ? fmtShortDate(from) : "Start"} to ${to ? fmtShortDate(to) : "today"}`;

  const header = ["First name", "Last name", "Email", "Package", "Onboarded"];
  const tableRows = rows.map((r) => [r.first, r.last, r.email, r.pkg, r.date]);

  const sendToSheet = async () => {
    setBusy(true); setResult(null);
    const opts = {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // plain text keeps this a "simple" request, so no CORS preflight
      body: JSON.stringify({
        sheetName: "Client Export",
        range: rangeLabel,
        exportedAt: new Date().toISOString(),
        header,
        rows: tableRows,
      }),
    };
    let confirmed = null;
    try {
      const res = await fetch(webhook, opts);
      confirmed = await res.json();
    } catch (e) {
      confirmed = null;
    }
    if (confirmed) {
      setResult(confirmed.ok
        ? { ok: true, msg: `✓ Sent ${confirmed.rows} client${confirmed.rows === 1 ? "" : "s"} to the "Client Export" tab.` }
        : { ok: false, msg: `Google said: ${confirmed.error || "something went wrong"}` });
    } else {
      // Browser couldn't read Google's reply. Re-send fire-and-forget; the script
      // overwrites the tab each time, so sending twice can't create duplicates.
      try {
        await fetch(webhook, { ...opts, mode: "no-cors" });
        setResult({ ok: true, msg: "Sent. Google didn't send back a confirmation, so please check the \"Client Export\" tab to be sure." });
      } catch (e) {
        setResult({ ok: false, msg: "Couldn't reach your Google Sheet script. Check the URL in Settings." });
      }
    }
    setBusy(false);
  };

  const downloadCsv = () => {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [header, ...tableRows].map((r) => r.map(esc).join(",")).join("\r\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `signs-for-sleep-clients-${rangeLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.csv`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const modes = [["all", "All"], ["fy", "Financial year"], ["month", "Month"], ["custom", "Custom range"]];
  const noEmail = rows.filter((r) => !r.email).length;

  return (
    <div style={{ ...gStyle.card, borderColor: C.gold, marginBottom: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: 0 }}>Export clients to Google Sheet</h3>
        <button onClick={onClose} aria-label="Close"
          style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 20 }}>×</button>
      </div>

      <label style={gStyle.label}>Which clients?</label>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        {modes.map(([k, label]) => (
          <button key={k} onClick={() => { setMode(k); setResult(null); }} style={{
            padding: "6px 16px", borderRadius: 20, border: "none", cursor: "pointer",
            fontFamily: font.body, fontSize: 13, fontWeight: 600,
            background: mode === k ? C.terracotta : C.terracottaLight,
            color: mode === k ? C.white : C.terracottaDark,
          }}>{label}</button>
        ))}
      </div>

      {mode === "fy" && (
        <div style={{ marginBottom: 14 }}>
          <select style={{ ...gStyle.input, maxWidth: 320 }} value={fy} onChange={(e) => setFy(Number(e.target.value))}>
            {fyOptions.map((y) => (
              <option key={y} value={y}>FY {y}–{String(y + 1).slice(2)} (1 Jul {y} – 30 Jun {y + 1})</option>
            ))}
          </select>
        </div>
      )}
      {mode === "month" && (
        <div style={{ marginBottom: 14 }}>
          <input type="month" style={{ ...gStyle.input, maxWidth: 220 }} value={month} onChange={(e) => setMonth(e.target.value)} />
        </div>
      )}
      {mode === "custom" && (
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
          <div>
            <label style={gStyle.label}>From</label>
            <input type="date" style={{ ...gStyle.input, maxWidth: 200 }} value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label style={gStyle.label}>To</label>
            <input type="date" style={{ ...gStyle.input, maxWidth: 200 }} value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>
      )}

      <p style={{ fontSize: 13, color: C.dark, margin: "0 0 8px" }}>
        <strong>{rows.length}</strong> client{rows.length === 1 ? "" : "s"} · {rangeLabel}
        {noEmail > 0 && <span style={{ color: C.muted }}> · {noEmail} without an email on file</span>}
      </p>

      {rows.length > 0 && (
        <div style={{ overflowX: "auto", marginBottom: 14, border: `1px solid ${C.border}`, borderRadius: 8 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: C.cream, textAlign: "left" }}>
                {header.map((h) => <th key={h} style={{ padding: "6px 10px", color: C.mid, whiteSpace: "nowrap" }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {tableRows.slice(0, 5).map((r, i) => (
                <tr key={i} style={{ borderTop: `1px solid ${C.border}` }}>
                  {r.map((v, j) => <td key={j} style={{ padding: "6px 10px", color: C.dark, whiteSpace: "nowrap" }}>{j === 4 ? fmtShortDate(v) : v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length > 5 && (
            <div style={{ padding: "6px 10px", fontSize: 11, color: C.muted, borderTop: `1px solid ${C.border}` }}>
              …and {rows.length - 5} more
            </div>
          )}
        </div>
      )}

      {webhook === "" && (
        <p style={{ fontSize: 13, color: C.mid, background: C.goldLight, borderRadius: 8, padding: "10px 14px", marginBottom: 12 }}>
          Add your Google Sheet link first to send directly.{" "}
          <button onClick={onOpenSettings} style={{ background: "none", border: "none", color: C.terracotta, fontWeight: 700, cursor: "pointer", padding: 0, fontFamily: font.body, fontSize: 13 }}>
            Open Settings →
          </button>
        </p>
      )}
      {result && (
        <p style={{ fontSize: 13, color: result.ok ? C.success : C.danger, marginBottom: 12 }}>{result.msg}</p>
      )}

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button style={{ ...gStyle.btnPrimary, width: "auto", opacity: !webhook || rows.length === 0 || busy ? 0.5 : 1 }}
          disabled={!webhook || rows.length === 0 || busy} onClick={sendToSheet}>
          {busy ? "Sending…" : "📊 Send to Google Sheet"}
        </button>
        <button style={{ ...gStyle.btnSecondary, opacity: rows.length === 0 ? 0.5 : 1 }}
          disabled={rows.length === 0} onClick={downloadCsv}>
          Download CSV
        </button>
      </div>
      <p style={{ fontSize: 11, color: C.muted, marginTop: 10 }}>
        Each export replaces the contents of the "Client Export" tab, so re-sending never creates duplicates.
      </p>
    </div>
  );
}

// ── YOUR PACKAGE (client-facing, no pricing shown) ──────────────────────────
// ── END-OF-SUPPORT FEEDBACK ──────────────────────────────────────────────────
const GOOGLE_REVIEW_URL = "https://g.page/r/CTu6rbx_rGTZEBM/review";

function copyText(t) {
  navigator.clipboard?.writeText(t).then(() => alert("Copied 🧡"), () => alert("Please select the text and copy it."));
}

function Stars({ value = 0, onChange, label }) {
  return (
    <div role="group" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" aria-label={`${n} star${n > 1 ? "s" : ""}`} aria-pressed={value === n}
          onClick={() => onChange(n)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 30, padding: "0 3px", color: n <= value ? C.gold : C.muted }}>
          {n <= value ? "★" : "☆"}
        </button>
      ))}
    </div>
  );
}

const FB_QUESTIONS = [
  ["worked", "What worked well for your family?"],
  ["support_comment", "How did you find my support?", "support_stars"],
  ["app_comment", "How did you find the app?", "app_stars"],
  ["app_improve", "Is there anything that could improve the app?"],
  ["future", "Is there anything you think I could improve or do differently to make the experience even better for future families?"],
];
const FB_PROMPTS = [
  ["difference", "What would you say was the biggest difference working with Signs for Sleep made to your family?"],
];
const FB_CONSENTS = [
  ["ok_social", "You may share my testimonial on social media and/or via email newsletters, with the details I chose above"],
  ["ok_web", "You may share my testimonial on your website, with the details I chose above"],
  ["ok_case", "You may share an anonymised case study of our journey on social media and/or via email newsletters"],
  ["ok_photo", "You may contact me to send a photo of me and my little one to share next to my name on my testimonial (it can be one where your child's face isn't visible, if you prefer)"],
];

function feedbackByline(f, clientName) {
  const first = (clientName || "").trim().split(/\s+/)[0] || "";
  const initials = (clientName || "").trim().split(/\s+/).map((w) => w[0]?.toUpperCase()).join(".");
  const who = f.name_style === "first" ? first : f.name_style === "initials" ? initials : "Anonymous";
  const kid = (f.child_name || "").trim();
  const child = f.child_style === "other" ? (f.child_other || "").trim() : !kid ? "" : f.child_style === "initial" ? `Baby ${kid[0].toUpperCase()}` : kid;
  const title = (f.title === "other" ? (f.title_other || "").trim() : f.title) || "parent";
  return `${who}, ${child ? `${title} of ${child}` : title}${f.age ? ` (${f.age})` : ""}${f.city ? `, ${f.city}` : ""}`;
}

function ClientFeedbackCard({ clientId, clientName, response, onDone }) {
  const draftKey = `sfs-feedback-${clientId}`;
  const [f, setF] = useState(() => {
    try { const d = JSON.parse(localStorage.getItem(draftKey)); if (d) return d; } catch (e) {}
    return { name_style: "first", child_style: "initial" };
  });
  const [busy, setBusy] = useState(false);
  const [copy, setCopy] = useState(null);
  const set = (k, v) => setF((p) => {
    const next = { ...p, [k]: v };
    try { localStorage.setItem(draftKey, JSON.stringify(next)); } catch (e) {}
    return next;
  });
  const testimonial = f.testimonial || "";
  const heading = { fontFamily: font.display, color: C.terracotta, margin: "20px 0 10px", fontSize: 18 };
  const area = { ...gStyle.input, width: "100%", minHeight: 70, boxSizing: "border-box", marginBottom: 14, resize: "vertical" };
  const small = { fontSize: 13, color: C.muted, lineHeight: 1.6 };

  const send = async (payload) => {
    setBusy(true);
    // only writes if nobody has answered yet, so two parents can't overwrite each other
    const { data, error } = await supabase.from("clients")
      .update({ feedback_response: { ...payload, at: new Date().toISOString() } })
      .eq("id", clientId).is("feedback_response", null).select("id");
    setBusy(false);
    if (error) return alert("Sorry, that didn't send. Your answers are still here, so please try again.");
    if (!data?.length) alert("A response has already been sent from this login.");
    try { localStorage.removeItem(draftKey); } catch (e) {}
    onDone();
  };

  if (response?.declined) return null;
  if (response) {
    const text = copy ?? response.testimonial ?? "";
    return (
      <div style={gStyle.card}>
        <h3 style={{ ...heading, marginTop: 0 }}>Thank you so much 🧡</h3>
        <p style={small}>As a small business, word of mouth and Google reviews help so much, so that other parents looking for a gentle, holistic approach can find the support they need.</p>
        {response.testimonial && (<>
          <label style={gStyle.label}>Here's what you wrote, ready to copy, paste and edit</label>
          <textarea style={area} value={text} onChange={(e) => setCopy(e.target.value)} />
          <button type="button" style={{ ...gStyle.btnSecondary, marginRight: 8 }} onClick={() => copyText(text)}>Copy</button>
        </>)}
        <a href={GOOGLE_REVIEW_URL} target="_blank" rel="noopener noreferrer" style={{ ...contactBtnStyle, background: C.terracotta, display: "inline-block" }}>Leave a Google review</a>
        <h3 style={heading}>Know a family who could use some support?</h3>
        <p style={small}>If you refer a family who books a support package, you'll receive a $50 voucher towards any of my support services as a thank you. Just ask them to mention your name when they book. This is separate from your feedback, and you don't need to leave a review to receive it.</p>
      </div>
    );
  }

  const choice = (key, options) => (
    <select style={{ ...gStyle.input, width: "100%", marginBottom: 10 }} value={f[key]} onChange={(e) => set(key, e.target.value)}>
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );

  return (
    <div style={gStyle.card}>
      <h3 style={{ ...heading, marginTop: 0 }}>🔔 Your feedback 🧡</h3>
      <p style={small}>Thank you for letting me support your family. This takes about 5 minutes, and only the overall star rating is required.</p>
      <label style={gStyle.label}>Overall, how would you rate your experience?</label>
      <Stars label="Overall rating" value={f.overall} onChange={(n) => set("overall", n)} />
      {FB_QUESTIONS.map(([k, q, stars]) => (
        <div key={k}>
          <label style={gStyle.label}>{q}</label>
          {stars && <Stars label={q} value={f[stars]} onChange={(n) => set(stars, n)} />}
          <textarea style={area} aria-label={q} value={f[k] || ""} onChange={(e) => set(k, e.target.value)} />
        </div>
      ))}
      <h3 style={heading}>Your testimonial (optional)</h3>
      <div style={{ ...small, background: C.goldLight, color: C.dark, borderRadius: 8, padding: "12px 14px", marginBottom: 14 }}>
        <strong>Not sure what to write? Here are a few things you could think about:</strong>
        <ul style={{ margin: "8px 0", paddingLeft: 20 }}>
          <li>What was sleep like before you reached out?</li>
          <li>What made you decide to seek support?</li>
          <li>What was your experience of working together like?</li>
          <li>What changes have you noticed in your little one's sleep or your family's wellbeing?</li>
          <li>How do you feel about sleep now compared with before?</li>
        </ul>
        Don't worry about making it sound polished or perfect. Just write as though you're telling a friend about your experience!
      </div>
      <label style={gStyle.label}>Testimonial</label>
      <textarea style={{ ...area, minHeight: 130 }} aria-label="Testimonial" value={testimonial} onChange={(e) => set("testimonial", e.target.value)} />
      {FB_PROMPTS.map(([k, q]) => (
        <div key={k}>
          <label style={gStyle.label}>{q}</label>
          <textarea style={area} aria-label={q} value={f[k] || ""} onChange={(e) => set(k, e.target.value)} />
        </div>
      ))}
      <label style={gStyle.label}>Your name</label>
      {choice("name_style", [["first", "First name"], ["initials", "Initials"], ["anon", "Anonymous"]])}
      <label style={gStyle.label}>Your title</label>
      <select aria-label="Your title" style={{ ...gStyle.input, width: "100%", marginBottom: 10 }} value={f.title || "parent"} onChange={(e) => set("title", e.target.value)}>
        {[["mum", "Mum"], ["dad", "Dad"], ["parent", "Parent"], ["caregiver", "Caregiver"], ["other", "Other (write your own)"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      {f.title === "other" && (
        <input aria-label="Your own title" placeholder="Type your title, e.g. Nan"
          style={{ ...gStyle.input, width: "100%", boxSizing: "border-box", marginBottom: 10 }} value={f.title_other || ""} onChange={(e) => set("title_other", e.target.value)} />
      )}
      <label style={gStyle.label}>Your child's first name</label>
      <input style={{ ...gStyle.input, width: "100%", boxSizing: "border-box", marginBottom: 8 }} value={f.child_name || ""} onChange={(e) => set("child_name", e.target.value)} />
      {choice("child_style", [["initial", "Show initial only (e.g. Baby E)"], ["name", "Show first name"], ["other", "Other (write your own)"]])}
      {f.child_style === "other" && (
        <input aria-label="How your child should appear" placeholder="How would you like your child to appear?"
          style={{ ...gStyle.input, width: "100%", boxSizing: "border-box", marginBottom: 10 }} value={f.child_other || ""} onChange={(e) => set("child_other", e.target.value)} />
      )}
      {[["age", "Their age during support (e.g. 9 months)"], ["city", "Your city (optional)"]].map(([k, l]) => (
        <div key={k}>
          <label style={gStyle.label}>{l}</label>
          <input style={{ ...gStyle.input, width: "100%", boxSizing: "border-box", marginBottom: 10 }} value={f[k] || ""} onChange={(e) => set(k, e.target.value)} />
        </div>
      ))}
      {testimonial && <p style={{ ...small, fontStyle: "italic" }}>“{testimonial}” {feedbackByline(f, clientName)} 🧡</p>}
      <h3 style={heading}>Sharing permissions (all optional)</h3>
      {FB_CONSENTS.map(([k, l]) => (
        <label key={k} style={{ display: "flex", gap: 8, fontSize: 13, marginBottom: 8 }}>
          <input type="checkbox" checked={!!f[k]} onChange={(e) => set(k, e.target.checked)} /> {l}
        </label>
      ))}
      <p style={small}>Saying no won't affect anything, and you can change your mind at any time by messaging me.</p>
      <button type="button" disabled={busy || !f.overall} style={{ ...gStyle.btnPrimary, width: "100%", opacity: f.overall ? 1 : 0.5 }}
        onClick={() => send({ ...f, testimonial, byline: feedbackByline(f, clientName) })}>
        {busy ? "Sending…" : f.overall ? "Send my feedback" : "Choose a star rating to send"}
      </button>
      <button type="button" disabled={busy} style={{ ...gStyle.btnSecondary, width: "100%", marginTop: 8 }}
        onClick={() => { if (window.confirm("Skip giving feedback? This form will be removed.")) send({ declined: true }); }}>
        I'd rather not give feedback
      </button>
    </div>
  );
}

// Coach side: switch the form on for a client and read what comes back
function CoachFeedbackPanel({ client }) {
  const [row, setRow] = useState(null);
  const [err, setErr] = useState(false);
  const load = useCallback(async () => {
    const { data, error } = await supabase.from("clients").select("feedback_requested, feedback_response").eq("id", client.id).maybeSingle();
    setErr(!!error); setRow(data);
  }, [client.id]);
  useEffect(() => { load(); }, [load]);
  const update = async (patch) => {
    const { error } = await supabase.from("clients").update(patch).eq("id", client.id);
    if (error) alert("Couldn't save: " + error.message);
    load();
  };
  const r = row?.feedback_response;
  const status = r ? (r.declined ? "Declined" : "Submitted") : row?.feedback_requested ? "Requested, waiting for a reply" : "Not requested";
  const line = (q, a, stars) => (a || stars) ? (
    <p key={q} style={{ fontSize: 13, whiteSpace: "pre-wrap", margin: "0 0 10px" }}><strong>{q}</strong><br />{stars ? "★".repeat(stars) + " " : ""}{a}</p>
  ) : null;
  return (
    <div style={gStyle.card}>
      <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 12px" }}>End-of-support feedback</h3>
      {err ? <p style={{ fontSize: 13, color: C.danger }}>Couldn't load. Check that feedback.sql has been run.</p> : (<>
        <label style={{ display: "flex", gap: 8, fontSize: 14, marginBottom: 8 }}>
          <input type="checkbox" checked={!!row?.feedback_requested} onChange={(e) => update({ feedback_requested: e.target.checked })} />
          Show the feedback form to this client
        </label>
        <p style={{ fontSize: 13, color: C.muted }}>Status: {status}</p>
        {r && !r.declined && (<>
          {line("Overall", "", r.overall)}
          {FB_QUESTIONS.map(([k, q, s]) => line(q, r[k], s && r[s]))}
          {FB_PROMPTS.map(([k, q]) => line(q, r[k]))}
          {line("Testimonial", r.testimonial)}
          {line("Show as", r.byline)}
          {FB_CONSENTS.map(([k, l]) => <p key={k} style={{ fontSize: 13, margin: "0 0 4px" }}>{r[k] ? "✅" : "❌"} {l}</p>)}
          {r.testimonial && <button type="button" style={gStyle.btnSecondary} onClick={() => copyText(`“${r.testimonial}” ${r.byline}`)}>Copy testimonial</button>}
        </>)}
        {r && <button type="button" style={{ ...gStyle.btnSecondary, marginTop: 8 }}
          onClick={() => { if (window.confirm("Clear this response and ask again? The current answers will be deleted.")) update({ feedback_response: null, feedback_requested: true }); }}>Clear and ask again</button>}
      </>)}
    </div>
  );
}

function YourPackageTab({ clientPackage, clientId, defaultName }) {
  if (!clientPackage) {
    return <div style={gStyle.card}>Loading your package details…</div>;
  }

  const pkg = clientPackage.package && PACKAGES[clientPackage.package] ? PACKAGES[clientPackage.package] : null;
  const extensionWeeks = clientPackage.extension_weeks || 0;
  const prog = supportProgress(clientPackage);
  const total = prog.total;
  const daysElapsed = prog.elapsed;
  const daysLeft = Math.max(0, prog.left);
  const pct = prog.pct;
  const pause = prog.pause;

  if (!pkg) {
    return (
      <div style={gStyle.card}>
        <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 8px" }}>Your Package</h3>
        <p style={{ fontSize: 14, color: C.muted, margin: 0 }}>
          Your package hasn't been set up yet — reach out to Chloé if you have any questions.
        </p>
      </div>
    );
  }

  return (
    <div style={gStyle.card}>
      <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 16px" }}>Your Package</h3>

      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
        <span style={gStyle.tag(C.terracottaDark, C.terracottaLight)}>{pkg.label}</span>
        {extensionWeeks > 0 && (
          <span style={gStyle.tag(C.gold, C.goldLight)}>
            + {extensionWeeks} Extension Week{extensionWeeks > 1 ? "s" : ""}
          </span>
        )}
      </div>

      {clientPackage.status === "closed" ? (
        <ClosedClientNote clientId={clientId} defaultName={defaultName} />
      ) : (<>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: C.muted, marginBottom: 6 }}>
        <span>Day {daysElapsed} of {total}</span>
        <span>{daysLeft} day{daysLeft !== 1 ? "s" : ""} of support remaining</span>
      </div>
      <div style={{ height: 8, background: C.terracottaLight, borderRadius: 4, overflow: "hidden", marginBottom: 20 }}>
        <div style={{ height: "100%", width: `${pct}%`, background: pause.active ? C.gold : C.terracotta, borderRadius: 4, transition: "width 0.3s" }} />
      </div>

      {pause.active && (
        <div style={{ background: C.goldLight, borderRadius: 8, padding: "12px 14px", marginBottom: 12, fontSize: 13, color: C.dark, lineHeight: 1.6 }}>
          <div style={{ fontWeight: 700, color: C.terracottaDark }}>
            ⏸ Support is paused · {pause.currentDays === 0 ? "started today" : `paused for ${dayWord(pause.currentDays)}`}
          </div>
          <div>You can still use the app as usual – only support from Chloé is paused. Your days of support are on hold and will be added back on to the end of your package.</div>
        </div>
      )}
      {!pause.active && pause.totalPaused > 0 && (
        <p style={{ fontSize: 12, color: C.muted, margin: "0 0 12px", lineHeight: 1.5 }}>
          Your support was paused for {dayWord(pause.totalPaused)}, so those days have been added to the end of your package.
        </p>
      )}

      {extensionWeeks > 0 && (
        <p style={{ fontSize: 13, color: C.dark, background: C.goldLight, borderRadius: 8, padding: "10px 14px", margin: 0 }}>
          🧡 You've added {extensionWeeks} extension week{extensionWeeks > 1 ? "s" : ""} of ongoing support to your package.
        </p>
      )}
      </>)}
    </div>
  );
}


function ClientApp({ session, onLogout }) {
  const [tab, setTab] = useState("diary");
  const [hasIntake, setHasIntake] = useState(null);
  const [clientPackage, setClientPackage] = useState(null);
  const [pauseSeen, setPauseSeen] = useState(null);
  const loadPause = useCallback(async () => {
    const { data: pz, error: pzErr } = await supabase.from("clients")
      .select("support_paused_from, support_paused_total_days, support_pause_log").eq("id", session.clientId).maybeSingle();
    if (!pzErr && pz) setClientPackage((prev) => (prev ? { ...prev, ...pz } : prev));
    const { data: sd, error: sErr } = await supabase.from("clients").select("support_pause_seen").eq("id", session.clientId).maybeSingle();
    if (!sErr && sd) setPauseSeen(sd.support_pause_seen || "");
    else setPauseSeen((prev) => (prev === null ? "" : prev)); // column missing: still works, just forgets on reload
  }, [session.clientId]);
  const [diaryCount, setDiaryCount] = useState(0);
  const [unreadNotes, refreshUnreadNotes] = useUnreadNotes(session.clientId, false);
  // Feedback form: its own query so a missing column can't stop the package loading
  const [fb, setFb] = useState(null);
  const loadFeedback = useCallback(async () => {
    const { data, error } = await supabase.from("clients").select("feedback_requested, feedback_response").eq("id", session.clientId).maybeSingle();
    if (!error && data) setFb(data);
  }, [session.clientId]);
  const feedbackPending = !!fb?.feedback_requested && !fb.feedback_response;
  const updateAlerts = useClientUpdateAlerts(session.clientId);
  const contact = useCoachContact(session.clientId, clientPackage, session.clientName);
  // Bumping a key remounts the Sleep Plan / Toolbox so a client already on the tab can pull in a fresh version
  const [reloadKeys, setReloadKeys] = useState({ plan: 0, toolbox: 0, resources: 0 });
  // Night mode lives here (not inside SleepDiaryViewer) so the header and tab
  // bar can go dark along with the diary content — the whole screen, not
  // just the diary card. It only actually applies while the Sleep Diary tab
  // is the one showing; navigating elsewhere reverts the chrome to normal
  // since those tabs were never designed with a dark theme.
  const [isDark, themeMode, setThemeMode] = useDiaryNightMode();
  const chromeDark = isDark && tab === "diary";
  const T = chromeDark ? DARK_C : C;

  useEffect(() => {
    // Load intake completion
    fetchIntakeRow(session.clientId)
      .then(({ completed }) => {
        const done = !!completed;
        setHasIntake(done);
        if (!done) setTab("intake");
      });
    // Load package info
    supabase.from("clients").select("package, extension_weeks, calls_total, calls_used, consult_booked, is_app_tester, support_days, support_start_date, status")
      .eq("id", session.clientId).maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        setClientPackage(data);
        loadPause();
      });
    // Load diary count
    supabase.from("sleep_diary").select("id", { count: "exact", head: true })
      .eq("client_id", session.clientId)
      .then(({ count }) => setDiaryCount(count || 0));
  }, [session.clientId]);

  // Opening the Sleep Plan or Toolbox tab clears its bell
  useEffect(() => {
    // Switching tabs is a good moment to check for anything new. When opening a tab that
    // has its own bell, mark it seen FIRST and only then re-check, so the check can't
    // finish early and put the bell straight back.
    if (tab === "plan" || tab === "toolbox" || tab === "resources") {
      updateAlerts.markSeen(tab).then(() => updateAlerts.refresh());
    } else {
      updateAlerts.refresh();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  // ── Support paused: header button + one-time bell on Your Package ──
  // Pause details come in their own queries so a missing column can never stop the package loading.
  // "Seen" is stored on the client's row (a token for THIS pause), so both parents' devices stay in
  // step and a later pause rings the bell again. null = not loaded yet.
  const clientPause = clientPackage ? supportPauseState(clientPackage) : null;
  const pauseOn = !!clientPause && clientPause.active && clientPackage.status === "active";
  const pauseToken = pauseOn ? `${clientPause.from}|${clientPause.log.length}` : null;
  const pauseBell = pauseToken && pauseSeen !== null && pauseSeen !== pauseToken ? "Paused" : null;
  const markPauseSeen = useCallback(async () => {
    if (!pauseToken) return;
    setPauseSeen(pauseToken);
    await supabase.from("clients").update({ support_pause_seen: pauseToken }).eq("id", session.clientId);
  }, [pauseToken, session.clientId]);
  // Opening Your Package (or already being on it when a pause starts) = seen
  useEffect(() => {
    if (tab === "package" && pauseToken && pauseSeen !== null && pauseSeen !== pauseToken) markPauseSeen();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, pauseToken, pauseSeen]);
  useEffect(() => { loadFeedback(); }, [tab, loadFeedback]);
  useEffect(() => { loadPause(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [tab]);
  useEffect(() => {
    const onVisible = () => { if (!document.hidden) loadPause(); };
    const id = setInterval(onVisible, 30000);
    document.addEventListener("visibilitychange", onVisible);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", onVisible); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadPause]);

  const tabs = [
    { key: "intake", label: "📃 Questionnaire" },
    { key: "diary", label: "📖 Sleep Diary", badge: unreadNotes },
    { key: "package", label: "🎁 Your Package", update: pauseBell || (feedbackPending ? "Feedback" : null) },
    { key: "analysis", label: "📊 Analysis" },
    { key: "plan", label: "📋 Sleep Plan", update: updateAlerts.planKind },
    { key: "progress", label: "🎉 Progress" },
    { key: "resources", label: "🎬 Resources", update: updateAlerts.resourcesKind },
    { key: "toolbox", label: "🧰 Toolbox", update: updateAlerts.toolboxKind },
  ];

  // Check-in call eligibility
  const hasFoundations = clientPackage?.package === "foundations";
  const hasExtension = (clientPackage?.extension_weeks || 0) > 0;
  const callsTotal = clientPackage?.calls_total || 0;
  const callsUsed = clientPackage?.calls_used || 0;
  const callsRemaining = Math.max(0, callsTotal - callsUsed);
  const checkinUnlocked = diaryCount >= CHECKIN_UNLOCK_DAYS &&
    hasIntake && clientPackage?.consult_booked &&
    (hasFoundations || hasExtension) && callsRemaining > 0 &&
    clientPackage?.status === "active"; // support closed → no more booking calls
  const headerButtonCount = contact.count + (pauseOn ? 1 : 0) + (clientPackage?.is_app_tester ? 1 : 0) + (checkinUnlocked ? 1 : 0);

  return (
    <div style={{ ...gStyle.app, background: T.cream, color: T.dark }}>
      <Header
        subtitle={`Welcome, ${session.clientName}`}
        dark={chromeDark}
        right={<button style={{ ...gStyle.btnSecondary, padding: "8px 14px", borderColor: T.terracotta, color: T.terracotta }} onClick={onLogout}>Log out</button>}
      />

      {!hasIntake && tab === "diary" && (
        <div style={{ background: C.warningLight, borderLeft: `4px solid ${C.gold}`, padding: "12px 24px", fontSize: 14, color: C.terracottaDark }}>
          Please complete your intake questionnaire before logging sleep data.
        </div>
      )}

      {/* Tab bar */}
      {/* On a phone this wraps to roughly 2 tabs per row. A plain flex-wrap
          row sizes each button to its own label's width, so the second
          "column" only lines up by coincidence — "Questionnaire" is wider
          than "Sleep Plan", so whatever sits next to it ("Sleep Diary")
          starts further right than whatever sits next to the shorter
          "Sleep Plan" ("Progress"), even though both are visually "column
          two". A CSS grid with equal-width auto-fit columns fixes that: every
          tab's cell is the same width, so every row's start/second column
          lines up regardless of label length. It is a fixed two columns on
          phones and desktops alike, with the Message / Email / Book a call
          buttons on their own row underneath (evenly spread). */}
      <div className="no-print" style={{ background: T.white, borderBottom: `1px solid ${T.border}`, padding: "0 16px" }}>
        {/* Wrapped at the same maxWidth/centering as the content area below,
            so the action-button row's column gap can line up exactly with
            the stat-card gap underneath at any screen width, not just on the
            narrow phone widths where they'd happen to coincide anyway. */}
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 2,
          }}>
            {tabs.map((t) => (
              <button key={t.key} onClick={() => {
                // Already on a tab that has an update waiting? Tapping it reloads the latest and clears the bell.
                if (t.key === tab && t.update && t.key !== "package") {
                  setReloadKeys((k) => ({ ...k, [t.key]: (k[t.key] || 0) + 1 }));
                  updateAlerts.markSeen(t.key, true);
                } else {
                  setTab(t.key);
                }
              }} style={{
                padding: "12px 16px", border: "none", background: "transparent", cursor: "pointer",
                fontFamily: font.body, fontSize: 14, fontWeight: 600, textAlign: "left",
                color: tab === t.key ? T.terracotta : T.muted,
                borderBottom: tab === t.key ? `2px solid ${T.terracotta}` : "2px solid transparent",
                whiteSpace: "nowrap",
              }}>
                {t.label}
                <NoteBell count={t.badge} />
                <UpdateBell kind={t.update} />
              </button>
            ))}
          </div>
          {/* Action buttons — an equal-width grid (same gap as the stat cards
              in the diary below) rather than a shrink-wrapped flex row, so
              the gap between them lines up with the gap between "Total Nap
              Sleep"/"Tonight's Sleep" etc. below, whether there are 1, 2 or
              3 buttons showing. */}
          {headerButtonCount > 0 && (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: 10, width: "100%", padding: "10px 0 12px",
          }}>
            {contact.showMessage && (
              <div style={{ display: "flex", justifyContent: "center" }}><ContactMessageButton contact={contact} /></div>
            )}
            {contact.showEmail && (
              <div style={{ display: "flex", justifyContent: "center" }}><ContactEmailButton contact={contact} /></div>
            )}
            {/* Support paused: gold button so it's obvious without opening Your Package; tap for details */}
            {pauseOn && (
              <div style={{ display: "flex", justifyContent: "center" }}>
                <button type="button" onClick={() => setTab("package")} title="Support from Chloé is paused – tap for details"
                  style={{ ...contactBtnStyle, background: C.gold, border: "none", cursor: "pointer" }}>
                  ⏸ Support paused
                </button>
              </div>
            )}
            {/* Founding Family feedback button — only visible when is_app_tester is true on this client's record */}
            {clientPackage?.is_app_tester && (
              <div style={{ display: "flex", justifyContent: "center" }}>
                <a
                  href={FEEDBACK_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: "8px 16px",
                    background: C.gold,
                    color: C.white,
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 600,
                    fontFamily: font.body,
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  🧪 Give Feedback
                </a>
              </div>
            )}
            {/* Book a Call button — only for eligible clients */}
            {checkinUnlocked && (
              <div style={{ display: "flex", justifyContent: "center" }}>
                <a
                  href={CHECKIN_BOOKING_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: "8px 16px",
                    background: C.terracotta,
                    color: C.white,
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 600,
                    fontFamily: font.body,
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  📞 Book a Call
                  <span style={{ background: "rgba(255,255,255,0.25)", borderRadius: 10, padding: "1px 7px", fontSize: 11 }}>
                    {callsRemaining} left
                  </span>
                </a>
              </div>
            )}
          </div>
          )}
        </div>
      </div>

      <div style={{ maxWidth: 700, margin: "0 auto", padding: "24px 16px" }}>
        {tab === "diary" && (
          <>
            <SleepDiaryViewer clientId={session.clientId} isCoach={false} consultBooked={clientPackage?.consult_booked}
              isDark={isDark} themeMode={themeMode} setThemeMode={setThemeMode} />
            <NotesToRemember clientId={session.clientId} isCoach={false} onSeen={refreshUnreadNotes} />
          </>
        )}
        {tab === "package" && <YourPackageTab clientPackage={clientPackage} clientId={session.clientId} defaultName={session.clientName} />}
        {tab === "package" && fb?.feedback_requested && <ClientFeedbackCard clientId={session.clientId} clientName={session.clientName} response={fb.feedback_response} onDone={loadFeedback} />}
        {tab === "analysis" && <SleepAnalysis client={{ id: session.clientId, name: session.clientName }} isCoach={false} />}
        {tab === "progress" && <ProgressTab clientId={session.clientId} isCoach={false} />}
        {tab === "plan" && <SleepPlanEditor key={`plan-${reloadKeys.plan}`} clientId={session.clientId} isCoach={false} />}
        {tab === "toolbox" && <KnowledgeToolbox key={`toolbox-${reloadKeys.toolbox}`} clientId={session.clientId} isCoach={false} />}
        {tab === "resources" && <ClientResourcesViewer key={`resources-${reloadKeys.resources}`} clientId={session.clientId} newIds={updateAlerts.highlightResourceIds} />}
        {tab === "intake" && (
          <IntakeForm
            clientId={session.clientId}
            hasIntake={hasIntake}
            onComplete={() => { setHasIntake(true); setTab("diary"); }}
          />
        )}
      </div>
    </div>
  );
}

// ── INTAKE FORM (client-facing) ─────────────────────────────────────────────
function IntakeForm({ clientId, hasIntake, onComplete }) {
  const [responses, setResponses] = useState({});
  const [section, setSection] = useState(0);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [syncedMsg, setSyncedMsg] = useState(false);
  const saveTimerRef = useRef(null);
  // Two-device sync (same idea as the sleep diary): baseRef is what the
  // database held when this screen last synced. Saves send only the answers
  // changed on THIS device, and answers entered on the other device are pulled in.
  const baseRef = useRef(null);
  const busyRef = useRef(false);
  const epochRef = useRef(0);
  const saveQueueRef = useRef(Promise.resolve(true)); // saves run one at a time
  const skipColsRef = useRef(new Set());              // answers the database has no column for yet
  const responsesRef = useRef({});
  const [saveError, setSaveError] = useState("");
  const [saveDetail, setSaveDetail] = useState("");   // technical detail shown in small print, to help track down problems
  const failDetailRef = useRef("");
  const failKindRef = useRef("");                // "field" = the database refused a specific answer, otherwise a general/connection problem
  const saveFailText = () => failKindRef.current === "field"
    ? "One of your answers couldn't be saved just now, but the rest are saved. It's kept safe on this device and we'll keep trying."
    : "We couldn't save your latest answers just now. Please check your internet connection. Your answers are still on this screen and backed up on this device, and we'll keep trying.";
  const [submitError, setSubmitError] = useState("");
  const [loadError, setLoadError] = useState(false);
  const [loadTick, setLoadTick] = useState(0);
  const INTAKE_SYSTEM_KEYS = INTAKE_SYS_KEYS;
  responsesRef.current = responses;

  // A private backup of the answers on this device. If a save ever fails (poor
  // connection, a server hiccup) nothing typed is lost, and it's put back next time.
  const draftKey = `sfs_intake_draft_${clientId}`;
  const writeDraft = (r) => {
    try {
      const out = {};
      Object.keys(r).forEach((k) => { if (!INTAKE_SYS_KEYS.includes(k) && !intakeAnswerEmpty(r[k])) out[k] = r[k]; });
      localStorage.setItem(draftKey, JSON.stringify(out));
    } catch (e) { /* storage unavailable — fine */ }
  };
  const clearDraft = () => { try { localStorage.removeItem(draftKey); } catch (e) { /* ignore */ } };

  // Load existing responses on mount
  useEffect(() => {
    let cancelled = false;
    setLoadError(false);
    fetchIntakeRow(clientId).then(({ row, error }) => {
      if (cancelled) return;
      if (error) { setLoadError(true); return; } // never show a blank form we can't back up
      let start = row ? { ...row } : {};
      // Put back anything typed on this device that never made it to the database
      try {
        const draft = JSON.parse(localStorage.getItem(draftKey) || "null");
        if (draft && !(row && row.completed)) {
          Object.keys(draft).forEach((k) => {
            if (!INTAKE_SYS_KEYS.includes(k) && intakeAnswerEmpty(start[k]) && !intakeAnswerEmpty(draft[k])) start[k] = draft[k];
          });
        }
      } catch (e) { /* ignore */ }
      if (Object.keys(start).length) setResponses(start);
      baseRef.current = row ? JSON.parse(JSON.stringify(row)) : {};
      setLoaded(true);
    });
    return () => { cancelled = true; };
  }, [clientId, loadTick]);

  // Pick up answers entered on another device, without disturbing this one.
  useEffect(() => {
    if (!loaded) return undefined;
    let stopped = false;
    const refresh = async () => {
      if (stopped || busyRef.current) return;
      if (typeof document !== "undefined" && document.hidden) return;
      const epoch = epochRef.current;
      const { row: data } = await fetchIntakeRow(clientId);
      if (stopped || busyRef.current || epoch !== epochRef.current || !data || !baseRef.current) return;
      const base = baseRef.current;
      const keys = Object.keys(data).filter((k) => !INTAKE_SYSTEM_KEYS.includes(k));
      if (!keys.some((k) => !syncEq(data[k], base[k]))) return;
      baseRef.current = JSON.parse(JSON.stringify(data));
      setResponses((r) => {
        const out = { ...r };
        keys.forEach((k) => { if (syncEq(r[k], base[k])) out[k] = data[k]; });
        return out;
      });
      setSyncedMsg(true);
      setTimeout(() => setSyncedMsg(false), 4000);
    };
    const id = setInterval(refresh, 10000);
    const onVisible = () => { if (!document.hidden) refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    return () => {
      stopped = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
    };
  }, [loaded, clientId]);

  // Core save function — check if row exists then insert or update.
  // Saves are queued so two can never overlap (which could create a duplicate row),
  // and it resolves to true/false so callers can tell whether it really saved.
  const saveNow = (data, markCompleted = false) => {
    const run = async () => {
      busyRef.current = true;
      epochRef.current += 1;
      try {
        return await saveNowInner(data, markCompleted);
      } catch (e) {
        console.error("Intake save error:", e);
        return false;
      } finally {
        epochRef.current += 1;
        busyRef.current = false;
      }
    };
    const p = saveQueueRef.current.then(run, run);
    saveQueueRef.current = p;
    return p;
  };

  // "Could not find the 'x' column…" / 'column "x" … does not exist' → "x"
  const unknownColumnIn = (err) => {
    const msg = (err && err.message) || "";
    const m = msg.match(/'([^']+)' column of/) || msg.match(/column "([^"]+)"/);
    return m ? m[1] : null;
  };

  const saveNowInner = async (data, markCompleted) => {
    // Strip system fields
    const { id, client_id, created_at, updated_at, completed, ...allFields } = data;
    const fields = {};
    Object.keys(allFields).forEach((k) => { if (!skipColsRef.current.has(k)) fields[k] = allFields[k]; });

    // Check if a row already exists for this client (read the whole row so we
    // can see anything the other device has saved since this screen loaded)
    const found = await fetchIntakeRow(clientId);
    if (found.error) {
      console.error("Intake sync read error:", found.error);
      return false; // don't risk overwriting the latest answers blind
    }
    const existing = found.row ? { ...found.row, id: found.id } : null;

    // IMPORTANT: never downgrade completed from true to false
    // If already completed, keep it completed regardless of markCompleted param
    const completedValue = existing?.completed === true ? true : markCompleted;

    // Existing row: send only the answers changed on this device. New row: send everything.
    const base = baseRef.current || {};
    let toWrite = {};
    if (existing?.id) {
      Object.keys(fields).forEach((k) => { if (!syncEq(fields[k], base[k])) toWrite[k] = fields[k]; });
    } else {
      toWrite = { ...fields };
    }
    const nothingToWrite = existing?.id && Object.keys(toWrite).length === 0 && existing.completed === completedValue;

    let error = null;
    if (!nothingToWrite) {
      // If the database is missing a column for a newer question, set that one answer aside
      // (it stays backed up on this device) and save everything else, rather than failing it all.
      for (let attempt = 0; attempt < 8; attempt++) {
        const res = existing?.id
          ? await supabase.from("intake_responses").update({ ...toWrite, completed: completedValue }).eq("id", existing.id)
          : await supabase.from("intake_responses").insert({ ...toWrite, completed: completedValue, client_id: clientId });
        error = res.error;
        if (!error) break;
        const col = unknownColumnIn(error);
        if (col && col in toWrite) {
          console.warn(`Intake: database has no "${col}" column yet — saving the rest without it.`);
          skipColsRef.current.add(col);
          delete toWrite[col];
          continue;
        }
        break;
      }
    }
    failDetailRef.current = "";
    failKindRef.current = "";
    let rowId = existing?.id || null;
    const rejected = {};
    if (error && Object.keys(toWrite).length > 0) {
      // The bulk save was rejected. Try again one answer at a time, so a single answer the
      // database refuses can't hold back all the others (and we can say which one it is).
      console.warn("Intake bulk save failed, retrying one answer at a time:", error);
      if (!rowId) {
        const made = await supabase.from("intake_responses")
          .insert({ client_id: clientId, completed: false }).select("id").maybeSingle();
        if (made.data && made.data.id) rowId = made.data.id;
      }
      if (rowId) {
        const savedKeys = {};
        for (const k of Object.keys(toWrite)) {
          const one = await supabase.from("intake_responses").update({ [k]: toWrite[k] }).eq("id", rowId);
          if (one.error) rejected[k] = one.error.message || "rejected"; else savedKeys[k] = toWrite[k];
        }
        if (Object.keys(rejected).length === 0) {
          const fin = await supabase.from("intake_responses").update({ completed: completedValue }).eq("id", rowId);
          error = fin.error || null;
        } else {
          // keep what DID save, so it isn't sent again
          baseRef.current = { ...(existing || {}), ...(baseRef.current || {}), ...savedKeys, id: rowId };
          failDetailRef.current = Object.keys(rejected).map((k) => `${k}: ${rejected[k]}`).join("; ");
          // Connection trouble rejects everything with a network-style message; a refused answer has a database one
          failKindRef.current = Object.values(rejected).every((m) => /fetch|network|timeout|timed out|offline|load failed/i.test(String(m))) ? "other" : "field";
          console.error("Intake: the database rejected these answers:", rejected);
          return false;
        }
        if (!error) { toWrite = { ...toWrite }; }
      }
    }
    if (error) { failDetailRef.current = error.message || "save failed"; console.error("Intake save error:", error); return false; }

    // Remember what the database now holds, and pull in answers from the other
    // device for any question that hasn't been touched on this one.
    const nextBase = (existing?.id || rowId)
      ? { ...(existing || {}), ...toWrite, completed: completedValue }
      : { ...toWrite, completed: completedValue };
    baseRef.current = JSON.parse(JSON.stringify(nextBase));
    setResponses((r) => {
      const out = { ...r };
      let changedAny = false;
      Object.keys(nextBase).forEach((k) => {
        if (INTAKE_SYSTEM_KEYS.includes(k)) return;
        if (syncEq(r[k], data[k]) && !syncEq(r[k], nextBase[k])) { out[k] = nextBase[k]; changedAny = true; }
      });
      return changedAny ? out : r;
    });
    return true;
  };

  // Auto-save debounced 1000ms after each field change
  useEffect(() => {
    if (!loaded || Object.keys(responses).length === 0) return;
    writeDraft(responses); // instant private backup on this device
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSaving(true);
    saveTimerRef.current = setTimeout(async () => {
      const ok = await saveNow(responses, false);
      setSaving(false);
      if (ok) {
        setSaveError(""); setSaveDetail("");
        setSavedMsg(true);
        setTimeout(() => setSavedMsg(false), 2000);
      } else {
        setSavedMsg(false);
        setSaveDetail(failDetailRef.current);
        setSaveError(saveFailText());
      }
    }, 1000);
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); };
  }, [responses, loaded]);

  // While a save is failing, keep retrying quietly until it goes through
  useEffect(() => {
    if (!saveError) return undefined;
    const id = setInterval(async () => {
      const ok = await saveNow(responsesRef.current, false);
      if (ok) { setSaveError(""); setSaveDetail(""); setSavedMsg(true); setTimeout(() => setSavedMsg(false), 2000); }
      else setSaveDetail(failDetailRef.current);
    }, 8000);
    return () => clearInterval(id);
  }, [saveError]);

  const set = (key, val) => setResponses((r) => ({ ...r, [key]: val }));

  // Save immediately then move section
  const goToSection = async (next) => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSaving(true);
    const ok = await saveNow(responses, false);
    setSaving(false);
    if (!ok) { setSaveDetail(failDetailRef.current); setSaveError(saveFailText()); }
    setSection(next);
    window.scrollTo(0, 0);
  };

  const submit = async () => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSaving(true);
    setSubmitError("");
    const ok = await saveNow(responses, true);
    // Only tell the client it worked if it really did: confirm the saved copy is marked complete
    const verified = ok ? await fetchIntakeRow(clientId) : null;
    if (!ok || !verified || verified.error || !verified.completed) {
      setSaving(false);
      setSaveDetail(failDetailRef.current);
      setSubmitError(failKindRef.current === "field"
        ? "We couldn't submit your questionnaire because one of your answers couldn't be saved. Everything else is saved and this answer is kept safe on this device. Please let Chloé know so she can fix it, then tap Submit again."
        : "We couldn't submit your questionnaire just now. Your answers are safe: they're still on this screen and backed up on this device. Please check your internet connection and tap Submit again.");
      return;
    }
    clearDraft();
    // Send email notification
    try {
      const { data: clientData } = await supabase
        .from("clients").select("name").eq("id", clientId).maybeSingle();
      await supabase.functions.invoke("notify-intake", {
        body: { clientName: clientData?.name || "A client", clientId },
      });
    } catch (e) { console.error("Email notify error:", e); }

    // Auto-set package_start_date if intake + diary both complete and date not yet set
    try {
      const { data: clientRow } = await supabase
        .from("clients").select("package_start_date").eq("id", clientId).maybeSingle();
      if (!clientRow?.package_start_date) {
        const { count } = await supabase
          .from("sleep_diary").select("id", { count: "exact", head: true })
          .eq("client_id", clientId);
        if ((count || 0) >= 5) {
          await supabase.from("clients").update({ package_start_date: today() }).eq("id", clientId);
        }
      }
    } catch (e) { /* silent */ }

    setSaving(false);
    onComplete();
  };

  const currentSection = INTAKE_SECTIONS[section];
  const isLast = section === INTAKE_SECTIONS.length - 1;

  if (loadError && !loaded) return (
    <div style={{ ...gStyle.card, textAlign: "center", padding: 32 }}>
      <p style={{ color: C.dark, marginBottom: 14 }}>We couldn't load your questionnaire. Please check your internet connection and try again.</p>
      <button style={{ ...gStyle.btnPrimary, width: "auto" }} onClick={() => setLoadTick((t) => t + 1)}>Try again</button>
    </div>
  );
  if (!loaded) return <p style={{ color: C.muted, padding: 40 }}>Loading…</p>;

  return (
    <div>
      {/* Section progress */}
      <div style={{ display: "flex", gap: 4, marginBottom: 24 }}>
        {INTAKE_SECTIONS.map((s, i) => (
          <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= section ? C.terracotta : C.terracottaLight }} />
        ))}
      </div>
      <p style={{ fontSize: 12, color: C.muted, marginBottom: 4 }}>Section {section + 1} of {INTAKE_SECTIONS.length}</p>
      <h2 style={{ fontFamily: font.display, fontSize: 22, color: C.terracotta, margin: "0 0 20px" }}>{currentSection.title}</h2>

      {currentSection.fields.map((f) => (
        <div key={f.key} style={{ marginBottom: 16 }}>
          <label style={gStyle.label}>{f.label}</label>
          {f.type === "textarea" ? (
            <textarea
              style={{ ...gStyle.input, minHeight: 80, resize: "vertical" }}
              value={responses[f.key] || ""}
              onChange={(e) => set(f.key, e.target.value)}
            />
          ) : f.type === "select" ? (
            <select
              style={{ ...gStyle.input, cursor: "pointer" }}
              value={responses[f.key] || ""}
              onChange={(e) => set(f.key, e.target.value)}
            >
              <option value="">Select...</option>
              {f.options.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          ) : f.type === "multicheck" ? (
            <div style={{ border: `1px solid ${C.border}`, borderRadius: 8, padding: "12px 14px", background: C.white }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
                {f.options.map((o) => {
                  const vals = responses[f.key] ? responses[f.key].split(",").map(v => v.trim()) : [];
                  const checked = vals.includes(o);
                  return (
                    <label key={o} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13, color: C.dark }}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          const next = checked ? vals.filter(v => v !== o) : [...vals, o];
                          set(f.key, next.join(", "));
                        }}
                        style={{ accentColor: C.terracotta, width: 15, height: 15 }}
                      />
                      {o}
                    </label>
                  );
                })}
              </div>
              {f.otherKey !== undefined && (
                <div>
                  <label style={{ ...gStyle.label, marginTop: 4 }}>Other (please specify)</label>
                  <input
                    style={gStyle.input}
                    value={responses[f.otherKey] || ""}
                    placeholder="Anything else..."
                    onChange={(e) => set(f.otherKey, e.target.value)}
                  />
                </div>
              )}
            </div>
          ) : (
            <input
              type={f.type}
              style={gStyle.input}
              value={responses[f.key] || ""}
              onChange={(e) => set(f.key, e.target.value)}
            />
          )}
        </div>
      ))}

      {(submitError || saveError) && (
        <div role="alert" style={{
          background: C.warningLight, color: C.warning, border: `1px solid ${C.warning}`,
          borderRadius: 10, padding: "12px 14px", fontSize: 13, lineHeight: 1.5, marginBottom: 10,
        }}>
          ⚠️ {submitError || saveError}
          {saveDetail && (
            <div style={{ marginTop: 6, fontSize: 11, opacity: 0.8, wordBreak: "break-word" }}>Technical detail: {saveDetail}</div>
          )}
        </div>
      )}
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        {section > 0 && (
          <button style={{ ...gStyle.btnSecondary, flex: 1 }} onClick={() => goToSection(section - 1)} disabled={saving}>Back</button>
        )}
        {isLast ? (
          <button style={{ ...gStyle.btnPrimary, flex: 1 }} onClick={submit} disabled={saving}>
            {saving ? "Saving…" : "Submit Questionnaire"}
          </button>
        ) : (
          <button style={{ ...gStyle.btnPrimary, flex: 1 }} onClick={() => goToSection(section + 1)} disabled={saving}>
            {saving ? "Saving…" : "Next →"}
          </button>
        )}
      </div>
      <p style={{ textAlign: "center", fontSize: 12, color: (savedMsg || syncedMsg) ? C.success : C.muted, marginTop: 12 }}>
        {savedMsg ? "✓ Progress saved" : syncedMsg ? "↻ Updated with answers from another device" : saving ? "Saving…" : "Your answers are saved automatically"}
      </p>
      <p style={{ textAlign: "center", fontSize: 10, color: C.muted, opacity: 0.6, marginTop: 2 }}>App version: {APP_BUILD}</p>
    </div>
  );
}

// ── SLEEP DIARY ─────────────────────────────────────────────────────────────
const BOOKING_URL = "https://calendar.app.google/UJPyiq6md5VCxfuV6";
const CHECKIN_BOOKING_URL = "https://calendar.app.google/FucJD8hzzv7wdvZS9";
const DIARY_DAYS_REQUIRED = 5;
const CHECKIN_UNLOCK_DAYS = 7;
// Above these, a duration is far more likely to be an AM/PM slip than real.
const NAP_MAX_PLAUSIBLE_MINS = 240;    // 4h
const WAKING_MAX_PLAUSIBLE_MINS = 300; // 5h
// A nap / night waking that has been STARTED but not stopped: after this long we ask "is it still going?"
const RUNNING_ASK_MINS = 240; // 4h
const NIGHT_MAX_PLAUSIBLE_MINS = 840;  // 14h — flags a bed_time/wake_time pair that's likely an AM/PM slip

// ── FOUNDING FAMILY APP TESTING ──────────────────────────────────────────────
// Only shown to clients with is_app_tester = true on their client record.
// TODO: replace with your live Google Form URL once published.
const FEEDBACK_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSfMALaRdK_n1r7WlVgQ2bMedSjztOwu8YqNtxwZf_xzquz8_Q/viewform?usp=header";

// ── CONTACT COACH BUTTON ─────────────────────────────────────────────────────
const WHATSAPP_NUMBER = "61494730269"; // no + or spaces — required format for wa.me links
const COACH_EMAIL = "chloe@signsforsleep.com";

// ── Which "contact Chloé" buttons a client sees ─────────────────────────────────────────
//   Foundations ........ 💬 Message Chloé (WhatsApp), as before
//   Gentle Start ....... ✉️ Email Chloé, PLUS 💬 Message Chloé for the first week of their plan
//                        (7 days from when the sleep plan was FIRST shared, or until the date set
//                        in the client's settings under "Text support until")
//   No package yet ..... ✉️ Email Chloé, as before
//   Closed clients ..... neither: they get a note on their Your Package tab with message/email links
// The "Hi Chloé, this is [name]" greeting only prefills the FIRST time a client ever taps a
// button — tracked via clients.contact_button_used — since after that they're continuing an
// existing conversation and don't need to re-introduce themselves.
const TEXT_SUPPORT_DAYS = 7;
const endOfLocalDay = (ymd) => {
  const [y, m, d] = String(ymd).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d, 23, 59, 59, 999);
};

// When the sleep plan was first shared, plus any "text support until" date Chloé has set.
// First share = the earliest saved snapshot of the plan (the plan's own share date is
// overwritten every time she re-shares, which would restart the week).
async function loadTextSupportInfo(clientId) {
  let firstShareAt = null;
  const { data: plan } = await supabase.from("sleep_plans").select("id, shared_at").eq("client_id", clientId).maybeSingle();
  if (plan) {
    const { data: v } = await supabase.from("sleep_plan_versions").select("created_at")
      .eq("plan_id", plan.id).order("created_at", { ascending: true }).limit(1).maybeSingle();
    const times = [plan.shared_at, v && v.created_at].filter(Boolean).map((t) => new Date(t).getTime());
    if (times.length) firstShareAt = new Date(Math.min(...times)).toISOString();
  }
  let override = null;
  // separate query so a missing column can never affect anything else
  const { data: c, error } = await supabase.from("clients").select("text_support_until").eq("id", clientId).maybeSingle();
  if (!error && c && c.text_support_until) override = String(c.text_support_until).slice(0, 10);
  // support pauses (own query too, same reason). toMs null = still paused, counted up to right now
  const pauses = [];
  const { data: pc, error: pe } = await supabase.from("clients").select("support_paused_from, support_pause_log").eq("id", clientId).maybeSingle();
  if (!pe && pc) {
    (Array.isArray(pc.support_pause_log) ? pc.support_pause_log : []).forEach((e) => {
      if (e && e.from && e.to) pauses.push({ fromMs: startOfLocalDay(e.from).getTime(), toMs: startOfLocalDay(e.to).getTime() });
    });
    if (pc.support_paused_from) pauses.push({ fromMs: startOfLocalDay(pc.support_paused_from).getTime(), toMs: null });
  }
  pauses.sort((a, b) => a.fromMs - b.fromMs);
  return { firstShareAt, override, pauses };
}
// The text-support week is 7 days of ACTIVE support: any pause that overlaps it pushes the end
// out by the length of that pause (only the part after the plan was first shared counts, and a
// pause that starts after the week has ended changes nothing). Pauses are walked in date order
// so a long pause that carries the end further out is counted in full.
function textEndWithPauses(info, baseMs) {
  const startMs = info.firstShareAt ? new Date(info.firstShareAt).getTime() : -Infinity;
  const now = Date.now();
  let end = baseMs;
  let addedMs = 0;
  (info.pauses || []).forEach((p) => {
    const from = Math.max(p.fromMs, startMs);
    const to = p.toMs == null ? Math.max(p.fromMs, now) : p.toMs;
    if (to <= from || from >= end) return;
    end += to - from;
    addedMs += to - from;
  });
  return { endMs: end, addedDays: Math.round(addedMs / 86400000) };
}
const textSupportBase = (info) => info.override
  ? endOfLocalDay(info.override)
  : (info.firstShareAt ? new Date(new Date(info.firstShareAt).getTime() + TEXT_SUPPORT_DAYS * 86400000) : null);
const textSupportPausedDays = (info) => {
  const base = textSupportBase(info);
  return base ? textEndWithPauses(info, base.getTime()).addedDays : 0;
};
const textSupportEnd = (info) => {
  const base = textSupportBase(info);
  if (!base) return null;
  const { endMs, addedDays } = textEndWithPauses(info, base.getTime());
  return info.override ? endOfLocalDay(offsetDate(info.override, addedDays)) : new Date(endMs);
};
// Open until the end passes. If the plan hasn't been shared yet there's no end, so it's open.
const textSupportOpen = (info) => { const end = textSupportEnd(info); return !end || Date.now() <= end.getTime(); };

function useCoachContact(clientId, pkgRow, defaultName) {
  const [parentName, setParentName] = useState(null);
  const [alreadyUsed, setAlreadyUsed] = useState(false);
  const [info, setInfo] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [, setClock] = useState(0);
  const pkg = pkgRow ? (pkgRow.package || null) : null;

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const { row } = await fetchIntakeRow(clientId);
      const { data: clientRow } = await supabase.from("clients").select("contact_button_used").eq("id", clientId).maybeSingle();
      const textInfo = pkg === "gentle_start" ? await loadTextSupportInfo(clientId) : null;
      if (cancelled) return;
      if (row && row.parent_name) setParentName(row.parent_name);
      setAlreadyUsed(!!(clientRow && clientRow.contact_button_used));
      setInfo(textInfo);
      setLoaded(true);
    };
    load();
    // re-check when the app comes back into view (the week may have ended, or Chloé may have changed the date)
    const onVisible = () => { if (!document.hidden) { setClock((n) => n + 1); if (pkg === "gentle_start") loadTextSupportInfo(clientId).then((i) => { if (!cancelled) setInfo(i); }); } };
    document.addEventListener("visibilitychange", onVisible);
    return () => { cancelled = true; document.removeEventListener("visibilitychange", onVisible); };
  }, [clientId, pkg]);

  const closed = !!pkgRow && pkgRow.status === "closed";
  let showMessage = false, showEmail = false;
  if (pkgRow && loaded && !closed) {
    if (pkg === "foundations") showMessage = true;
    else if (pkg === "gentle_start") { showEmail = true; showMessage = info ? textSupportOpen(info) : true; }
    else showEmail = true;
  }
  const name = (parentName || defaultName || "").trim();
  const markUsed = () => {
    if (alreadyUsed) return;
    setAlreadyUsed(true);
    supabase.from("clients").update({ contact_button_used: true }).eq("id", clientId);
  };
  return {
    showMessage, showEmail, count: (showMessage ? 1 : 0) + (showEmail ? 1 : 0),
    greeting: !alreadyUsed && name ? `Hi Chloé, this is ${name}` : "", markUsed,
  };
}

const contactBtnStyle = {
  padding: "8px 16px", background: C.terracotta, color: C.white, borderRadius: 8,
  fontSize: 13, fontWeight: 600, fontFamily: font.body, textDecoration: "none",
  whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 6,
};
function ContactMessageButton({ contact }) {
  // api.whatsapp.com + same-tab (no target="_blank") is documented as more reliable than wa.me
  // at preserving the prefilled text through the mobile app handoff.
  const text = contact.greeting ? `&text=${encodeURIComponent(contact.greeting)}` : "";
  return (
    <a href={`https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}${text}`} onClick={contact.markUsed} style={contactBtnStyle}>
      💬 Message Chloé
    </a>
  );
}
function ContactEmailButton({ contact }) {
  // Built by hand with encodeURIComponent (not URLSearchParams): URLSearchParams encodes spaces as
  // "+", which mailto: links show literally. encodeURIComponent uses %20, which every mail client reads.
  const subject = encodeURIComponent("Weekly check-in email");
  const bodyParam = contact.greeting ? `&body=${encodeURIComponent(contact.greeting)}` : "";
  return (
    <a href={`mailto:${COACH_EMAIL}?subject=${subject}${bodyParam}`} onClick={contact.markUsed} style={contactBtnStyle}>
      ✉️ Email Chloé
    </a>
  );
}

// Shown on the Your Package tab once support has been closed (the client keeps the app for life)
function ClosedClientNote({ clientId, defaultName }) {
  const [name, setName] = useState((defaultName || "").trim());
  useEffect(() => {
    let cancelled = false;
    fetchIntakeRow(clientId).then(({ row }) => { if (!cancelled && row && row.parent_name) setName(row.parent_name.trim()); });
    return () => { cancelled = true; };
  }, [clientId]);
  const ask = "I'd love to chat about some extra sleep support.";
  const text = name ? `Hi Chloé, this is ${name}. ${ask}` : `Hi Chloé, ${ask}`;
  const linkStyle = { color: C.terracotta, fontWeight: 700, textDecoration: "underline" };
  return (
    <div style={{ fontSize: 14, color: C.dark, background: C.goldLight, borderRadius: 8, padding: "14px 16px", lineHeight: 1.65 }}>
      <p style={{ margin: "0 0 12px" }}>
        🧡 Our support period together has finished, and it's been a privilege to be part of your family's sleep journey.
        This app is yours to keep: your sleep diary, sleep plan, toolbox and resources will always be here whenever you need them.
      </p>
      <p style={{ margin: 0 }}>
        Sleep moves through seasons as little ones grow, so if you ever feel you need more support, the door is always open to chat
        about what that might look like. I'm always happy to offer a discount for returning clients, or put together a bespoke package
        to suit your needs. You're welcome to{" "}
        <a style={linkStyle} href={`https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(text)}`}>message</a>
        {" "}or{" "}
        <a style={linkStyle} href={`mailto:${COACH_EMAIL}?subject=${encodeURIComponent("Chatting about more sleep support")}&body=${encodeURIComponent(text)}`}>email</a>
        {" "}me to have a chat about what you need.
      </p>
    </div>
  );
}

const PACKAGES = {
  gentle_start:  { label: "Gentle Start",       weeks: 4, days: 28, calls: 0, price: "$425" },
  foundations:   { label: "Foundations of Sleep", weeks: 6, days: 42, calls: 6, price: "$695" },
};
const EXTENSION = { label: "Extension Week", days: 7, calls: 1, price: "$175" };

// Every nap / night waking carries a small invisible id so that two devices
// adding or editing entries on the same day can be merged item by item
// instead of one device overwriting the other's whole list.
const newItemId = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const emptyNap = () => ({ id: newItemId(), routine_start: "", start: "", end: "", how_fell_asleep: "", location: "", resettled: "", notes: "" });
const emptyWaking = () => ({ id: newItemId(), woke_at: "", back_asleep_at: "" });
// Rows saved before ids existed get stable, index-based ids (the same on every
// device) so two devices opening the same old day agree on which item is which.
const withItemIds = (list, prefix) => (list || []).map((x, i) => (x && x.id ? x : { ...x, id: `${prefix}${i}` }));

// ── Two-device sync ─────────────────────────────────────────────────────────
// A "3-way merge": base = what this screen last knew the database held,
// mine = what's on this screen now, theirs = what the database holds now.
// Anything this device changed wins; anything it didn't touch is taken from
// the database, so the other device's entries are never wiped.
const SYNC_SCALARS = [
  "wake_time", "wake_notes", "bed_time", "notes", "routine_start_time", "into_bed_time",
  "bedtime_how_fell_asleep", "night_wakings_count", "night_wakings_notes",
  "night_wakings_awake_mins", "night_wakings_mode", "daytime_notes",
  "exclude_from_analysis", "total_nap_mins", "night_sleep_mins", "total_sleep_24h",
];
const SYNC_DERIVED = ["total_nap_mins", "night_sleep_mins", "total_sleep_24h"];
const syncLeaf = (v) => {
  if (v === undefined || v === null || v === "") return "";
  if (typeof v === "number") return String(v);
  if (typeof v === "string" && /^\d{2}:\d{2}:\d{2}$/.test(v)) return v.slice(0, 5);
  return v;
};
const syncCanon = (v) => {
  if (Array.isArray(v)) return v.map(syncCanon);
  if (v && typeof v === "object") {
    const o = {};
    Object.keys(v).sort().forEach((k) => { o[k] = syncCanon(v[k]); });
    return o;
  }
  return syncLeaf(v);
};
const syncEq = (a, b) => JSON.stringify(syncCanon(a)) === JSON.stringify(syncCanon(b));

const normalizeDiaryRow = (data, withBlankNap) => ({
  ...data,
  naps: withItemIds(data.naps || (withBlankNap ? [emptyNap()] : []), "n"),
  night_wakings: withItemIds(data.night_wakings || [], "w"),
  night_wakings_mode: data.night_wakings_mode || "simple",
  tags: data.tags || [],
  exclude_from_analysis: data.exclude_from_analysis || false,
});

function mergeDiaryItem(base, mine, theirs) {
  const out = { ...theirs };
  const keys = new Set([...Object.keys(mine || {}), ...Object.keys(base || {}), ...Object.keys(theirs || {})]);
  keys.forEach((k) => {
    if (!syncEq(mine?.[k], base?.[k])) out[k] = mine[k];
    else if (theirs && k in theirs) out[k] = theirs[k];
  });
  return out;
}

function mergeDiaryList(baseList, mineList, theirsList) {
  const index = (l) => { const m = new Map(); (l || []).forEach((x) => { if (x && x.id) m.set(x.id, x); }); return m; };
  const b = index(baseList), m = index(mineList);
  const out = [];
  const used = new Set();
  (theirsList || []).forEach((t) => {
    if (!t || !t.id) { out.push(t); return; }
    used.add(t.id);
    const mi = m.get(t.id), bi = b.get(t.id);
    if (!mi) {
      // I don't have it: added on the other device (keep), or I deleted it
      // (drop it, unless the other device has edited it since — don't lose that).
      if (!bi || !syncEq(bi, t)) out.push(t);
    } else {
      out.push(mergeDiaryItem(bi || {}, mi, t));
    }
  });
  (mineList || []).forEach((mi) => {
    if (!mi || !mi.id) { out.push(mi); return; }
    if (used.has(mi.id)) return;
    const bi = b.get(mi.id);
    // Added here, or edited here after the other device deleted it: keep.
    if (!bi || !syncEq(bi, mi)) out.push(mi);
  });
  return out;
}

function mergeDiaryTags(base, mine, theirs) {
  const b = new Set(base || []), m = new Set(mine || []);
  const out = (theirs || []).filter((t) => !(b.has(t) && !m.has(t)));
  (mine || []).forEach((t) => { if (!b.has(t) && !out.includes(t)) out.push(t); });
  return out;
}

function mergeDiaryEntries(base, mine, theirs) {
  const out = { ...theirs };
  SYNC_SCALARS.forEach((k) => {
    if (!syncEq(mine[k], base[k])) out[k] = mine[k];
    else if (k in theirs) out[k] = theirs[k];
  });
  out.naps = mergeDiaryList(base.naps, mine.naps, theirs.naps);
  out.night_wakings = mergeDiaryList(base.night_wakings, mine.night_wakings, theirs.night_wakings);
  out.tags = mergeDiaryTags(base.tags, mine.tags, theirs.tags);
  // If the other device added a nap, put the naps back in time order
  // (blank, not-yet-started naps stay at the end).
  const seen = new Set([...(mine.naps || []), ...(base.naps || [])].map((n) => n && n.id));
  if ((theirs.naps || []).some((n) => n && n.id && !seen.has(n.id))) {
    const key = (n) => { const t = (n && n.start) || ""; return t.length === 4 ? "0" + t : t; };
    out.naps = out.naps.map((n, i) => [n, i]).sort(([a, i], [b2, j]) => {
      const ka = key(a), kb = key(b2);
      if (!ka && !kb) return i - j;
      if (!ka) return 1;
      if (!kb) return -1;
      return ka < kb ? -1 : ka > kb ? 1 : i - j;
    }).map(([n]) => n);
  }
  return out;
}

// True when two versions of a day hold the same information.
const diaryContentEq = (a, b, includeDerived) => {
  const pick = (e) => {
    const o = { naps: e.naps, night_wakings: e.night_wakings, tags: [...(e.tags || [])].sort() };
    SYNC_SCALARS.forEach((k) => { if (includeDerived || !SYNC_DERIVED.includes(k)) o[k] = e[k]; });
    return o;
  };
  return syncEq(pick(a), pick(b));
};
// Sums completed wake→back-asleep pairs to derive a count + total minutes awake.
// Used when a client chooses to log each night waking individually rather than
// entering a quick total — keeps night_wakings_count / night_wakings_awake_mins
// (used everywhere else in the app) populated the same way either method is used.
// A wake that has STARTED counts as a waking (it happened), but only wakes with a
// "back asleep" time add awake minutes (an unfinished one has no known length).
// `open` = how many wakes were started but never finished.
const calcDetailedWakings = (wakings) => {
  const started = (wakings || []).filter(w => w.woke_at);
  const complete = started.filter(w => w.back_asleep_at);
  const mins = complete.reduce((sum, w) => sum + Math.max(0, diffMins(parseTime(w.woke_at), parseTime(w.back_asleep_at))), 0);
  return { count: started.length, open: started.length - complete.length, mins };
};
// Awake time that actually falls INSIDE the night: from "Time went to sleep" to the next
// morning's wake time. A wake that runs past the morning wake time (e.g. started at 6am but only
// stopped at 9:45pm) is cut off at the wake time, and one that starts outside the night isn't
// counted at all, so a forgotten "back asleep" time can no longer wipe out the whole night.
// Wakes with no "back asleep" time still add nothing (as before). When the night's window isn't
// known yet (no bedtime or no next-morning wake time) this falls back to the plain total.
// Returns index lists (into `wakings`) for open / overran / outside so the diary can flag them.
const calcNightAwake = (wakings, bedTime, nextWakeTime) => {
  const list = Array.isArray(wakings) ? wakings : [];
  const bed = parseTime(bedTime ? String(bedTime).slice(0, 5) : null);
  const wake = parseTime(nextWakeTime ? String(nextWakeTime).slice(0, 5) : null);
  const out = { mins: 0, windowKnown: false, nightLen: null, open: [], overran: [], outside: [] };
  if (bed === null || wake === null) {
    out.mins = calcDetailedWakings(list).mins;
    return out;
  }
  let nightLen = diffMins(bed, wake);
  if (nightLen === 0) nightLen = 1440;
  out.windowKnown = true;
  out.nightLen = nightLen;
  list.forEach((w, idx) => {
    if (!w || !w.woke_at) return;
    const startOff = diffMins(bed, parseTime(w.woke_at));
    if (startOff >= nightLen) { out.outside.push(idx); return; }      // starts after the morning wake (or before bedtime)
    if (!w.back_asleep_at) { out.open.push(idx); return; }            // never stopped: adds no awake time
    const dur = Math.max(0, diffMins(parseTime(w.woke_at), parseTime(w.back_asleep_at)));
    if (startOff + dur > nightLen) out.overran.push(idx);
    out.mins += Math.min(startOff + dur, nightLen) - startOff;
  });
  return out;
};
// Night sleep for one night, from that day's row and the NEXT morning's wake time:
// "Time went to sleep" -> wake time, minus awake time inside the night. Never uses "Time into bed".
// Returns null for night when it can't be worked out (so a missing value is never saved as 0).
const nightFigures = (row, nextWakeTime) => {
  const raw = calcNightSleep(row.bed_time, nextWakeTime);
  const awake = row.night_wakings_mode === "detailed"
    ? calcNightAwake(row.night_wakings, row.bed_time, nextWakeTime).mins
    : (parseInt(row.night_wakings_awake_mins) || 0);
  const night = raw !== null && raw - awake > 0 ? raw - awake : null;
  return { awake, night, total: (row.total_nap_mins || 0) + (night || 0) };
};
const emptyEntry = () => ({
  wake_time: "", wake_notes: "", bed_time: "", notes: "",
  routine_start_time: "", into_bed_time: "", asleep_time: "",
  bedtime_how_fell_asleep: "",
  night_wakings_count: "", night_wakings_notes: "", night_wakings_awake_mins: "",
  night_wakings_mode: "simple", night_wakings: [],
  daytime_notes: "",
  naps: [emptyNap()],
  tags: [],
  exclude_from_analysis: false,
});

// Context tags for a diary day — explains an otherwise-confusing rough night
// (teething, a bug, being away from home) so it doesn't just look like an
// unexplained regression, and doubles as a quick way to spot which days are
// worth excluding from the Analysis tab's averages.
const DIARY_TAGS = [
  { key: "illness",      label: "Unwell",         emoji: "🤒" },
  { key: "teething",     label: "Teething",       emoji: "🦷" },
  { key: "travel",       label: "Travel/away",    emoji: "✈️" },
  { key: "growth_spurt", label: "Growth spurt",   emoji: "📈" },
  { key: "vaccination",  label: "Vaccination",    emoji: "💉" },
  { key: "other",        label: "Other unusual day", emoji: "❓" },
];

// Turns a client's diary history into ranked "most used first" suggestion
// lists per question, so a repeat answer (e.g. "fed to sleep", "cot") is one
// tap instead of retyped every day. "How did they fall asleep?" is asked in
// both the nap and bedtime sections, so those two share one pool — same
// question, more data, more useful suggestions either place it's asked.
const buildSuggestionPools = (rows) => {
  const counts = {
    howFellAsleep: new Map(), location: new Map(), resettled: new Map(),
    napNotes: new Map(), daytimeNotes: new Map(), nightWakingNotes: new Map(), generalNotes: new Map(),
  };
  const bump = (map, raw) => {
    const v = (raw || "").trim();
    if (!v) return;
    map.set(v, (map.get(v) || 0) + 1);
  };
  (rows || []).forEach((row) => {
    (row.naps || []).forEach((n) => {
      bump(counts.howFellAsleep, n.how_fell_asleep);
      bump(counts.location, n.location);
      bump(counts.resettled, n.resettled);
      bump(counts.napNotes, n.notes);
    });
    bump(counts.howFellAsleep, row.bedtime_how_fell_asleep);
    bump(counts.daytimeNotes, row.daytime_notes);
    bump(counts.nightWakingNotes, row.night_wakings_notes);
    bump(counts.generalNotes, row.notes);
  });
  const ranked = (map) => [...map.entries()].sort((a, b) => b[1] - a[1]).map(([v]) => v).slice(0, 8);
  return {
    howFellAsleep: ranked(counts.howFellAsleep),
    location: ranked(counts.location),
    resettled: ranked(counts.resettled),
    napNotes: ranked(counts.napNotes),
    daytimeNotes: ranked(counts.daytimeNotes),
    nightWakingNotes: ranked(counts.nightWakingNotes),
    generalNotes: ranked(counts.generalNotes),
  };
};
const emptySuggestionPools = {
  howFellAsleep: [], location: [], resettled: [],
  napNotes: [], daytimeNotes: [], nightWakingNotes: [], generalNotes: [],
};

// A plain textarea/input with a dropdown of the client's own previously
// typed answers for this exact question. Opens on focus, narrows as they
// type, one tap fills the field. onMouseDown (not onClick) on the option is
// what lets a tap register before the field's onBlur closes the dropdown.
function SuggestField({ value, onChange, suggestions = [], placeholder, disabled, minHeight = 56, multiline = true, dark = false }) {
  const p = dark ? DARK_PICKER : LIGHT_PICKER;
  const [open, setOpen] = useState(false);
  const current = (value || "").trim().toLowerCase();
  const filtered = (suggestions || [])
    .filter((s) => s.toLowerCase() !== current)
    .filter((s) => !current || s.toLowerCase().includes(current))
    .slice(0, 6);
  const Field = multiline ? "textarea" : "input";

  return (
    <div style={{ position: "relative" }}>
      <Field
        style={{ ...gStyle.input, background: p.bg, color: p.text, borderColor: p.border, ...(multiline ? { minHeight, resize: "vertical" } : {}) }}
        value={value || ""}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      />
      {open && !disabled && filtered.length > 0 && (
        <div style={{
          position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 50,
          background: p.bg, border: `1px solid ${p.borderStrong}`,
          borderRadius: 10, boxShadow: `0 8px 24px ${p.shadowSoft}`,
          padding: 6, maxHeight: 190, overflowY: "auto", boxSizing: "border-box",
        }}>
          {filtered.map((s, i) => (
            <button
              key={i}
              type="button"
              onMouseDown={(e) => { e.preventDefault(); onChange(s); setOpen(false); }}
              style={{
                display: "block", width: "100%", textAlign: "left",
                padding: "8px 10px", borderRadius: 7, border: "none",
                background: "transparent", color: p.text,
                fontSize: 13, fontFamily: font.body, cursor: "pointer",
              }}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Night mode for the Sleep Diary — the one screen actually used at 2am, so
// it's the only part of the app that gets a dark theme (see DARK_C/DARK_PICKER
// above). "auto" tries to detect whether it's currently after sunset via
// geolocation + the free sunrise-sunset.org API, cached per-day in
// localStorage so it's one lookup per day, not one per render; if geolocation
// is denied/unavailable or the request fails it falls back to a plain
// local-time heuristic (7pm–7am reads as night). A manual toggle can force
// it either way regardless of the time of day, and "reset to auto" clears
// the override.
// "Notes to remember to ask Chloé" — a running list a parent can jot into
// any time something occurs to them, so it isn't lost by the time their next
// check-in or call comes around. Deliberately NOT the "Message/Email Chloé"
// button (ContactCoachButton above) — this doesn't send anything, it's just
// a shared shortlist both sides can see and tick off once it's been
// discussed. Coach can add to it too (e.g. "ask about X at our next call").
// Needs a `client_notes` table in Supabase — see the SQL Chloé was given.
// Little bell badge: how many notes from the OTHER side haven't been opened yet.
// "Seen" is stored per side on the client's row (coach_notes_seen_at /
// client_notes_seen_at), so it's shared across both parents' devices and a
// note only counts as new until that side opens the Notes card.
function useUnreadNotes(clientId, forCoach) {
  const [count, setCount] = useState(0);
  const refresh = useCallback(async () => {
    if (!clientId) return;
    const seenCol = forCoach ? "coach_notes_seen_at" : "client_notes_seen_at";
    const { data: row, error } = await supabase.from("clients").select(seenCol).eq("id", clientId).maybeSingle();
    if (error || !row || !row[seenCol]) { setCount(0); return; }
    const { count: n, error: countErr } = await supabase.from("client_notes")
      .select("id", { count: "exact", head: true })
      .eq("client_id", clientId).eq("author", forCoach ? "client" : "coach")
      .gt("created_at", row[seenCol]);
    setCount(countErr ? 0 : (n || 0));
  }, [clientId, forCoach]);
  useEffect(() => {
    refresh();
    const id = setInterval(() => { if (!document.hidden) refresh(); }, 30000);
    const onVisible = () => { if (!document.hidden) refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", onVisible); };
  }, [refresh]);
  return [count, refresh];
}

// Small round badge used beside tab labels.
function NoteBell({ count, style }) {
  if (!count) return null;
  return (
    <span title={`${count} new note${count === 1 ? "" : "s"}`} style={{
      display: "inline-flex", alignItems: "center", gap: 3, marginLeft: 6, padding: "1px 7px",
      borderRadius: 10, background: C.terracotta, color: C.white, fontSize: 11, fontWeight: 700,
      lineHeight: 1.5, verticalAlign: "middle", ...style,
    }}>🔔 {count}</span>
  );
}

// "New" / "Updated" bell on the client's Sleep Plan and Toolbox tabs.
// The alert time is when Chloé last shared or revised the item; "seen" is the
// alert time the client had last opened the tab for. Both are Chloé-side
// timestamps, so a device's clock can't make an alert wrongly appear or vanish,
// and it's stored on the client's row so both parents' devices stay in step.
const laterOf = (a, b) => (a && b ? (new Date(a) > new Date(b) ? a : b) : (a || b || null));
const isAfter = (a, b) => !!a && (!b || new Date(a) > new Date(b));

function useClientUpdateAlerts(clientId) {
  const [info, setInfo] = useState({ ready: false });

  const load = useCallback(async () => {
    const [c, p, t] = await Promise.all([
      supabase.from("clients").select("plan_seen_at, toolbox_seen_at").eq("id", clientId).maybeSingle(),
      supabase.from("sleep_plans").select("id, shared, shared_at").eq("client_id", clientId).maybeSingle(),
      supabase.from("knowledge_toolboxes").select("shared, shared_at, updated_at").eq("client_id", clientId).maybeSingle(),
    ]);
    const plan = p.data && p.data.shared ? p.data : null;
    const toolbox = t.data && t.data.shared ? t.data : null;
    // Every save of a shared plan (and every share) stores a dated snapshot for the
    // plan's History, so the newest snapshot is the "last revised" time. If history
    // can't be read, fall back to the time it was shared.
    let planVersionAt = null;
    if (plan) {
      const v = await supabase.from("sleep_plan_versions").select("created_at")
        .eq("plan_id", plan.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
      planVersionAt = v.data ? v.data.created_at : null;
    }
    // Resources: everything this client can currently access (included by their
    // package / "All clients" / granted to them) that they haven't seen yet.
    // "Seen" is a list of resource ids kept on the client's row, so it catches new
    // uploads, access changes, package changes and individual grants alike.
    // (Separate queries, so a problem here can never switch off the other alerts.)
    let resourcesReady = false, accessibleResourceIds = [], newResourceIds = [];
    const [rc, rl, rg] = await Promise.all([
      supabase.from("clients").select("package, resources_seen").eq("id", clientId).maybeSingle(),
      supabase.from("resource_library").select("id, default_access"),
      supabase.from("client_resource_grants").select("resource_id").eq("client_id", clientId),
    ]);
    if (!rc.error && rc.data && !rl.error && !rg.error) {
      resourcesReady = true;
      const pkg = rc.data.package || null;
      const granted = new Set((rg.data || []).map((g) => String(g.resource_id)));
      accessibleResourceIds = (rl.data || [])
        .filter((r) => resourceIncludedByDefault(r, pkg) || granted.has(String(r.id)))
        .map((r) => r.id);
      if (!Array.isArray(rc.data.resources_seen)) {
        // First time we've looked: treat everything they can already see as seen
        await supabase.from("clients").update({ resources_seen: accessibleResourceIds }).eq("id", clientId);
      } else {
        const seen = new Set(rc.data.resources_seen.map(String));
        newResourceIds = accessibleResourceIds.filter((id) => !seen.has(String(id)));
      }
    }
    return {
      ready: !c.error && !!c.data,
      resourcesReady, accessibleResourceIds, newResourceIds,
      planAt: plan ? (planVersionAt || plan.shared_at || null) : null,
      planSharedAt: plan ? plan.shared_at : null,
      planSeen: c.data ? c.data.plan_seen_at : null,
      toolboxAt: toolbox ? laterOf(toolbox.shared_at, toolbox.updated_at) : null,
      toolboxSharedAt: toolbox ? toolbox.shared_at : null,
      toolboxSeen: c.data ? c.data.toolbox_seen_at : null,
    };
  }, [clientId]);

  const refresh = useCallback(async () => { if (clientId) setInfo(await load()); }, [clientId, load]);

  useEffect(() => {
    refresh();
    const id = setInterval(() => { if (!document.hidden) refresh(); }, 15000);
    const onVisible = () => { if (!document.hidden) refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", onVisible); };
  }, [refresh]);

  // Resource ids to outline in gold while the client is looking at the Resources tab
  const [highlightResourceIds, setHighlightResourceIds] = useState([]);

  // Opening the tab = seeing it: record the alert time the client has now caught up with
  // (for Resources: the list of resources they can now see). keepExisting=true is used when
  // tapping the already-open tab to pull in extras without dropping earlier outlines.
  const markSeen = useCallback(async (which, keepExisting = false) => {
    const fresh = await load();
    if (which === "resources") {
      if (!fresh.resourcesReady) return;
      setHighlightResourceIds((prev) => keepExisting
        ? Array.from(new Set([...prev, ...fresh.newResourceIds]))
        : fresh.newResourceIds);
      setInfo({ ...fresh, newResourceIds: [] });
      await supabase.from("clients").update({ resources_seen: fresh.accessibleResourceIds }).eq("id", clientId);
      return;
    }
    if (!fresh.ready) return;
    const at = which === "plan" ? fresh.planAt : fresh.toolboxAt;
    if (!at) return;
    const seenKey = which === "plan" ? "planSeen" : "toolboxSeen";
    setInfo({ ...fresh, [seenKey]: at });
    await supabase.from("clients").update({ [which === "plan" ? "plan_seen_at" : "toolbox_seen_at"]: at }).eq("id", clientId);
  }, [clientId, load]);

  const kindFor = (at, sharedAt, seen) => {
    if (!info.ready || !isAfter(at, seen)) return null;
    // "New" = shared clearly after they last opened the tab (2 min allowance for clock differences)
    const sharedSince = sharedAt && (!seen || new Date(sharedAt) - new Date(seen) > 120000);
    return sharedSince ? "New" : "Updated";
  };
  return {
    planKind: kindFor(info.planAt, info.planSharedAt, info.planSeen),
    toolboxKind: kindFor(info.toolboxAt, info.toolboxSharedAt, info.toolboxSeen),
    resourcesKind: info.newResourceIds && info.newResourceIds.length ? `${info.newResourceIds.length} New` : null,
    highlightResourceIds,
    markSeen,
    refresh,
  };
}

function UpdateBell({ kind }) {
  if (!kind) return null;
  return (
    <span title={kind === "Paused" ? "Your support is paused: open this tab for details" : kind === "Feedback" ? "Chloé would love your feedback" : kind === "Updated" ? "Chloé has updated this" : "Chloé has shared something new with you"} style={{
      display: "inline-flex", alignItems: "center", gap: 3, marginLeft: 6, padding: "1px 7px",
      borderRadius: 10, background: C.terracotta, color: C.white, fontSize: 11, fontWeight: 700,
      lineHeight: 1.5, verticalAlign: "middle",
    }}>🔔 {kind}</span>
  );
}

function NotesToRemember({ clientId, isCoach, onSeen }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState(false);
  const [seenAt, setSeenAt] = useState(null);
  const [highlight, setHighlight] = useState([]); // ids of notes flagged "New" while this card is open
  const otherAuthor = isCoach ? "client" : "coach";
  const seenCol = isCoach ? "coach_notes_seen_at" : "client_notes_seen_at";

  const load = async () => {
    const [notesRes, seenRes] = await Promise.all([
      supabase.from("client_notes").select("*").eq("client_id", clientId).order("created_at", { ascending: false }),
      supabase.from("clients").select(seenCol).eq("id", clientId).maybeSingle(),
    ]);
    if (!notesRes.error) setNotes(notesRes.data || []);
    if (!seenRes.error && seenRes.data) setSeenAt(seenRes.data[seenCol] || null);
    setLoading(false);
  };
  useEffect(() => {
    load();
    // pick up notes added by the other side without needing a reload
    const id = setInterval(() => { if (!document.hidden) load(); }, 20000);
    const onVisible = () => { if (!document.hidden) load(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", onVisible); };
  }, [clientId]);

  const unread = notes.filter((n) => n.author === otherAuthor && seenAt && n.created_at > seenAt);

  const markSeen = async (list) => {
    const newest = list.reduce((m, n) => (n.created_at > m ? n.created_at : m), "");
    if (!newest) return;
    setSeenAt(newest);
    await supabase.from("clients").update({ [seenCol]: newest }).eq("id", clientId);
    if (onSeen) onSeen();
  };

  // Opening the card (or having it open when a new note arrives) counts as seeing the notes
  useEffect(() => {
    if (!open || loading || unread.length === 0) return;
    setHighlight((h) => Array.from(new Set([...h, ...unread.map((n) => n.id)])));
    markSeen(unread);
  }, [open, loading, notes, seenAt]);

  const addNote = async () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    const { data } = await supabase.from("client_notes")
      .insert({ client_id: clientId, text, author: isCoach ? "coach" : "client", resolved: false })
      .select().maybeSingle();
    if (data) setNotes(prev => [data, ...prev]);
  };

  const toggleResolved = async (note) => {
    setNotes(prev => prev.map(n => n.id === note.id ? { ...n, resolved: !n.resolved } : n));
    await supabase.from("client_notes").update({ resolved: !note.resolved }).eq("id", note.id);
  };

  const removeNote = async (id) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    await supabase.from("client_notes").delete().eq("id", id);
  };

  if (loading) return null;
  const openCount = notes.filter(n => !n.resolved).length;
  const authorLabel = (n) => (n.author === "coach" ? (isCoach ? "You" : "From Chloé") : (isCoach ? "From client" : "You"));

  return (
    <div style={{ ...gStyle.card, marginTop: 20 }}>
      <button onClick={() => setOpen(o => !o)} style={{
        width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center",
        background: "none", border: "none", cursor: "pointer", padding: 0, fontFamily: font.body,
      }}>
        <span style={{ fontFamily: font.display, fontSize: 16, color: C.terracotta, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          📝 {isCoach ? "Notes to remember (from client)" : "Notes to remember to ask Chloé"}
          {openCount > 0 && <span style={gStyle.tag(C.white, C.terracotta)}>{openCount}</span>}
          {!open && unread.length > 0 && <span style={gStyle.tag(C.white, C.gold)}>🔔 {unread.length} new</span>}
        </span>
        <span style={{ color: C.gold, fontSize: 12 }}>{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div style={{ marginTop: 14 }}>
          <p style={{ fontSize: 12, color: C.muted, marginBottom: 10 }}>
            {isCoach
              ? "Things this client has jotted down to remember to ask you — and a place to leave a note back for them."
              : "Jot down anything you want to remember to mention or ask Chloé — she'll see this before your next check-in or call."}
          </p>
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <input
              style={gStyle.input}
              value={draft}
              placeholder={isCoach ? "Add a note for the client to see…" : "e.g. ask about the 4pm nap…"}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") addNote(); }}
            />
            <button onClick={addNote} style={{ ...gStyle.btnPrimary, width: "auto", padding: "10px 18px", flexShrink: 0 }}>Add</button>
          </div>
          {notes.length === 0 ? (
            <p style={{ fontSize: 13, color: C.muted }}>No notes yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {notes.map((n) => (
                <div key={n.id} style={{
                  display: "flex", alignItems: "flex-start", gap: 10,
                  padding: "10px 12px", borderRadius: 8,
                  background: n.resolved ? C.cream : C.terracottaLight,
                  opacity: n.resolved ? 0.6 : 1,
                  boxShadow: highlight.includes(n.id) ? `0 0 0 1.5px ${C.gold}` : "none",
                }}>
                  <input type="checkbox" checked={!!n.resolved} onChange={() => toggleResolved(n)} style={{ marginTop: 3 }} />
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: 13, color: C.dark, textDecoration: n.resolved ? "line-through" : "none" }}>{n.text}</p>
                    <p style={{ margin: "4px 0 0", fontSize: 10, color: C.muted }}>
                      {authorLabel(n)} · {new Date(n.created_at).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}
                      {highlight.includes(n.id) && <span style={{ ...gStyle.tag(C.white, C.gold), marginLeft: 6 }}>New</span>}
                    </p>
                  </div>
                  <button onClick={() => removeNote(n.id)} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 14 }}>×</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function useDiaryNightMode() {
  const [mode, setMode] = useState(() => {
    try { return localStorage.getItem("sfs_diary_theme") || "auto"; } catch (e) { return "auto"; }
  });
  const [autoIsNight, setAutoIsNight] = useState(() => {
    const h = new Date().getHours();
    return h >= 19 || h < 7;
  });

  useEffect(() => {
    try { localStorage.setItem("sfs_diary_theme", mode); } catch (e) { /* private browsing etc — just won't persist */ }
  }, [mode]);

  useEffect(() => {
    if (mode !== "auto") return;
    let cancelled = false;
    const applyHeuristic = () => {
      const h = new Date().getHours();
      if (!cancelled) setAutoIsNight(h >= 19 || h < 7);
    };
    const cacheKey = "sfs_sunset_cache";
    const todayStr = new Date().toDateString();
    const checkAgainstSunset = (sunsetIso, sunriseIso) => {
      const now = new Date();
      if (!cancelled) setAutoIsNight(now >= new Date(sunsetIso) || now < new Date(sunriseIso));
    };
    const readCache = () => {
      try { return JSON.parse(localStorage.getItem(cacheKey) || "null"); } catch (e) { return null; }
    };
    const cached = readCache();
    if (cached && cached.date === todayStr) {
      checkAgainstSunset(cached.sunset, cached.sunrise);
    } else if (!navigator.geolocation) {
      applyHeuristic();
    } else {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          fetch(`https://api.sunrise-sunset.org/json?lat=${latitude}&lng=${longitude}&formatted=0`)
            .then((r) => r.json())
            .then((data) => {
              if (cancelled || data?.status !== "OK") { if (!cancelled) applyHeuristic(); return; }
              try {
                localStorage.setItem(cacheKey, JSON.stringify({ date: todayStr, sunset: data.results.sunset, sunrise: data.results.sunrise }));
              } catch (e) { /* ignore */ }
              checkAgainstSunset(data.results.sunset, data.results.sunrise);
            })
            .catch(() => { if (!cancelled) applyHeuristic(); });
        },
        () => { if (!cancelled) applyHeuristic(); }, // permission denied/unavailable — fall back quietly
        { timeout: 8000 }
      );
    }
    // Re-check every 15 min so sunset/sunrise crossing over doesn't need a page reload.
    const id = setInterval(() => {
      const c = readCache();
      if (c && c.date === new Date().toDateString()) checkAgainstSunset(c.sunset, c.sunrise);
      else applyHeuristic();
    }, 15 * 60 * 1000);
    return () => { cancelled = true; clearInterval(id); };
  }, [mode]);

  const isDark = mode === "dark" || (mode === "auto" && autoIsNight);
  return [isDark, mode, setMode];
}

// isDark/themeMode/setThemeMode are lifted up to and owned by the parent
// screen (ClientApp / ClientDetail), not this component — the parent also
// needs isDark to theme its header and tab bar so the whole screen goes
// dark together, not just this card.
// ── Quick "log a win / milestone / rough patch" card at the bottom of a diary day ─────────
// Writes to the same progress_entries table the Progress tab uses, so whatever is logged here
// shows up in Progress straight away, and the client never has to leave the diary. The entry is
// dated to the diary day being viewed (so a note about last night, added this morning from
// yesterday's page, sits on the right day in the Progress timeline).
const QUICK_LOG_HINTS = {
  win: "e.g. slept through until 5:30!",
  milestone: "e.g. first nap in the cot",
  rough_patch: "e.g. teething, up every hour",
};
function DiaryQuickLog({ clientId, date, isCoach, T, night }) {
  // (worked out here, not at the top of the file: PROGRESS_TAGS is declared further down)
  const quickTags = PROGRESS_TAGS.filter((t) => t.key !== "note");
  const [entries, setEntries] = useState([]);
  const [tag, setTag] = useState("");
  const [typed, setTyped] = useState(null); // null = the client hasn't edited the note, so show the automatic summary
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  // For a Win or Rough patch the note starts pre-filled from the night, e.g.
  // "10 wakes (2h 10m awake) · teething, fed to sleep", built from the wakes logged and the day's
  // General notes. It stays editable, and keeps updating until the client types in the box.
  const auto = (() => {
    if (!night || (tag !== "win" && tag !== "rough_patch")) return "";
    const parts = [];
    if (night.count !== null) {
      parts.push(night.count === 0
        ? "no night wakes"
        : `${night.count} wake${night.count !== 1 ? "s" : ""}${night.awakeMins > 0 ? ` (${fmtDuration(night.awakeMins)} awake)` : ""}`);
    }
    if (night.notes) parts.push(night.notes);
    return parts.join(" · ");
  })();
  const noteValue = typed !== null ? typed : auto;

  const load = useCallback(async () => {
    const [y, m, d] = date.split("-").map(Number);
    const from = new Date(y, m - 1, d, 0, 0, 0, 0).toISOString();
    const to = new Date(y, m - 1, d + 1, 0, 0, 0, 0).toISOString();
    const { data } = await supabase.from("progress_entries").select("*")
      .eq("client_id", clientId).gte("created_at", from).lt("created_at", to)
      .order("created_at", { ascending: false });
    setEntries(data || []);
  }, [clientId, date]);
  useEffect(() => { setTag(""); setTyped(null); setMsg(""); load(); }, [load]);

  const add = async () => {
    if (!tag || saving) return;
    setSaving(true); setMsg("");
    const row = { client_id: clientId, author: "client", tag, note: noteValue.trim() || null };
    if (date !== today()) {
      const [y, m, d] = date.split("-").map(Number);
      row.created_at = new Date(y, m - 1, d, 12, 0, 0).toISOString();
    }
    const { error } = await supabase.from("progress_entries").insert(row);
    setSaving(false);
    if (error) { setMsg("error"); return; }
    setTag(""); setTyped(null); setMsg("added");
    setTimeout(() => setMsg((cur) => (cur === "added" ? "" : cur)), 4000);
    load();
  };
  const remove = async (entry) => {
    await supabase.from("progress_entries").delete().eq("id", entry.id);
    load();
  };

  if (isCoach && entries.length === 0) return null;
  const tagOf = (k) => PROGRESS_TAGS.find((t) => t.key === k) || PROGRESS_TAGS[3];
  return (
    <div style={{ background: T.white, border: `1px solid ${T.border}`, borderRadius: 12, padding: "14px 18px", marginBottom: 20 }}>
      <div style={{ fontWeight: 700, fontSize: 13, color: T.dark }}>
        {isCoach ? "🎉 Progress logged on this day" : "⭐ Log a win, milestone or rough patch"}
      </div>
      {!isCoach && (
        <>
          <div style={{ fontSize: 11, color: T.muted, marginTop: 2, marginBottom: 10 }}>
            Adds it to your Progress tab. No need to leave the diary.
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            {quickTags.map((t) => (
              <button key={t.key} type="button" onClick={() => setTag(tag === t.key ? "" : t.key)} style={{
                padding: "7px 14px", borderRadius: 20, cursor: "pointer", fontFamily: font.body, fontSize: 13, fontWeight: 600,
                border: `1.5px solid ${t.color}`, background: tag === t.key ? t.color : "transparent",
                color: tag === t.key ? "#FFFFFF" : t.color,
              }}>
                {t.emoji} {t.label}
              </button>
            ))}
          </div>
          {tag && (
            <div style={{ display: "flex", gap: 8 }}>
              <textarea
                rows={2}
                style={{ ...gStyle.input, flex: 1, minHeight: 56, resize: "vertical", lineHeight: 1.5, background: T.white, borderColor: T.border, color: T.dark }}
                placeholder={QUICK_LOG_HINTS[tag]}
                value={noteValue}
                onChange={(e) => setTyped(e.target.value)}
              />
              <button type="button" style={{ ...gStyle.btnPrimary, width: "auto", flexShrink: 0 }} onClick={add} disabled={saving}>
                {saving ? "Adding…" : "+ Add"}
              </button>
            </div>
          )}
          {msg === "added" && <p style={{ fontSize: 12, color: T.success, margin: "8px 0 0" }}>✓ Added to your Progress tab</p>}
          {msg === "error" && <p style={{ fontSize: 12, color: T.danger, margin: "8px 0 0" }}>Sorry, that didn't save. Please try again.</p>}
        </>
      )}
      {entries.length > 0 && (
        <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 6 }}>
          {entries.map((e) => {
            const t = tagOf(e.tag);
            const own = isCoach ? e.author === "coach" : e.author === "client";
            return (
              <div key={e.id} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 13, color: T.dark }}>
                <span style={{ color: t.color, fontWeight: 700, flexShrink: 0 }}>{t.emoji} {t.label}</span>
                <span style={{ flex: 1 }}>
                  {e.note || ""}
                  {(isCoach ? e.author === "coach" : e.author === "coach") && (
                    <span style={{ fontSize: 11, color: T.muted }}> {isCoach ? "· you" : "· from Chloé"}</span>
                  )}
                </span>
                {own && (isCoach || e.author === "client") && (
                  <button type="button" onClick={() => remove(e)} aria-label="Remove this entry"
                    style={{ background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 15, lineHeight: 1 }}>×</button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Collapsible card for the sleep diary. Tapping the title row opens/closes it; the
// optional `quick` button sits beside the title and works while the card is closed.
// `alerts` (warnings, "still going?" prompts) always show, open or closed, so nothing
// important is hidden by collapsing. The body stays mounted when closed (just hidden),
// so half-finished typing and pickers keep their state.
function DiarySection({ T, title, summary, quick, alerts, open, onToggle, children }) {
  return (
    <div style={{ ...gStyle.card, background: T.white, borderColor: T.border }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button type="button" onClick={onToggle} aria-expanded={open} style={{
          flex: "1 1 auto", minWidth: 0, display: "flex", alignItems: "flex-start", gap: 8,
          background: "none", border: "none", padding: 0, margin: 0, textAlign: "left",
          cursor: "pointer", fontFamily: font.body, color: "inherit",
        }}>
          <span aria-hidden="true" style={{
            display: "inline-block", width: 14, marginTop: -1, fontSize: 22, lineHeight: "26px",
            fontWeight: 700, color: T.muted, transform: open ? "rotate(90deg)" : "none", transition: "transform 0.15s",
          }}>›</span>
          <span style={{ minWidth: 0 }}>
            <span style={{ display: "block", fontFamily: font.display, color: T.blue, fontSize: 18, fontWeight: 700, lineHeight: 1.3 }}>{title}</span>
            {summary ? <span style={{ display: "block", fontSize: 12.5, color: T.muted, marginTop: 3, lineHeight: 1.4 }}>{summary}</span> : null}
          </span>
        </button>
        {quick ? <div style={{ flexShrink: 0 }}>{quick}</div> : null}
      </div>
      {alerts ? <div style={{ marginTop: 2 }}>{alerts}</div> : null}
      <div style={{ display: open ? "block" : "none", marginTop: 14 }}>{children}</div>
    </div>
  );
}

function SleepDiaryViewer({ clientId, isCoach, consultBooked, isDark, themeMode, setThemeMode }) {
  const T = isDark ? DARK_C : C;
  const [selectedDate, setSelectedDate] = useState(today());
  const [entry, setEntryState] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [syncedMsg, setSyncedMsg] = useState(false);
  const [diaryCount, setDiaryCount] = useState(0);
  // Two-device sync: entryRef always holds the freshest on-screen day,
  // baseRef remembers (per date) what the database held when this screen
  // last synced, and saves run one at a time so quick taps never overlap.
  const entryRef = useRef(null);
  const baseRef = useRef({});
  const dateRef = useRef(selectedDate);
  dateRef.current = selectedDate;
  const savingRef = useRef(false);
  const saveEpochRef = useRef(0);          // bumps on every save so a slow refresh can't land late and show older data
  const queuedDatesRef = useRef(new Set()); // days with a save already waiting its turn
  const saveChainRef = useRef(Promise.resolve());
  const setEntry = (v) => {
    const next = typeof v === "function" ? v(entryRef.current) : v;
    entryRef.current = next;
    setEntryState(next);
  };
  // Neighbouring days' bed/wake times — lets an AM/PM slip on either side of
  // a night's sleep be flagged the moment the pairing is complete, whichever
  // day that happens to be entered on.
  const [adjTimes, setAdjTimes] = useState({ prevBedTime: null, nextWakeTime: null, prevWakings: [], prevWakingsMode: "simple" });
  // Ranked "most used first" answers per question, built from this client's
  // own diary history — powers the autosuggest dropdowns below.
  const [suggestionPools, setSuggestionPools] = useState(emptySuggestionPools);
  // Ticks every 30s so an in-progress nap/waking's "so far" duration stays
  // roughly live without needing a per-row timer.
  const [nowTick, setNowTick] = useState(() => getCurrentTime());
  // "Still going" answers: item id → how long it must have run before we ask again
  const [runningSnooze, setRunningSnooze] = useState({});
  // Which diary sections are open. Everything starts closed for the client (so the day is easy
  // to glance at); the coach sees everything open. Kept while moving between days.
  const [openSecs, setOpenSecs] = useState({});
  const isSecOpen = (k) => (k in openSecs ? openSecs[k] : !!isCoach);
  const toggleSec = (k) => setOpenSecs((p) => ({ ...p, [k]: !(k in p ? p[k] : !!isCoach) }));
  useEffect(() => {
    const id = setInterval(() => setNowTick(getCurrentTime()), 30000);
    return () => clearInterval(id);
  }, []);

  const loadDiaryCount = async () => {
    const { count } = await supabase
      .from("sleep_diary")
      .select("id", { count: "exact", head: true })
      .eq("client_id", clientId);
    setDiaryCount(count || 0);
  };

  useEffect(() => { if (!isCoach) loadDiaryCount(); }, [clientId]);

  // Fetched once per client (not per date) — history doesn't change just
  // because the coach/parent navigates to a different day.
  useEffect(() => {
    let cancelled = false;
    const loadSuggestions = async () => {
      const { data } = await supabase
        .from("sleep_diary")
        .select("naps, bedtime_how_fell_asleep, daytime_notes, night_wakings_notes, notes")
        .eq("client_id", clientId)
        .order("date", { ascending: false })
        .limit(120);
      if (!cancelled) setSuggestionPools(buildSuggestionPools(data || []));
    };
    loadSuggestions();
    return () => { cancelled = true; };
  }, [clientId]);

  // Load entry whenever selectedDate changes
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      const { data } = await supabase
        .from("sleep_diary")
        .select("*")
        .eq("client_id", clientId)
        .eq("date", selectedDate)
        .maybeSingle();
      // Also grab yesterday's bed_time and tomorrow's wake_time (if logged) so
      // the night-duration warning can catch an AM/PM slip on either side.
      const [{ data: prevDay }, { data: nextDay }] = await Promise.all([
        supabase.from("sleep_diary").select("bed_time, night_wakings, night_wakings_mode")
          .eq("client_id", clientId).eq("date", offsetDate(selectedDate, -1)).maybeSingle(),
        supabase.from("sleep_diary").select("wake_time")
          .eq("client_id", clientId).eq("date", offsetDate(selectedDate, +1)).maybeSingle(),
      ]);
      if (!cancelled) {
        const loaded = data ? normalizeDiaryRow(data, true) : emptyEntry();
        baseRef.current[selectedDate] = JSON.parse(JSON.stringify(loaded));
        setEntry(loaded);
        setAdjTimes({
          prevBedTime: prevDay?.bed_time ? prevDay.bed_time.slice(0, 5) : null,
          nextWakeTime: nextDay?.wake_time ? nextDay.wake_time.slice(0, 5) : null,
          prevWakings: Array.isArray(prevDay?.night_wakings) ? prevDay.night_wakings : [],
          prevWakingsMode: prevDay?.night_wakings_mode || "simple",
        });
        setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [clientId, selectedDate]);

  // Auto-refresh: pick up entries made on another device (same login) without
  // disturbing anything typed on this one.
  useEffect(() => {
    if (!clientId) return undefined;
    let stopped = false;
    const refresh = async () => {
      const date = dateRef.current;
      if (stopped || savingRef.current) return;
      if (typeof document !== "undefined" && document.hidden) return;
      if (!baseRef.current[date] || !entryRef.current) return;
      const epoch = saveEpochRef.current;
      const { data } = await supabase.from("sleep_diary").select("*")
        .eq("client_id", clientId).eq("date", date).maybeSingle();
      if (stopped || savingRef.current || epoch !== saveEpochRef.current) return;
      if (date !== dateRef.current || !data) return;
      const base = baseRef.current[date];
      if (!base || !entryRef.current) return;
      const remote = normalizeDiaryRow(data, false);
      if (diaryContentEq(remote, base, true)) return; // nothing new from the database
      const merged = mergeDiaryEntries(base, entryRef.current, remote);
      const changedContent = !diaryContentEq(remote, base, false);
      baseRef.current[date] = JSON.parse(JSON.stringify(remote));
      if (!diaryContentEq(merged, entryRef.current, true)) setEntry(merged);
      if (changedContent) {
        setSyncedMsg(true);
        setTimeout(() => setSyncedMsg(false), 4000);
      }
    };
    const id = setInterval(refresh, 10000);
    const onVisible = () => { if (!document.hidden) refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    return () => {
      stopped = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
    };
  }, [clientId]);

  // Saves run one at a time, always using the freshest on-screen copy of the
  // day, so rapid taps can't overlap or save something out of date.
  const doSave = (data, date) => {
    if (!data) return Promise.resolve();
    // A save for this day is already waiting its turn and will pick up the
    // latest on-screen copy, so a second one would be redundant.
    if (queuedDatesRef.current.has(date)) return saveChainRef.current;
    queuedDatesRef.current.add(date);
    const run = async () => {
      queuedDatesRef.current.delete(date);
      const mine = (date === dateRef.current && entryRef.current) ? entryRef.current : data;
      savingRef.current = true;
      saveEpochRef.current += 1;
      let timer;
      try {
        // A request that hangs on a poor connection must not freeze saving or syncing
        await Promise.race([
          saveDay(mine, date),
          new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("save timed out")), 30000); }),
        ]);
      } catch (e) {
        console.error("Diary save error:", e);
        setSaving(false);
      } finally {
        clearTimeout(timer);
        saveEpochRef.current += 1;
        savingRef.current = false;
      }
    };
    saveChainRef.current = saveChainRef.current.then(run, run);
    return saveChainRef.current;
  };

  // The actual save. Before writing, it reads the day as it now stands in the
  // database and merges, so only what THIS device changed overwrites anything.
  const saveDay = async (snapshot, date) => {
    setSaving(true);

    const { data: remoteRow, error: remoteErr } = await supabase
      .from("sleep_diary").select("*")
      .eq("client_id", clientId).eq("date", date).maybeSingle();
    if (remoteErr) {
      // Couldn't read the latest version — don't risk overwriting it blind.
      console.error("Diary sync read error:", remoteErr);
      setSaving(false);
      return;
    }
    const syncBase = baseRef.current[date];
    const data = (remoteRow && syncBase)
      ? mergeDiaryEntries(syncBase, snapshot, normalizeDiaryRow(remoteRow, false))
      : snapshot;

    // Calculate nap total from the merged day
    const totalNapMins = calcNapMins(data);

    // ── NEW LOGIC: night_sleep and total_sleep_24h belong to the day the child went to sleep ──
    // night_sleep on Day N = Day N bed_time → Day N+1 wake_time
    // total_sleep_24h on Day N = Day N naps + Day N night sleep
    // This means:
    //   - When wake_time is entered on Day N, update YESTERDAY's night_sleep and total
    //   - When bed_time is entered on Day N, calculate once tomorrow's wake is known

    const { id, created_at, ...rest } = data;

    // Step 1: Calculate today's night sleep using TODAY's bed_time → TOMORROW's wake_time
    const nextDateStr = offsetDate(date, +1);
    const { data: nextEntry } = await supabase
      .from("sleep_diary").select("id, wake_time, total_nap_mins")
      .eq("client_id", clientId).eq("date", nextDateStr).maybeSingle();

    const tomorrowWake = nextEntry?.wake_time ? nextEntry.wake_time.slice(0, 5) : null;
    const wakingMode = rest.night_wakings_mode || "simple";
    const detailed = wakingMode === "detailed" ? calcDetailedWakings(rest.night_wakings) : null;
    const wakingsCount = detailed ? detailed.count : (rest.night_wakings_count || null);
    // Awake time is counted only inside the night (bedtime -> tomorrow's wake); see calcNightAwake.
    const fig = nightFigures({ ...rest, night_wakings_mode: wakingMode, total_nap_mins: totalNapMins }, tomorrowWake);
    const awakeMins = fig.awake;
    const nightSleep = fig.night;
    const total24h = fig.total;

    // Step 2: Build and save today's payload
    const payload = {
      client_id: clientId,
      date,
      wake_time: rest.wake_time || null,
      bed_time: rest.bed_time || null,
      naps: rest.naps || [],
      notes: rest.notes || null,
      routine_start_time: rest.routine_start_time || null,
      into_bed_time: rest.into_bed_time || null,
      bedtime_how_fell_asleep: rest.bedtime_how_fell_asleep || null,
      night_wakings_count: wakingsCount,
      night_wakings_notes: rest.night_wakings_notes || null,
      night_wakings_awake_mins: awakeMins || null,
      night_wakings_mode: wakingMode,
      night_wakings: rest.night_wakings || [],
      daytime_notes: rest.daytime_notes || null,
      tags: rest.tags || [],
      exclude_from_analysis: rest.exclude_from_analysis || false,
      total_nap_mins: totalNapMins,
      night_sleep_mins: nightSleep,
      total_sleep_24h: total24h,
    };
    // Morning wake note. Only sent once there's something to save (or the column has already come back
    // on a loaded row), and if the database doesn't have the column yet the diary still saves without it.
    if ((rest.wake_notes && String(rest.wake_notes).trim()) || "wake_notes" in rest) {
      payload.wake_notes = String(rest.wake_notes || "").trim() || null;
    }

    let { error } = await supabase
      .from("sleep_diary")
      .upsert(payload, { onConflict: "client_id,date" });
    if (error && /wake_notes/i.test(error.message || "")) {
      const { wake_notes: _skip, ...withoutWakeNotes } = payload;
      ({ error } = await supabase.from("sleep_diary").upsert(withoutWakeNotes, { onConflict: "client_id,date" }));
    }
    if (error) {
      console.error("Diary save error:", error);
      setSaving(false);
      return;
    }

    // Step 3: When today's wake_time is entered, update YESTERDAY's night_sleep and total
    // Because yesterday's night = yesterday bed → today wake
    const prevDateStr = offsetDate(date, -1);
    const { data: prevEntry } = await supabase
      .from("sleep_diary").select("id, bed_time, total_nap_mins, night_wakings_awake_mins, night_wakings, night_wakings_mode")
      .eq("client_id", clientId).eq("date", prevDateStr).maybeSingle();
    if (prevEntry?.id && prevEntry.bed_time) {
      const prevFig = nightFigures(prevEntry, rest.wake_time);
      const prevUpdate = { night_sleep_mins: prevFig.night, total_sleep_24h: prevFig.total };
      // Detailed wakes: keep the stored "time awake overnight" in line with what's counted inside the night
      if (prevEntry.night_wakings_mode === "detailed") prevUpdate.night_wakings_awake_mins = prevFig.awake || null;
      await supabase.from("sleep_diary").update(prevUpdate).eq("id", prevEntry.id);
    }


    // Step 4: Remember what the database now holds, and refresh the screen with
    // the merged day (keeping anything typed while this save was running).
    const savedForScreen = { ...data, total_nap_mins: totalNapMins, night_sleep_mins: nightSleep, total_sleep_24h: total24h };
    baseRef.current[date] = JSON.parse(JSON.stringify({
      ...savedForScreen,
      night_wakings_count: wakingsCount,
      night_wakings_awake_mins: awakeMins || null,
    }));
    if (date === dateRef.current) {
      const current = entryRef.current || snapshot;
      const refreshed = mergeDiaryEntries(snapshot, current, savedForScreen);
      if (!diaryContentEq(refreshed, current, true)) setEntry(refreshed);
    }

    setSaving(false);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
    loadDiaryCount();

    // Auto-set package_start_date when 5th diary entry saved + intake complete
    if (!isCoach) {
      try {
        const { count } = await supabase
          .from("sleep_diary").select("id", { count: "exact", head: true })
          .eq("client_id", clientId);
        if ((count || 0) >= 5) {
          const { data: clientRow } = await supabase
            .from("clients").select("package_start_date").eq("id", clientId).maybeSingle();
          if (!clientRow?.package_start_date) {
            const intakeRow = await fetchIntakeRow(clientId);
            if (intakeRow.completed) {
              await supabase.from("clients").update({ package_start_date: today() }).eq("id", clientId);
            }
          }
        }
      } catch (e) { /* silent */ }
    }
  };

  // Each field update saves immediately
  const update = async (field, value) => {
    const updated = { ...entry, [field]: value };
    setEntry(updated);
    await doSave(updated, selectedDate);
  };

  const toggleTag = async (key) => {
    const current = entry.tags || [];
    const tags = current.includes(key) ? current.filter(t => t !== key) : [...current, key];
    const updated = { ...entry, tags };
    setEntry(updated);
    await doSave(updated, selectedDate);
  };

  // The night-duration warning can point at a field that lives on a
  // *different* day's entry (e.g. today's wake time is fine, but yesterday's
  // bed_time looks like an AM/PM slip). These apply that fix directly to the
  // neighbouring day's row, then re-run today's doSave so the night-sleep
  // total is recalculated with the corrected value.
  const fixYesterdayBedTime = async (newValue) => {
    const prevDateStr = offsetDate(selectedDate, -1);
    const { data: prevEntry } = await supabase
      .from("sleep_diary").select("id")
      .eq("client_id", clientId).eq("date", prevDateStr).maybeSingle();
    if (!prevEntry?.id) return;
    await supabase.from("sleep_diary").update({ bed_time: newValue }).eq("id", prevEntry.id);
    setAdjTimes(prev => ({ ...prev, prevBedTime: newValue }));
    await doSave(entry, selectedDate);
  };

  const fixTomorrowWakeTime = async (newValue) => {
    const nextDateStr = offsetDate(selectedDate, +1);
    const { data: nextEntry } = await supabase
      .from("sleep_diary").select("id")
      .eq("client_id", clientId).eq("date", nextDateStr).maybeSingle();
    if (!nextEntry?.id) return;
    await supabase.from("sleep_diary").update({ wake_time: newValue }).eq("id", nextEntry.id);
    setAdjTimes(prev => ({ ...prev, nextWakeTime: newValue }));
    await doSave(entry, selectedDate);
  };

  // Last night's wake was started but never stopped, and this morning's wake time is now in:
  // close it at the morning wake time (applied to yesterday's row, then its night sleep is recalculated).
  const closePrevOpenWakes = async () => {
    if (!entry.wake_time) return;
    const wakeHHMM = String(entry.wake_time).slice(0, 5);
    const { data: prev } = await supabase
      .from("sleep_diary").select("id, bed_time, total_nap_mins, night_wakings_awake_mins, night_wakings, night_wakings_mode")
      .eq("client_id", clientId).eq("date", offsetDate(selectedDate, -1)).maybeSingle();
    if (!prev?.id || !Array.isArray(prev.night_wakings)) return;
    const openIdx = new Set(calcNightAwake(prev.night_wakings, prev.bed_time, wakeHHMM).open);
    if (openIdx.size === 0) return;
    const wakings = prev.night_wakings.map((w, i) => openIdx.has(i) ? { ...w, back_asleep_at: wakeHHMM } : w);
    const fig = nightFigures({ ...prev, night_wakings: wakings }, wakeHHMM);
    const { error } = await supabase.from("sleep_diary").update({
      night_wakings: wakings,
      night_wakings_awake_mins: fig.awake || null,
      night_sleep_mins: fig.night,
      total_sleep_24h: fig.total,
    }).eq("id", prev.id);
    if (error) { console.error("Close open wake error:", error); return; }
    setAdjTimes(p => ({ ...p, prevWakings: wakings }));
  };

  const updateNap = async (idx, field, value) => {
    const naps = entry.naps.map((n, i) => i === idx ? { ...n, [field]: value } : n);
    const updated = { ...entry, naps };
    setEntry(updated);
    await doSave(updated, selectedDate);
  };

  const addNap = async () => {
    const naps = [...(entry.naps || []), emptyNap()];
    const updated = { ...entry, naps };
    setEntry(updated);
    await doSave(updated, selectedDate);
  };

  const removeNap = async (idx) => {
    const naps = entry.naps.filter((_, i) => i !== idx);
    const updated = { ...entry, naps };
    setEntry(updated);
    await doSave(updated, selectedDate);
  };

  const setWakingMode = async (mode) => {
    // Switching modes clears the other method's data so the two can never both
    // be filled in and produce a conflicting "time awake overnight" total.
    const updated = mode === "detailed"
      ? { ...entry, night_wakings_mode: mode, night_wakings_count: "", night_wakings_awake_mins: "" }
      : { ...entry, night_wakings_mode: mode, night_wakings: [] };
    setEntry(updated);
    await doSave(updated, selectedDate);
  };

  const updateWaking = async (idx, field, value) => {
    const night_wakings = (entry.night_wakings || []).map((w, i) => i === idx ? { ...w, [field]: value } : w);
    const updated = { ...entry, night_wakings };
    setEntry(updated);
    await doSave(updated, selectedDate);
  };

  const addWaking = async () => {
    const night_wakings = [...(entry.night_wakings || []), emptyWaking()];
    const updated = { ...entry, night_wakings };
    setEntry(updated);
    await doSave(updated, selectedDate);
  };

  // After midnight the night still belongs to YESTERDAY's diary (its bedtime is on that day).
  // When today's morning wake isn't in yet and last night's bedtime is, a night waking is
  // written to yesterday's row instead of today's, so it counts against the right night.
  const nightInProgressNow = () => {
    const cur = entryRef.current || entry;
    if (isCoach || selectedDate !== today() || cur.wake_time || !adjTimes.prevBedTime) return false;
    const b = parseTime(String(adjTimes.prevBedTime).slice(0, 5)), n = parseTime(getCurrentTime());
    return b !== null && n !== null && b > n && diffMins(b, n) <= NIGHT_MAX_PLAUSIBLE_MINS;
  };

  // Reads yesterday's row fresh, lets `build` return its new list of wakings (or null to
  // cancel), and saves only the waking fields back, so nothing else on that day is touched.
  const changePrevNightWakings = async (build) => {
    const { data: prev } = await supabase.from("sleep_diary")
      .select("id, bed_time, total_nap_mins, night_wakings, night_wakings_mode, night_wakings_count, night_wakings_awake_mins")
      .eq("client_id", clientId).eq("date", offsetDate(selectedDate, -1)).maybeSingle();
    if (!prev?.id) return false;
    const wakings = build(prev, withItemIds(Array.isArray(prev.night_wakings) ? prev.night_wakings : [], "w"));
    if (!wakings) return false;
    const det = calcDetailedWakings(wakings);
    const fig = nightFigures({ ...prev, night_wakings: wakings, night_wakings_mode: "detailed" }, null);
    const { error } = await supabase.from("sleep_diary").update({
      night_wakings: wakings,
      night_wakings_mode: "detailed",
      night_wakings_count: det.count,
      night_wakings_awake_mins: fig.awake || null,
    }).eq("id", prev.id);
    if (error) { console.error("Night waking save error:", error); return false; }
    setAdjTimes((p) => ({ ...p, prevWakings: wakings, prevWakingsMode: "detailed" }));
    return true;
  };

  const QUICK_TOTALS_WARNING = "This night already has quick totals for night wakes. Logging a waking by time switches the night to \"Log each waking\" and replaces those totals. Continue?";

  // One-tap "they've just woken up" overnight — works from either logging mode.
  // Detailed mode already tracks individual wakings, so this stamps the trailing waking row
  // if it's still blank, otherwise adds a fresh one. Simple mode has no per-waking times, so
  // this switches to detailed mode first (the same as tapping "Log each waking"). That switch
  // would wipe any quick totals already typed in, so it asks before doing so.
  const logWakingNow = async () => {
    const now = getCurrentTime();
    const addTo = (list) => {
      const out = [...list];
      const last = out[out.length - 1];
      if (last && !last.woke_at && !last.back_asleep_at) out[out.length - 1] = { ...last, woke_at: now };
      else out.push({ ...emptyWaking(), woke_at: now });
      return out;
    };
    const quickTotals = (r) => (r.night_wakings_mode || "simple") !== "detailed" &&
      ((parseInt(r.night_wakings_count, 10) || 0) > 0 || (parseInt(r.night_wakings_awake_mins, 10) || 0) > 0);
    if (nightInProgressNow()) {
      await changePrevNightWakings((prev, list) => {
        if (quickTotals(prev) && !window.confirm(QUICK_TOTALS_WARNING)) return null;
        return addTo(list);
      });
      return;
    }
    const cur = entryRef.current || entry;
    if (quickTotals(cur) && !window.confirm(QUICK_TOTALS_WARNING)) return;
    const night_wakings = addTo(cur.night_wakings || []);
    const updated = cur.night_wakings_mode === "detailed"
      ? { ...cur, night_wakings }
      : { ...cur, night_wakings_mode: "detailed", night_wakings_count: "", night_wakings_awake_mins: "", night_wakings };
    setEntry(updated);
    await doSave(updated, selectedDate);
  };

  // Sets the "back asleep" time on one waking of last night (when a prompt on today's screen is answered)
  const setPrevWakingEnd = async (idx, value) => {
    await changePrevNightWakings((prev, list) =>
      list.map((w, i) => (i === idx ? { ...w, back_asleep_at: value } : w)));
  };

  // "Back asleep now": fills the back-asleep time of the most recent waking that has no end yet.
  // It only ever fills an empty box, and does nothing if there isn't an open waking.
  const backAsleepNow = async () => {
    const stamp = (list) => {
      const wakes = [...list];
      for (let i = wakes.length - 1; i >= 0; i--) {
        if (wakes[i].woke_at && !wakes[i].back_asleep_at) {
          wakes[i] = { ...wakes[i], back_asleep_at: getCurrentTime() };
          return wakes;
        }
      }
      return null;
    };
    if (nightInProgressNow()) { await changePrevNightWakings((prev, list) => stamp(list)); return; }
    const cur = entryRef.current || entry;
    const night_wakings = stamp(cur.night_wakings || []);
    if (!night_wakings) return;
    const updated = { ...cur, night_wakings };
    setEntry(updated);
    await doSave(updated, selectedDate);
  };

  // Morning "woke up now" and bedtime "fell asleep now". Each only fills an EMPTY box, checked
  // against the freshest copy of the day (so a time just entered on another device is kept).
  const wakeUpNow = async () => {
    const cur = entryRef.current || entry;
    if (cur.wake_time) return;
    const updated = { ...cur, wake_time: getCurrentTime() };
    setEntry(updated);
    await doSave(updated, selectedDate);
  };

  const fellAsleepNow = async () => {
    const cur = entryRef.current || entry;
    if (cur.bed_time) return;
    const updated = { ...cur, bed_time: getCurrentTime() };
    setEntry(updated);
    await doSave(updated, selectedDate);
  };

  const removeWaking = async (idx) => {
    const night_wakings = (entry.night_wakings || []).filter((_, i) => i !== idx);
    const updated = { ...entry, night_wakings };
    setEntry(updated);
    await doSave(updated, selectedDate);
  };

  const changeDate = (delta) => {
    setSelectedDate(offsetDate(selectedDate, delta));
  };

  const handleDateChange = (newDate) => setSelectedDate(newDate);

  if (loading || !entry) return <p style={{ color: T.muted, padding: 40 }}>Loading…</p>;

  // ── Naps / night wakings that were started but never stopped ─────────────
  // Returns null if all is well, otherwise how long it's been running (stale = it's from a
  // previous day, so it can't still be going and just needs an end time).
  const runningCheck = (kind, startTime, id) => {
    if (!startTime) return null;
    const t = today();
    const stale = kind === "nap" ? selectedDate < t : selectedDate < offsetDate(t, -1);
    const elapsed = diffMins(parseTime(startTime), parseTime(nowTick));
    if (stale) return { stale: true, elapsed };
    if (elapsed >= (runningSnooze[id] ?? RUNNING_ASK_MINS)) return { stale: false, elapsed };
    return null;
  };
  const runningNotice = (kind, item, startTime, endField, onEnd) => {
    const chk = runningCheck(kind, startTime, item.id);
    if (!chk) return null;
    const what = kind === "nap" ? "nap" : "wake";
    return (
      <div style={{
        background: "#FDF3E3", border: "1px solid #E0B96A", borderRadius: 8,
        padding: "10px 12px", marginBottom: 10, marginTop: kind === "nap" ? 0 : 10, fontSize: 12.5, color: "#6B4A1F",
      }}>
        <strong>
          ⏰ {chk.stale
            ? `This ${what} was started at ${to12hLabel(startTime)} but never stopped.`
            : `This ${what} has been running for ${fmtDuration(chk.elapsed)}. Is it still going?`}
        </strong>
        {isCoach ? (
          <div style={{ marginTop: 4 }}>The client may have forgotten to stop it, so its length and the day's totals may be off.</div>
        ) : (
          <>
            <div style={{ marginTop: 4 }}>
              {kind === "nap" ? "If they've woken up, set when they woke:" : "If they've gone back to sleep, set when:"}
            </div>
            <div style={{ marginTop: 6, maxWidth: 220 }}>
              <TimeSelect dark={isDark} value={item[endField]} onChange={onEnd} placeholder={kind === "nap" ? "Woke at…" : "Asleep at…"} />
            </div>
            {!chk.stale && (
              <button type="button"
                onClick={() => setRunningSnooze((p) => ({ ...p, [item.id]: chk.elapsed + RUNNING_ASK_MINS }))}
                style={{ ...gStyle.btnSecondary, marginTop: 8, padding: "7px 12px", fontSize: 12 }}>
                Yes, still {kind === "nap" ? "sleeping" : "awake"}
              </button>
            )}
          </>
        )}
      </div>
    );
  };

  const totalNapMins = calcNapMins(entry);
  // Same AM/PM-slip detection as naps, applied to the night pairing: yesterday's
  // bed_time -> today's wake_time, and today's bed_time -> tomorrow's wake_time.
  const wakeFlag = implausibleNightDuration(adjTimes.prevBedTime, entry.wake_time, NIGHT_MAX_PLAUSIBLE_MINS);
  const bedFlag = implausibleNightDuration(entry.bed_time, adjTimes.nextWakeTime, NIGHT_MAX_PLAUSIBLE_MINS);
  const nightSleepMins = entry.night_sleep_mins || null;
  // Which night wakes look wrong for THIS night (bedtime -> tomorrow's wake)? Only meaningful once the
  // morning wake time is in. Used for the "Tonight's sleep" note and for the one-tap fixes.
  const nightAwake = (entry.night_wakings_mode === "detailed")
    ? calcNightAwake(entry.night_wakings, entry.bed_time, adjTimes.nextWakeTime)
    : null;
  const wakeProblems = nightAwake && nightAwake.windowKnown
    ? { open: nightAwake.open, overran: nightAwake.overran, outside: nightAwake.outside }
    : { open: [], overran: [], outside: [] };
  const hasWakeProblem = wakeProblems.open.length + wakeProblems.overran.length + wakeProblems.outside.length > 0;
  // Yesterday's night wakes still open now that THIS morning's wake time is in (shown under Morning Wake)
  const prevOpenWakes = (adjTimes.prevWakingsMode === "detailed" && entry.wake_time && adjTimes.prevBedTime)
    ? calcNightAwake(adjTimes.prevWakings, adjTimes.prevBedTime, entry.wake_time).open.map((i) => adjTimes.prevWakings[i])
    : [];
  // Night sleep = "Time went to sleep" (this day) → wake time (next day), minus time awake overnight.
  // ("Time into bed" is just for interest and is never used in the sum.) If it can't be shown, say what's missing.
  const nightMissingHint = !entry.bed_time
    ? 'Add "Time went to sleep" below'
    : !adjTimes.nextWakeTime
      ? "Shows once tomorrow's wake time is added"
      : hasWakeProblem
        ? "Check the night wakes below"
        : "Check the bedtime and wake time (they look off)";
  const total24h = totalNapMins + (nightSleepMins || 0);
  const wakingMode = entry.night_wakings_mode || "simple";
  const detailedWakingTotals = calcDetailedWakings(entry.night_wakings);
  // What this night looked like, used to pre-fill the quick progress log ("10 wakes · …")
  const nightSummary = (() => {
    let count = null, awakeMins = 0;
    if (wakingMode === "detailed") {
      if (detailedWakingTotals.count > 0) { count = detailedWakingTotals.count; awakeMins = nightAwake && nightAwake.windowKnown ? nightAwake.mins : detailedWakingTotals.mins; }
    } else if (entry.night_wakings_count !== "" && entry.night_wakings_count !== null && entry.night_wakings_count !== undefined) {
      const n = parseInt(entry.night_wakings_count, 10);
      if (!Number.isNaN(n)) { count = n; awakeMins = parseInt(entry.night_wakings_awake_mins, 10) || 0; }
    }
    return { count, awakeMins, notes: (entry.notes || "").trim() };
  })();
  // ── Quick-button / header helpers ───────────────────────────────────────
  const todayStr = today();
  const isLiveToday = !isCoach && selectedDate === todayStr;
  // The night carries over midnight, so overnight buttons also work on "yesterday"
  const isLiveNight = !isCoach && (selectedDate === todayStr || selectedDate === offsetDate(todayStr, -1));
  // Live "asleep so far" counter: from "Time went to sleep" until tomorrow's wake time is logged
  const bedLive = (() => {
    if (!entry.bed_time || adjTimes.nextWakeTime) return null;
    if (selectedDate !== todayStr && selectedDate !== offsetDate(todayStr, -1)) return null;
    const bedM = parseTime(entry.bed_time), nowM = parseTime(nowTick);
    if (bedM === null || nowM === null) return null;
    if (selectedDate === todayStr && bedM > nowM) return null;  // bedtime hasn't happened yet today
    if (selectedDate !== todayStr && bedM <= nowM) return null; // yesterday's bedtime is only "live" once the clock has passed midnight
    const el = diffMins(bedM, nowM);
    return el <= NIGHT_MAX_PLAUSIBLE_MINS ? el : null;
  })();
  // After midnight, before this morning's wake is logged, the Night Wakes card shows (and the quick
  // buttons act on) LAST night, which lives on yesterday's diary.
  const nightInProgress = nightInProgressNow();
  const nwList = nightInProgress
    ? (adjTimes.prevWakingsMode === "detailed" && Array.isArray(adjTimes.prevWakings) ? withItemIds(adjTimes.prevWakings, "w") : [])
    : (entry.night_wakings || []);
  const nwMode = nightInProgress ? adjTimes.prevWakingsMode : wakingMode;
  const nwTotals = calcDetailedWakings(nwList);
  const openWakeIdx = (() => {
    const w = nwList;
    for (let i = w.length - 1; i >= 0; i--) if (w[i].woke_at && !w[i].back_asleep_at) return i;
    return -1;
  })();
  const openWake = openWakeIdx >= 0 ? nwList[openWakeIdx] : null;
  const openWakeCheck = openWake ? runningCheck("waking", openWake.woke_at, openWake.id) : null;
  const openWakeLive = openWake && !openWakeCheck
    ? diffMins(parseTime(openWake.woke_at), parseTime(nowTick)) : null;
  // "Still going?" prompts for wakes that have run long — shown on the card even while it's closed
  const wakeNotices = nwList.map((w, idx) => (
    (w.woke_at && !w.back_asleep_at)
      ? <div key={w.id || idx}>{runningNotice("waking", w, w.woke_at, "back_asleep_at",
          (v) => (nightInProgress ? setPrevWakingEnd(idx, v) : updateWaking(idx, "back_asleep_at", v)))}</div>
      : null
  ));
  const hasWakeNotice = nwList.some((w) => w.woke_at && !w.back_asleep_at && runningCheck("waking", w.woke_at, w.id));
  const wakeFlagCount = nwList.filter((w) => implausibleDuration(w.woke_at, w.back_asleep_at, WAKING_MAX_PLAUSIBLE_MINS)).length;
  const amber = "#B7791F";
  const nightWakeSummary = (() => {
    const bits = [];
    if (nwMode === "detailed") {
      if (nwTotals.count > 0) {
        bits.push(`${nwTotals.count} waking${nwTotals.count !== 1 ? "s" : ""} · ${fmtDuration(nwTotals.mins)} awake`);
      }
    } else if (!nightInProgress) {
      const n = parseInt(entry.night_wakings_count, 10);
      const aw = parseInt(entry.night_wakings_awake_mins, 10);
      if (!Number.isNaN(n)) bits.push(`${n} wake${n !== 1 ? "s" : ""}${aw ? ` · ${fmtDuration(aw)} awake` : ""}`);
      else if (aw) bits.push(`${fmtDuration(aw)} awake`);
    }
    if (!bits.length) bits.push("None logged yet");
    return (
      <>
        {nightInProgress ? "Last night: " : ""}{bits.join(" · ")}
        {openWakeLive !== null && <span style={{ color: T.blue }}> · 👀 Awake now — {fmtDuration(openWakeLive)} so far</span>}
        {hasWakeNotice && <span style={{ color: amber }}> · ⏰ still going?</span>}
        {wakeFlagCount > 0 && <span style={{ color: amber }}> · ⚠️ check times</span>}
      </>
    );
  })();
  const quickBtn = { ...gStyle.btnPrimary, width: "auto", padding: "8px 12px", fontSize: 12, whiteSpace: "nowrap" };
  const bookingUnlocked = !isCoach && !consultBooked && diaryCount >= DIARY_DAYS_REQUIRED;
  const daysRemaining = Math.max(0, DIARY_DAYS_REQUIRED - diaryCount);

  return (
    <div>
      {/* Night mode toggle — auto-detects sunset, but can be forced either way.
          This is the only tab with a night theme, since it's the one actually
          used at 2am; everywhere else stays as normal. */}
      <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 10, marginBottom: 12 }}>
        {themeMode !== "auto" && (
          <button onClick={() => setThemeMode("auto")} style={{
            background: "none", border: "none", color: T.muted, fontSize: 11,
            textDecoration: "underline", cursor: "pointer", fontFamily: font.body, padding: 0,
          }}>
            Reset to auto
          </button>
        )}
        <button
          onClick={() => setThemeMode(isDark ? "light" : "dark")}
          style={{
            display: "flex", alignItems: "center", gap: 6,
            background: "transparent", border: `1px solid ${T.border}`, borderRadius: 20,
            padding: "6px 14px", fontSize: 12, fontWeight: 600, color: T.mid, cursor: "pointer",
            fontFamily: font.body,
          }}
        >
          {isDark ? "☀️ Day mode" : "🌙 Night mode"}
        </button>
      </div>

      {/* Booking banner — client only, and only until the coach has marked the consult as booked */}
      {!isCoach && !consultBooked && (
        bookingUnlocked ? (
          <div style={{
            background: "linear-gradient(135deg, #C4714A 0%, #C9A84C 100%)",
            borderRadius: 14, padding: "20px 24px", marginBottom: 24,
            display: "flex", alignItems: "center", justifyContent: "space-between",
            flexWrap: "wrap", gap: 12,
          }}>
            <div>
              <div style={{ fontFamily: font.display, fontSize: 18, color: T.white, marginBottom: 4 }}>
                🎉 You're ready to book your consult!
              </div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.85)", lineHeight: 1.5 }}>
                You've completed {diaryCount} days of sleep diary. Choose a time that suits you.
              </div>
            </div>
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                background: T.white, color: T.terracotta, borderRadius: 10,
                padding: "12px 24px", fontFamily: font.body, fontSize: 14,
                fontWeight: 700, textDecoration: "none", whiteSpace: "nowrap",
                letterSpacing: "0.02em",
              }}
            >
              Book your consult →
            </a>
          </div>
        ) : (
          <div style={{
            background: T.blueLight, borderRadius: 14, padding: "16px 20px",
            marginBottom: 24, display: "flex", alignItems: "center", gap: 16,
          }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: T.blueDark, marginBottom: 4 }}>
                Sleep diary progress
              </div>
              <div style={{ fontSize: 13, color: T.blueDark, lineHeight: 1.5 }}>
                Complete {daysRemaining} more day{daysRemaining !== 1 ? "s" : ""} of sleep diary to unlock your consult booking.
              </div>
            </div>
            <div style={{ textAlign: "center", minWidth: 56 }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: T.blue }}>{diaryCount}</div>
              <div style={{ fontSize: 11, color: T.blueDark, letterSpacing: "0.05em" }}>of {DIARY_DAYS_REQUIRED}</div>
            </div>
            {/* Progress dots */}
            <div style={{ display: "flex", gap: 6 }}>
              {Array.from({ length: DIARY_DAYS_REQUIRED }).map((_, i) => (
                <div key={i} style={{
                  width: 10, height: 10, borderRadius: "50%",
                  background: i < diaryCount ? T.terracotta : "rgba(107,143,168,0.3)",
                }} />
              ))}
            </div>
          </div>
        )
      )}

      {/* Date nav */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <button onClick={() => changeDate(-1)} style={{ ...gStyle.btnSecondary, padding: "8px 14px" }}>←</button>
        <input type="date" style={{ ...gStyle.input, flex: 1, textAlign: "center", background: T.white, borderColor: T.border, color: T.dark }}
          value={selectedDate} onChange={(e) => handleDateChange(e.target.value)}
          max={today()}
        />
        <button onClick={() => changeDate(1)} style={{ ...gStyle.btnSecondary, padding: "8px 14px" }}
          disabled={selectedDate >= today()}>→</button>
      </div>

      {/* Context tags — flags a rough day as explained by something other than
          a genuine regression, and doubles as a quick way to spot which days
          are worth excluding over in the Analysis tab. */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
        {DIARY_TAGS.map((t) => {
          const active = (entry.tags || []).includes(t.key);
          return (
            <button key={t.key} onClick={() => !isCoach && toggleTag(t.key)} disabled={isCoach}
              style={{
                display: "flex", alignItems: "center", gap: 5,
                padding: "6px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                border: `1px solid ${active ? T.gold : T.border}`,
                background: active ? T.goldLight : "transparent",
                color: active ? T.terracottaDark : T.muted,
                cursor: isCoach ? "default" : "pointer",
                fontFamily: font.body,
              }}
            >
              <span>{t.emoji}</span>{t.label}
            </button>
          );
        })}
      </div>

      {/* Calculations summary — collapsed to one glanceable line */}
      <DiarySection T={T} title="Today's Summary"
        summary={(totalNapMins || nightSleepMins)
          ? `Total ${fmtDuration(total24h)} · Naps ${fmtDuration(totalNapMins)} · Night ${nightSleepMins ? fmtDuration(nightSleepMins) : "—"}`
          : "Nothing to total yet"}
        open={isSecOpen("summary")} onToggle={() => toggleSec("summary")}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 10, marginBottom: 0 }}>
        {[
          { label: "Total nap sleep", value: fmtDuration(totalNapMins) },
          { label: "Tonight's sleep", value: nightSleepMins ? fmtDuration(nightSleepMins) : nightMissingHint },
          { label: "Total sleep (24h)", value: fmtDuration(total24h) },
          { label: "Naps today", value: entry.naps?.filter(n => n.start && n.end).length || 0 },
        ].map((s) => (
          <div key={s.label} style={{ background: T.terracottaLight, borderRadius: 10, padding: "12px 14px" }}>
            <div style={{ fontSize: 11, color: T.terracottaDark, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: T.terracottaDark, marginTop: 4 }}>{s.value}</div>
          </div>
        ))}
      </div>
      </DiarySection>

      {/* Night wakes that look wrong for this night (never stopped / run past the morning wake / outside the night) */}
      {hasWakeProblem && (
        <div style={{
          background: "#FDF3E3", border: "1px solid #E0B96A", borderRadius: 8,
          padding: "10px 12px", marginTop: 0, marginBottom: 16, fontSize: 12.5, color: "#6B4A1F", lineHeight: 1.45,
        }}>
          <strong>⚠️ A night wake looks off, so check its "back asleep" time.</strong>
          <div style={{ marginTop: 4 }}>
            Only awake time between "Time went to sleep" and the morning wake time ({to12hLabel(adjTimes.nextWakeTime)}) counts toward the night.
          </div>
          {wakeProblems.open.map((i) => (
            <div key={`o${i}`} style={{ marginTop: 8 }}>
              Waking {i + 1} started at <strong>{to12hLabel(entry.night_wakings[i].woke_at)}</strong> but was never stopped.
              {!isCoach && (
                <button type="button" onClick={() => updateWaking(i, "back_asleep_at", adjTimes.nextWakeTime)}
                  style={{ display: "block", marginTop: 6, padding: "6px 12px", borderRadius: 7, border: "1px solid #C4714A", background: "#C4714A", color: "#FFFFFF", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: font.body }}>
                  Close it at {to12hLabel(adjTimes.nextWakeTime)}
                </button>
              )}
            </div>
          ))}
          {wakeProblems.overran.map((i) => (
            <div key={`r${i}`} style={{ marginTop: 8 }}>
              Waking {i + 1} ends at <strong>{to12hLabel(entry.night_wakings[i].back_asleep_at)}</strong>, after the morning wake time. Only the time up to {to12hLabel(adjTimes.nextWakeTime)} is counted.
              {!isCoach && (
                <button type="button" onClick={() => updateWaking(i, "back_asleep_at", adjTimes.nextWakeTime)}
                  style={{ display: "block", marginTop: 6, padding: "6px 12px", borderRadius: 7, border: "1px solid #C4714A", background: "#C4714A", color: "#FFFFFF", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: font.body }}>
                  End it at {to12hLabel(adjTimes.nextWakeTime)}
                </button>
              )}
            </div>
          ))}
          {wakeProblems.outside.map((i) => (
            <div key={`x${i}`} style={{ marginTop: 8 }}>
              Waking {i + 1} started at <strong>{to12hLabel(entry.night_wakings[i].woke_at)}</strong>, outside this night, so it isn't counted in night sleep.
            </div>
          ))}
        </div>
      )}

      {/* Wake time */}
      <DiarySection T={T} title="Morning Wake"
        summary={entry.wake_time ? `Woke at ${to12hLabel(entry.wake_time)}` : "Not logged yet"}
        quick={isLiveToday && !entry.wake_time
          ? <button type="button" style={quickBtn} onClick={wakeUpNow}>☀️ Woke up now</button> : null}
        alerts={<>
        {wakeFlag && (
          <div style={{
            background: "#FDF3E3", border: "1px solid #E0B96A", borderRadius: 8,
            padding: "10px 12px", marginTop: 10, fontSize: 12.5, color: "#6B4A1F",
          }}>
            <strong>⚠️ That's a {fmtDuration(wakeFlag.dur)} night — is that right?</strong>
            <div style={{ marginTop: 4, lineHeight: 1.45 }}>
              {wakeFlag.suggestion
                ? (wakeFlag.suggestion.fixField === "end"
                    ? <>If you meant <strong>{to12hLabel(wakeFlag.suggestion.fixValue)}</strong> for this wake time, last night would be {fmtDuration(wakeFlag.suggestion.dur)}.</>
                    : <>If yesterday's bedtime was actually <strong>{to12hLabel(wakeFlag.suggestion.fixValue)}</strong>, last night would be {fmtDuration(wakeFlag.suggestion.dur)}.</>)
                : <>Please double-check the AM/PM on yesterday's bedtime and this wake time.</>}
            </div>
            {wakeFlag.suggestion && !isCoach && (
              <button
                onClick={() => wakeFlag.suggestion.fixField === "end"
                  ? update("wake_time", wakeFlag.suggestion.fixValue)
                  : fixYesterdayBedTime(wakeFlag.suggestion.fixValue)}
                style={{
                  marginTop: 8, padding: "6px 12px", borderRadius: 7,
                  border: "1px solid #C4714A", background: "#C4714A", color: "#FFFFFF",
                  fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: font.body,
                }}>
                Change {wakeFlag.suggestion.fixField === "end" ? "wake time" : "yesterday's bedtime"} to {to12hLabel(wakeFlag.suggestion.fixValue)}
              </button>
            )}
          </div>
        )}
        {prevOpenWakes.length > 0 && (
          <div style={{
            background: "#FDF3E3", border: "1px solid #E0B96A", borderRadius: 8,
            padding: "10px 12px", marginTop: 10, fontSize: 12.5, color: "#6B4A1F", lineHeight: 1.45,
          }}>
            <strong>⏰ A night wake from last night was never stopped.</strong>
            <div style={{ marginTop: 4 }}>
              {prevOpenWakes.length === 1
                ? <>It started at {to12hLabel(prevOpenWakes[0].woke_at)}.</>
                : <>{prevOpenWakes.length} wakes were left running.</>}
              {" "}If they were awake until this morning, close {prevOpenWakes.length === 1 ? "it" : "them"} at {to12hLabel(entry.wake_time)}. If they went back to sleep earlier, set that time on yesterday's diary instead.
            </div>
            {!isCoach && (
              <button type="button" onClick={closePrevOpenWakes}
                style={{ marginTop: 8, padding: "6px 12px", borderRadius: 7, border: "1px solid #C4714A", background: "#C4714A", color: "#FFFFFF", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: font.body }}>
                Close at {to12hLabel(entry.wake_time)}
              </button>
            )}
          </div>
        )}
        </>}
        open={isSecOpen("wake")} onToggle={() => toggleSec("wake")}>
        <p style={{ fontSize: 11, color: T.muted, marginBottom: 12 }}>Enter times in 24hr format — e.g. 07:00, 13:30, 19:45</p>
        <label style={{ ...gStyle.label, color: T.mid }}>Wake time</label>
        <TimeSelect dark={isDark} value={entry.wake_time} onChange={(v) => update("wake_time", v)} disabled={isCoach} placeholder="Select wake time…" />
        <div style={{ marginTop: 12 }}>
          <label style={{ ...gStyle.label, color: T.mid }}>Notes (optional)</label>
          <SuggestField dark={isDark} value={entry.wake_notes} suggestions={[]} minHeight={64}
            placeholder="How did they wake? Mood, anything to note…"
            onChange={(v) => update("wake_notes", v)} disabled={isCoach} />
        </div>
      </DiarySection>

      {/* Naps */}
      <div style={{ ...gStyle.card, background: T.white, borderColor: T.border }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ fontFamily: font.display, color: T.blue, margin: 0 }}>Naps</h3>
          {!isCoach && (
            <button style={{ ...gStyle.btnSecondary, padding: "6px 12px", fontSize: 12 }} onClick={addNap}>+ Add nap</button>
          )}
        </div>
        {(entry.naps || []).map((nap, idx) => {
          const dur = nap.start && nap.end
            ? diffMins(parseTime(nap.start), parseTime(nap.end)) : null;
          // Naps longer than 4h are almost always an AM/PM slip rather than a
          // real nap, and left unnoticed they badly skew the 24h sleep total.
          const napFlag = implausibleDuration(nap.start, nap.end, NAP_MAX_PLAUSIBLE_MINS);
          const ww = idx === 0 && entry.wake_time && nap.start
            ? diffMins(parseTime(entry.wake_time), parseTime(nap.start)) : null;
          const prevNapEnd = idx > 0 && entry.naps[idx - 1]?.end ? entry.naps[idx - 1].end : null;
          const wwFromPrev = prevNapEnd && nap.start
            ? diffMins(parseTime(prevNapEnd), parseTime(nap.start)) : null;
          // How long they tried to settle this nap for — routine start until
          // actually asleep — mirrors the bedtime routine's settle window so
          // an extended, difficult nap attempt is just as visible as one at
          // bedtime. Uses a plain forward difference (not diffMins' overnight
          // wraparound) since a nap attempt never crosses midnight — a
          // negative result here means the times were entered the wrong way
          // round, so it's left unshown rather than wrapped into a bogus ~24h.
          const rawSettleMins = nap.routine_start && nap.start
            ? parseTime(nap.start) - parseTime(nap.routine_start) : null;
          const settleMins = rawSettleMins !== null && rawSettleMins >= 0 ? rawSettleMins : null;

          return (
            <div key={idx} style={{ borderTop: idx > 0 ? `1px solid ${T.border}` : "none", paddingTop: idx > 0 ? 16 : 0, marginTop: idx > 0 ? 16 : 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontWeight: 700, fontSize: 14, color: T.mid }}>Nap {idx + 1}</span>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  {nap.start && <span style={{ fontSize: 12, color: T.muted }}>{to12hLabel(nap.start)}{nap.end ? ` – ${to12hLabel(nap.end)}` : ""}</span>}
                  {dur !== null && <span style={gStyle.tag(T.blue, T.blueLight)}>{fmtDuration(dur)}</span>}
                  {!isCoach && entry.naps.length > 1 && (
                    <button onClick={() => removeNap(idx)} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 16 }}>×</button>
                  )}
                </div>
              </div>
              {(ww !== null || wwFromPrev !== null) && (
                <p style={{ fontSize: 12, color: T.gold, marginBottom: 8 }}>
                  ⏱ Wake window: {fmtDuration(ww ?? wwFromPrev)} {idx === 0 ? "since wake" : "since last nap"}
                </p>
              )}
              {!isCoach && (
                <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                  <button type="button" onClick={() => updateNap(idx, "start", getCurrentTime())}
                    style={{ ...gStyle.btnPrimary, flex: 1, width: "auto", padding: "8px 10px", fontSize: 12 }}>
                    ▶ Start nap now
                  </button>
                  <button type="button" onClick={() => updateNap(idx, "end", getCurrentTime())}
                    style={{ ...gStyle.btnSecondary, flex: 1, padding: "8px 10px", fontSize: 12 }}>
                    ⏹ Stop nap now
                  </button>
                </div>
              )}
              {nap.start && !nap.end && !runningCheck("nap", nap.start, nap.id) && (
                <p style={{ fontSize: 12, color: T.blue, marginBottom: 10 }}>
                  😴 Napping now — {fmtDuration(diffMins(parseTime(nap.start), parseTime(nowTick)))} so far
                </p>
              )}
              {nap.start && !nap.end && runningNotice("nap", nap, nap.start, "end", (v) => updateNap(idx, "end", v))}
              {napFlag && (
                <div style={{
                  background: "#FDF3E3", border: "1px solid #E0B96A", borderRadius: 8,
                  padding: "10px 12px", marginBottom: 10, fontSize: 12.5, color: "#6B4A1F",
                }}>
                  <strong>⚠️ That's a {fmtDuration(napFlag.dur)} nap — is that right?</strong>
                  <div style={{ marginTop: 4, lineHeight: 1.45 }}>
                    {napFlag.suggestion
                      ? <>This nap runs into the next day. If you meant <strong>{to12hLabel(napFlag.suggestion.fixValue)}</strong> for the {napFlag.suggestion.fixField === "end" ? "end" : "start"} time, the nap would be {fmtDuration(napFlag.suggestion.dur)}.</>
                      : <>This nap runs past midnight into the next day. Please double-check the AM/PM on both times.</>}
                  </div>
                  {napFlag.suggestion && !isCoach && (
                    <button
                      onClick={() => updateNap(idx, napFlag.suggestion.fixField, napFlag.suggestion.fixValue)}
                      style={{
                        marginTop: 8, padding: "6px 12px", borderRadius: 7,
                        border: "1px solid #C4714A", background: "#C4714A", color: "#FFFFFF",
                        fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: font.body,
                      }}>
                      Change to {to12hLabel(napFlag.suggestion.fixValue)}
                    </button>
                  )}
                </div>
              )}
              <details open={isCoach} style={{ marginTop: 4 }}>
                <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: 13, color: T.blue, padding: "8px 0", listStyle: "revert" }}>
                  Nap Details
                </summary>
                <div style={{ paddingTop: 8 }}>
                <div style={{ marginBottom: 10 }}>
                <label style={{ ...gStyle.label, color: T.mid }}>Nap routine started</label>
                <TimeSelect dark={isDark} value={nap.routine_start} onChange={(v) => updateNap(idx, "routine_start", v)} disabled={isCoach} placeholder="Select time…" />
              </div>
              {settleMins !== null && (
                <p style={{ fontSize: 12, color: T.gold, marginBottom: 8 }}>
                  ⏱ Took {fmtDuration(settleMins)} to fall asleep
                </p>
              )}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                <div>
                  <label style={{ ...gStyle.label, color: T.mid }}>Start</label>
                  <TimeSelect dark={isDark} value={nap.start} onChange={(v) => updateNap(idx, "start", v)} disabled={isCoach} placeholder="Start…" />
                </div>
                <div>
                  <label style={{ ...gStyle.label, color: T.mid }}>End</label>
                  <TimeSelect dark={isDark} value={nap.end} onChange={(v) => updateNap(idx, "end", v)} disabled={isCoach} placeholder="End…" />
                </div>
              </div>
              <div style={{ marginBottom: 10 }}>
                <label style={{ ...gStyle.label, color: T.mid }}>How did they fall asleep?</label>
                <SuggestField dark={isDark} value={nap.how_fell_asleep} suggestions={suggestionPools.howFellAsleep}
                  placeholder="e.g. fed to sleep, rocked, independently, with dummy..."
                  onChange={(v) => updateNap(idx, "how_fell_asleep", v)} disabled={isCoach} />
              </div>
              <div style={{ marginBottom: 10 }}>
                <label style={{ ...gStyle.label, color: T.mid }}>Where did they nap?</label>
                <SuggestField dark={isDark} value={nap.location} suggestions={suggestionPools.location}
                  placeholder="e.g. cot, pram, carrier, car, arms..."
                  onChange={(v) => updateNap(idx, "location", v)} disabled={isCoach} />
              </div>
              <div style={{ marginBottom: 10 }}>
                <label style={{ ...gStyle.label, color: T.mid }}>Did they need to be resettled or woken up?</label>
                <SuggestField dark={isDark} value={nap.resettled} suggestions={suggestionPools.resettled}
                  placeholder="e.g. no, once after 30 min, multiple times..."
                  onChange={(v) => updateNap(idx, "resettled", v)} disabled={isCoach} />
              </div>
              <div>
                <label style={{ ...gStyle.label, color: T.mid }}>Additional nap notes/how was their temperament on waking up?</label>
                <SuggestField dark={isDark} value={nap.notes} suggestions={suggestionPools.napNotes} minHeight={60}
                  placeholder="e.g. attempted to put them down earlier and it didn't work"
                  onChange={(v) => updateNap(idx, "notes", v)} disabled={isCoach} />
              </div>
                </div>
              </details>
            </div>
          );
        })}
      </div>

      {/* Daytime behaviour */}
      <DiarySection T={T} title="Daytime Behaviour & Activities"
        summary={(() => {
          const dn = (entry.daytime_notes || "").trim();
          return dn ? (dn.length > 60 ? dn.slice(0, 60).trim() + "…" : dn) : "Nothing added yet";
        })()}
        open={isSecOpen("day")} onToggle={() => toggleSec("day")}>
        <p style={{ fontSize: 12, color: T.muted, marginBottom: 12 }}>e.g. nursery/kindy, home all day, multiple meltdowns, good mood, teething, unwell...</p>
        <SuggestField dark={isDark} value={entry.daytime_notes} suggestions={suggestionPools.daytimeNotes} minHeight={80}
          placeholder="Notes about the day..."
          onChange={(v) => update("daytime_notes", v)} disabled={isCoach} />
      </DiarySection>

      {/* Bedtime */}
      <DiarySection T={T} title="Bedtime"
        summary={<>
          {entry.bed_time ? `Asleep at ${to12hLabel(entry.bed_time)}` : "Not logged yet"}
          {bedLive !== null && <span style={{ color: T.blue }}> · 😴 {fmtDuration(bedLive)} so far</span>}
        </>}
        quick={isLiveToday && !entry.bed_time
          ? <button type="button" style={quickBtn} onClick={fellAsleepNow}>😴 Fell asleep now</button> : null}
        alerts={bedFlag ? (
          <>
          {bedFlag && (
            <div style={{
              background: "#FDF3E3", border: "1px solid #E0B96A", borderRadius: 8,
              padding: "10px 12px", marginTop: 10, fontSize: 12.5, color: "#6B4A1F",
            }}>
              <strong>⚠️ That's a {fmtDuration(bedFlag.dur)} night — is that right?</strong>
              <div style={{ marginTop: 4, lineHeight: 1.45 }}>
                {bedFlag.suggestion
                  ? (bedFlag.suggestion.fixField === "start"
                      ? <>If you meant <strong>{to12hLabel(bedFlag.suggestion.fixValue)}</strong> for this bedtime, tonight would be {fmtDuration(bedFlag.suggestion.dur)}.</>
                      : <>If tomorrow's wake time was actually <strong>{to12hLabel(bedFlag.suggestion.fixValue)}</strong>, tonight would be {fmtDuration(bedFlag.suggestion.dur)}.</>)
                  : <>Please double-check the AM/PM on this bedtime and tomorrow's wake time.</>}
              </div>
              {bedFlag.suggestion && !isCoach && (
                <button
                  onClick={() => bedFlag.suggestion.fixField === "start"
                    ? update("bed_time", bedFlag.suggestion.fixValue)
                    : fixTomorrowWakeTime(bedFlag.suggestion.fixValue)}
                  style={{
                    marginTop: 8, padding: "6px 12px", borderRadius: 7,
                    border: "1px solid #C4714A", background: "#C4714A", color: "#FFFFFF",
                    fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: font.body,
                  }}>
                  Change {bedFlag.suggestion.fixField === "start" ? "bedtime" : "tomorrow's wake time"} to {to12hLabel(bedFlag.suggestion.fixValue)}
                </button>
              )}
            </div>
          )}
          </>
        ) : null}
        open={isSecOpen("bed")} onToggle={() => toggleSec("bed")}>
        {(() => {
          const lastNapEnd = [...(entry.naps || [])].reverse().find(n => n.end)?.end;
          const wwToBed = lastNapEnd && entry.bed_time
            ? diffMins(parseTime(lastNapEnd), parseTime(entry.bed_time)) : null;
          const wwFromWake = !lastNapEnd && entry.wake_time && entry.bed_time
            ? diffMins(parseTime(entry.wake_time), parseTime(entry.bed_time)) : null;
          return (wwToBed || wwFromWake) ? (
            <p style={{ fontSize: 12, color: T.gold, marginBottom: 12 }}>
              ⏱ Wake window to bed: {fmtDuration(wwToBed ?? wwFromWake)}
            </p>
          ) : null;
        })()}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          <div>
            <label style={{ ...gStyle.label, color: T.mid }}>Bedtime routine started</label>
            <TimeSelect dark={isDark} value={entry.routine_start_time} onChange={(v) => update("routine_start_time", v)} disabled={isCoach} placeholder="Select time…" />
          </div>
          <div>
            <label style={{ ...gStyle.label, color: T.mid }}>Time into bed <span style={{ fontWeight: 400, opacity: 0.75 }}>(optional)</span></label>
            <TimeSelect dark={isDark} value={entry.into_bed_time} onChange={(v) => update("into_bed_time", v)} disabled={isCoach} placeholder="Select time…" />
          </div>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label style={{ ...gStyle.label, color: T.mid }}>Time went to sleep</label>
          <div style={{ fontSize: 11, color: T.muted, margin: "-2px 0 6px" }}>
            Night sleep is worked out from this time to tomorrow's wake time, minus time awake overnight.
          </div>
          <TimeSelect dark={isDark} value={entry.bed_time} onChange={(v) => update("bed_time", v)} disabled={isCoach} placeholder="Select time…" />
          {bedLive !== null && (
            <p style={{ fontSize: 12, color: T.blue, marginTop: 8, marginBottom: 0 }}>
              😴 Asleep now — {fmtDuration(bedLive)} so far
            </p>
          )}
        </div>
        <div style={{ marginBottom: 12 }}>
          <label style={{ ...gStyle.label, color: T.mid }}>How did they fall asleep?</label>
          <SuggestField dark={isDark} value={entry.bedtime_how_fell_asleep} suggestions={suggestionPools.howFellAsleep}
            placeholder="e.g. fed to sleep, rocked, independently, with dummy..."
            onChange={(v) => update("bedtime_how_fell_asleep", v)} disabled={isCoach} />
        </div>
        <label style={{ ...gStyle.label, color: T.mid }}>General notes</label>
        <SuggestField dark={isDark} value={entry.notes} suggestions={suggestionPools.generalNotes} minHeight={80}
          placeholder="How was settling? Anything else to note..."
          onChange={(v) => update("notes", v)} disabled={isCoach} />
      </DiarySection>

      {/* Night wakes — its own card, with quick buttons that work while it's closed */}
      <DiarySection T={T} title="Night Wakes"
        summary={nightWakeSummary}
        quick={isLiveNight && !(openWake && openWakeCheck && openWakeCheck.stale)
          ? (openWake
              ? <button type="button" style={quickBtn} onClick={backAsleepNow}>💤 Back asleep now</button>
              : <button type="button" style={quickBtn} onClick={logWakingNow}>🌙 Log waking now</button>)
          : null}
        alerts={hasWakeNotice ? <>{wakeNotices}</> : null}
        open={isSecOpen("wakes")} onToggle={() => toggleSec("wakes")}>
        {nightInProgress ? (
          <div>
            <p style={{ fontSize: 13, color: T.mid, lineHeight: 1.5, margin: "0 0 10px" }}>
              It's still last night, so wakings you log now go on yesterday's diary, where this night's sleep is counted.
              {nwTotals.count > 0 ? ` So far: ${nwTotals.count} waking${nwTotals.count !== 1 ? "s" : ""}.` : ""}
            </p>
            <button type="button" style={{ ...gStyle.btnSecondary, padding: "8px 14px", fontSize: 13 }}
              onClick={() => changeDate(-1)}>
              Open yesterday's diary to see or edit them
            </button>
          </div>
        ) : (
          <>
        <div style={{ marginBottom: 12 }}>

          {/* Mode toggle — only one method's fields are ever active/saved at once */}
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <button
              onClick={() => !isCoach && setWakingMode("simple")}
              disabled={isCoach}
              style={{
                ...gStyle.btnSecondary, padding: "6px 12px", fontSize: 12,
                background: wakingMode === "simple" ? T.terracotta : "transparent",
                color: wakingMode === "simple" ? T.white : T.terracottaDark,
                borderColor: T.terracotta,
              }}>
              Quick totals
            </button>
            <button
              onClick={() => !isCoach && setWakingMode("detailed")}
              disabled={isCoach}
              style={{
                ...gStyle.btnSecondary, padding: "6px 12px", fontSize: 12,
                background: wakingMode === "detailed" ? T.terracotta : "transparent",
                color: wakingMode === "detailed" ? T.white : T.terracottaDark,
                borderColor: T.terracotta,
              }}>
              Log each waking
            </button>
          </div>

          {wakingMode === "simple" ? (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 2fr", gap: 12 }}>
              <div>
                <label style={{ ...gStyle.label, color: T.mid }}>Number of wakes</label>
                <select style={{ ...gStyle.input, cursor: "pointer", background: T.white, borderColor: T.border, color: T.dark }}
                  value={entry.night_wakings_count || ""}
                  onChange={(e) => update("night_wakings_count", e.target.value)}
                  disabled={isCoach}>
                  <option value="">—</option>
                  {Array.from({ length: 26 }, (_, i) => (
                    <option key={i} value={i}>{i}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ ...gStyle.label, color: T.mid }}>Total time awake overnight</label>
                <DurationSelect dark={isDark}
                  value={entry.night_wakings_awake_mins}
                  onChange={(v) => update("night_wakings_awake_mins", v)}
                  disabled={isCoach}
                  placeholder="Select duration…"
                />
              </div>
              <div>
                <label style={{ ...gStyle.label, color: T.mid }}>Night waking notes</label>
                <SuggestField dark={isDark} value={entry.night_wakings_notes} suggestions={suggestionPools.nightWakingNotes} multiline={false}
                  placeholder="e.g. awake 2am for 45 min, resettled with feed..."
                  onChange={(v) => update("night_wakings_notes", v)} disabled={isCoach} />
              </div>
            </div>
          ) : (
            <div>
              {(entry.night_wakings || []).map((w, idx) => {
                const dur = w.woke_at && w.back_asleep_at
                  ? diffMins(parseTime(w.woke_at), parseTime(w.back_asleep_at)) : null;
                const wakeFlag = implausibleDuration(w.woke_at, w.back_asleep_at, WAKING_MAX_PLAUSIBLE_MINS);
                return (
                  <div key={idx} style={{ borderTop: idx > 0 ? `1px solid ${T.border}` : "none", paddingTop: idx > 0 ? 12 : 0, marginTop: idx > 0 ? 12 : 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                      <span style={{ fontWeight: 700, fontSize: 13, color: T.mid }}>Waking {idx + 1}</span>
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        {dur !== null && <span style={gStyle.tag(T.blue, T.blueLight)}>{fmtDuration(dur)}</span>}
                        {!isCoach && (
                          <button onClick={() => removeWaking(idx)} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 16 }}>×</button>
                        )}
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                      <div>
                        <label style={{ ...gStyle.label, color: T.mid }}>Woke at</label>
                        <TimeSelect dark={isDark} value={w.woke_at} onChange={(v) => updateWaking(idx, "woke_at", v)} disabled={isCoach} placeholder="Time…" />
                      </div>
                      <div>
                        <label style={{ ...gStyle.label, color: T.mid }}>Back asleep at</label>
                        <TimeSelect dark={isDark} value={w.back_asleep_at} onChange={(v) => updateWaking(idx, "back_asleep_at", v)} disabled={isCoach} placeholder="Time…" />
                      </div>
                    </div>
                    {!isCoach && (
                      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                        <button type="button" onClick={() => updateWaking(idx, "woke_at", getCurrentTime())}
                          style={{ ...gStyle.btnSecondary, flex: 1, padding: "8px 10px", fontSize: 12 }}>
                          ▶ Woke now
                        </button>
                        <button type="button" onClick={() => updateWaking(idx, "back_asleep_at", getCurrentTime())}
                          style={{ ...gStyle.btnSecondary, flex: 1, padding: "8px 10px", fontSize: 12 }}>
                          ⏹ Asleep now
                        </button>
                      </div>
                    )}
                    {w.woke_at && !w.back_asleep_at && !runningCheck("waking", w.woke_at, w.id) && (
                      <p style={{ fontSize: 12, color: T.blue, marginTop: 8 }}>
                        👀 Awake now — {fmtDuration(diffMins(parseTime(w.woke_at), parseTime(nowTick)))} so far
                      </p>
                    )}
                    {wakeFlag && (
                      <div style={{
                        background: "#FDF3E3", border: "1px solid #E0B96A", borderRadius: 8,
                        padding: "10px 12px", marginTop: 10, fontSize: 12.5, color: "#6B4A1F",
                      }}>
                        <strong>⚠️ That's {fmtDuration(wakeFlag.dur)} awake — is that right?</strong>
                        {wakeFlag.suggestion && (
                          <div style={{ marginTop: 4, lineHeight: 1.45 }}>
                            If you meant <strong>{to12hLabel(wakeFlag.suggestion.fixValue)}</strong>, it would be {fmtDuration(wakeFlag.suggestion.dur)}.
                          </div>
                        )}
                        {wakeFlag.suggestion && !isCoach && (
                          <button
                            onClick={() => updateWaking(idx, wakeFlag.suggestion.fixField === "end" ? "back_asleep_at" : "woke_at", wakeFlag.suggestion.fixValue)}
                            style={{
                              marginTop: 8, padding: "6px 12px", borderRadius: 7,
                              border: "1px solid #C4714A", background: "#C4714A", color: "#FFFFFF",
                              fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: font.body,
                            }}>
                            Change to {to12hLabel(wakeFlag.suggestion.fixValue)}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              {!isCoach && (
                <button style={{ ...gStyle.btnSecondary, padding: "6px 12px", fontSize: 12, marginTop: (entry.night_wakings || []).length ? 12 : 0 }} onClick={addWaking}>
                  + Add waking
                </button>
              )}
              {detailedWakingTotals.count > 0 && (
                <p style={{ fontSize: 12, color: T.muted, marginTop: 10 }}>
                  {detailedWakingTotals.count} waking{detailedWakingTotals.count !== 1 ? "s" : ""} · {fmtDuration(detailedWakingTotals.mins)} total time awake
                  {detailedWakingTotals.open > 0 && (
                    <span style={{ color: "#6B4A1F" }}>
                      {" "}· ⏰ {detailedWakingTotals.open} wake{detailedWakingTotals.open !== 1 ? "s" : ""} not finished, so not included in the time awake. Add the "back asleep" time to include it.
                    </span>
                  )}
                </p>
              )}
              <div style={{ marginTop: 12 }}>
                <label style={{ ...gStyle.label, color: T.mid }}>Night waking notes</label>
                <SuggestField dark={isDark} value={entry.night_wakings_notes} suggestions={suggestionPools.nightWakingNotes} multiline={false}
                  placeholder="e.g. awake 2am for 45 min, resettled with feed..."
                  onChange={(v) => update("night_wakings_notes", v)} disabled={isCoach} />
              </div>
            </div>
          )}
        </div>
          </>
        )}
      </DiarySection>

      <DiaryQuickLog clientId={clientId} date={selectedDate} isCoach={isCoach} T={T} night={nightSummary} />

      {/* Exclude this day from analysis — saved on the diary row itself
          (not an ephemeral view-only choice) so it's set right when the
          rough day happens and shows up for both sides regardless of who's
          looking at the Analysis tab later. Either side can toggle it. */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12,
        background: entry.exclude_from_analysis ? T.dangerLight : T.white,
        border: `1px solid ${entry.exclude_from_analysis ? T.danger : T.border}`,
        borderRadius: 12, padding: "14px 18px", marginBottom: 20,
      }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 13, color: entry.exclude_from_analysis ? T.danger : T.dark }}>
            🚫 Exclude this day from data analysis
          </div>
          <div style={{ fontSize: 11, color: T.muted, marginTop: 2 }}>
            Leaves this day out of averages, charts and comparisons on the Analysis tab — e.g. illness, travel, or an otherwise off day.
          </div>
        </div>
        <button
          type="button"
          onClick={() => update("exclude_from_analysis", !entry.exclude_from_analysis)}
          aria-label="Toggle exclude this day from analysis"
          style={{
            flexShrink: 0, width: 46, height: 26, borderRadius: 13, border: "none", cursor: "pointer",
            background: entry.exclude_from_analysis ? T.danger : "rgba(107,143,168,0.3)",
            position: "relative",
          }}
        >
          <span style={{
            position: "absolute", top: 3, left: entry.exclude_from_analysis ? 23 : 3,
            width: 20, height: 20, borderRadius: "50%", background: "#FFFFFF",
            boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
          }} />
        </button>
      </div>

      {/* Date nav (bottom) */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 20, marginBottom: 20 }}>
        <button onClick={() => changeDate(-1)} style={{ ...gStyle.btnSecondary, padding: "8px 14px" }}>←</button>
        <input type="date" style={{ ...gStyle.input, flex: 1, textAlign: "center", background: T.white, borderColor: T.border, color: T.dark }}
          value={selectedDate} onChange={(e) => handleDateChange(e.target.value)}
          max={today()}
        />
        <button onClick={() => changeDate(1)} style={{ ...gStyle.btnSecondary, padding: "8px 14px" }}
          disabled={selectedDate >= today()}>→</button>
      </div>

      {/* Save indicator */}
      {!isCoach && (
        <p style={{ textAlign: "center", fontSize: 12, color: (savedMsg || syncedMsg) ? T.success : T.muted }}>
          {savedMsg ? "✓ Saved automatically" : syncedMsg ? "↻ Updated with changes from another device" : saving ? "Saving…" : "Changes save automatically"}
        </p>
      )}
      <p style={{ textAlign: "center", fontSize: 10, color: T.muted, opacity: 0.6, marginTop: 2 }}>
        App version: {APP_BUILD}
      </p>
    </div>
  );
}

// ── SLEEP ANALYSIS ───────────────────────────────────────────────────────────
function SleepAnalysis({ client, isCoach }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [iosHelpOpen, setIosHelpOpen] = useState(false);

  // Date range filter — narrows the charts/summary/table to a window within the full diary.
  const [rangeStart, setRangeStart] = useState("");
  const [rangeEnd, setRangeEnd] = useState("");

  // Compare mode — put a "before" and "after" period side by side for client-facing snapshots.
  const [compareOpen, setCompareOpen] = useState(false);
  const [periodAStart, setPeriodAStart] = useState("");
  const [periodAEnd, setPeriodAEnd] = useState("");
  const [periodBStart, setPeriodBStart] = useState("");
  const [periodBEnd, setPeriodBEnd] = useState("");
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  // The comparison table most recently shared with this client (client view only) —
  // fetched from Supabase, not the coach's live-edited period pickers.
  const [sharedComparison, setSharedComparison] = useState(null);
  // Client-facing "Your Progress" card — starts open, collapsible down to just the title.
  const [progressOpen, setProgressOpen] = useState(true);
  // The headline is auto-generated from whichever periods are selected, but
  // Chloé can edit it before sharing — this holds her edits, re-seeded from
  // the auto text whenever the underlying periods (and therefore the
  // suggested sentence) change, per the render-phase check near `headline` below.
  const [editedHeadline, setEditedHeadline] = useState("");
  // Tracks the last auto-generated headline seen, so the render-phase check
  // below (not a useEffect — this runs before the loading/no-data early
  // returns, and hooks can't come after those) can tell when the periods
  // changed and it's time to re-seed `editedHeadline` with a fresh suggestion.
  const [prevAutoHeadline, setPrevAutoHeadline] = useState(null);
  // The child's name (from intake), not the parent/login name in `client.name`
  // — used in the auto-generated headline so it reads "With Emma, ..." rather
  // than the parent's name.
  const [childName, setChildName] = useState(null);
  useEffect(() => {
    supabase.from("intake_responses").select("child_name").eq("client_id", client.id).maybeSingle()
      .then(({ data }) => setChildName(data?.child_name || null));
  }, [client.id]);

  useEffect(() => {
    supabase.from("sleep_diary").select("*")
      .eq("client_id", client.id)
      .order("date", { ascending: true })
      .then(({ data }) => {
        setEntries(data || []);
        setLoading(false);
      });
  }, [client.id]);

  // Pulls whatever comparison was last shared — rendered read-only on the
  // client side, and used on the coach side just to show "last shared at…".
  const loadSharedComparison = () => {
    supabase.from("shared_comparisons").select("*")
      .eq("client_id", client.id).maybeSingle()
      .then(({ data }) => setSharedComparison(data || null));
  };
  useEffect(() => { loadSharedComparison(); }, [client.id]);

  if (loading) return <p style={{ color: C.muted, padding: 40 }}>Loading analysis…</p>;
  if (entries.length === 0) return (
    <div style={{ ...gStyle.card, textAlign: "center", padding: 48, color: C.muted }}>
      No sleep diary entries yet for this client.
    </div>
  );

  // ── Compute metrics per day ──────────────────────────────
  // Each row is one DIARY DAY, the same as the Sleep Diary: that day's naps plus the night that
  // starts at that day's bedtime ("Tonight's sleep" in the diary). The night is finished off by
  // the NEXT calendar day's wake time, so the newest day shows no night sleep (and is left out of
  // the averages) until the following morning's wake time has been logged.
  // Night wakings are counted on the same row, so a row's night sleep and wakes are the same night.

  const days = entries.map((e, idx) => {
    const napMins = e.total_nap_mins || 0;
    const napCount = Array.isArray(e.naps) ? e.naps.filter(n => n.start && n.end).length : 0;

    // Night = this day's bedtime -> the next calendar day's wake time, less awake time inside the
    // night (worked out exactly as the diary's "Tonight's sleep" does). Matching on the next
    // CALENDAR DAY, not "the next row", stops nights being mis-paired when a day has no entry.
    // A night that works out to nothing is treated as missing, not 0.
    const nextEntry = entries.find((x) => x.date === offsetDate(e.date, 1)) || null;
    const backwardNightMins = nextEntry ? nightFigures(e, nextEntry.wake_time).night : null;

    // Only include a total if we have BOTH nap and night data
    const totalMins = backwardNightMins !== null
      ? napMins + backwardNightMins
      : null; // null = incomplete, excluded from averages

    // Wake windows: time from wake to first nap, between naps, last nap to bed
    const wakeWindows = [];
    const naps = Array.isArray(e.naps) ? e.naps.filter(n => n.start && n.end) : [];
    if (e.wake_time && naps.length > 0 && naps[0].start) {
      const ww = diffMins(parseTime(e.wake_time), parseTime(naps[0].start));
      if (ww > 0 && ww < 600) wakeWindows.push(ww);
    }
    for (let i = 0; i < naps.length - 1; i++) {
      if (naps[i].end && naps[i+1].start) {
        const ww = diffMins(parseTime(naps[i].end), parseTime(naps[i+1].start));
        if (ww > 0 && ww < 600) wakeWindows.push(ww);
      }
    }
    const lastNapEnd = naps.length > 0 ? naps[naps.length-1].end : null;
    if (lastNapEnd && e.bed_time) {
      const ww = diffMins(parseTime(lastNapEnd), parseTime(e.bed_time));
      if (ww > 0 && ww < 600) wakeWindows.push(ww);
    }
    const avgWW = wakeWindows.length > 0
      ? Math.round(wakeWindows.reduce((a,b) => a+b,0) / wakeWindows.length) : null;

    // Detailed-mode nights: work the count out from the logged wakes themselves so that
    // wakes with no "back asleep" time are counted (and flagged), including on past days.
    const detailedOf = (x) => (x && x.night_wakings_mode === "detailed" && Array.isArray(x.night_wakings))
      ? calcDetailedWakings(x.night_wakings) : null;
    const ownWakes = detailedOf(e);
    const nightWakings = ownWakes
      ? ownWakes.count
      : (e.night_wakings_count !== null && e.night_wakings_count !== ""
        ? parseInt(e.night_wakings_count) : null);
    const openWakes = ownWakes ? ownWakes.open : 0;            // unfinished wakes logged on this date
    const nightOpenWakes = ownWakes ? ownWakes.open : 0;        // unfinished wakes behind this row's "Night Sleep"
    const wakeTime = e.wake_time || null;
    const bedTime = e.bed_time || null;

    return {
      date: e.date,
      label: new Date(e.date + "T00:00:00").toLocaleDateString("en-AU", { day: "numeric", month: "short" }),
      napMins,
      nightMins: backwardNightMins,
      totalMins,
      napCount, avgWW, nightWakings, wakeTime, bedTime,
      openWakes, nightOpenWakes,
      excluded: !!e.exclude_from_analysis,
      tags: e.tags || [],
    };
  });

  // Plain-text labels for a day's context tags, e.g. "Unwell, Teething" —
  // no emoji here, this feeds the Daily Breakdown table column.
  const tagLabels = (tags) => (tags || []).map(k => DIARY_TAGS.find(t => t.key === k)?.label).filter(Boolean).join(", ");

  // ── Averages — Option D: exclude incomplete days (null values) ────────────
  const avg = (arr) => {
    // Filter out nulls AND zeros — only average days with real data
    const valid = arr.filter(v => v !== null && v > 0);
    return valid.length > 0 ? Math.round(valid.reduce((a,b) => a+b,0) / valid.length) : null;
  };

  // Builds the same set of averages for any subset of `days` — used for the
  // main (date-range-filtered) view and for each side of the period comparison.
  const summarize = (subset) => ({
    avgNap:      avg(subset.map(d => d.napMins)),
    avgNight:    avg(subset.map(d => d.nightMins)),
    avgTotal:    avg(subset.map(d => d.totalMins)),
    avgNapCount: avg(subset.map(d => d.napCount)),
    avgWW:       avg(subset.map(d => d.avgWW)),
    avgNightWakings: avg(subset.map(d => d.nightWakings)),
    completeDays: subset.filter(d => d.totalMins !== null).length,
    dayCount: subset.length,
  });

  // ── Date range filter — narrows which days feed the summary/charts/table ──
  // minDate/maxDate stay based on the FULL history (unaffected by excluded
  // days) so the date pickers/presets keep their normal bounds; the exclusion
  // only removes those days from the actual calculations below. "Excluded"
  // is now the `exclude_from_analysis` flag saved on the diary row itself
  // (toggled in the Sleep Diary tab) rather than a view-only selection here.
  const minDate = days[0].date;
  const maxDate = days[days.length - 1].date;
  const activeDays = days.filter(d => !d.excluded);
  const excludedCount = days.length - activeDays.length;
  const effStart = rangeStart || minDate;
  const effEnd   = rangeEnd   || maxDate;
  const filteredDays = activeDays.filter(d => d.date >= effStart && d.date <= effEnd);
  const isFiltered = effStart !== minDate || effEnd !== maxDate;
  const fmtDateLabel = (dstr) => new Date(dstr + "T00:00:00").toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });

  const applyPreset = (preset) => {
    if (preset === "all") { setRangeStart(""); setRangeEnd(""); return; }
    if (preset === "first7")  { setRangeStart(minDate); setRangeEnd(offsetDate(minDate, 6) > maxDate ? maxDate : offsetDate(minDate, 6)); return; }
    if (preset === "last7")   { setRangeStart(offsetDate(maxDate, -6) < minDate ? minDate : offsetDate(maxDate, -6)); setRangeEnd(maxDate); return; }
    if (preset === "first14") { setRangeStart(minDate); setRangeEnd(offsetDate(minDate, 13) > maxDate ? maxDate : offsetDate(minDate, 13)); return; }
    if (preset === "last14")  { setRangeStart(offsetDate(maxDate, -13) < minDate ? minDate : offsetDate(maxDate, -13)); setRangeEnd(maxDate); return; }
  };

  const summary = summarize(filteredDays);
  const { avgNap, avgNight, avgTotal, avgNapCount, avgWW, avgNightWakings, completeDays } = summary;

  // ── Plain-language trend sentence — visible to coach AND client ───────────
  // Unlike Compare Periods (coach-only, manual date pickers, a full delta
  // table), this is a small always-on "here's roughly how things are
  // trending" sentence so a client sees something meaningful the moment they
  // open the tab, without needing to set anything up themselves. It splits
  // whatever range is currently selected into an early slice and a late
  // slice and only mentions a metric if it actually moved by a meaningful
  // amount, so a flat/steady patch doesn't produce a misleading sentence.
  const insightWindow = Math.min(7, Math.floor(filteredDays.length / 2));
  let insightSentence = "";
  if (insightWindow >= 2) {
    const earlySummary = summarize(filteredDays.slice(0, insightWindow));
    const lateSummary = summarize(filteredDays.slice(-insightWindow));
    const bits = [];
    if (earlySummary.avgNightWakings !== null && lateSummary.avgNightWakings !== null && earlySummary.avgNightWakings !== lateSummary.avgNightWakings) {
      bits.push(`night wakings have gone from ${earlySummary.avgNightWakings} to ${lateSummary.avgNightWakings} times a night`);
    }
    if (earlySummary.avgTotal !== null && lateSummary.avgTotal !== null && Math.abs(lateSummary.avgTotal - earlySummary.avgTotal) >= 10) {
      const dir = lateSummary.avgTotal > earlySummary.avgTotal ? "up" : "down";
      bits.push(`total sleep is ${dir} from ${fmtDuration(earlySummary.avgTotal)} to ${fmtDuration(lateSummary.avgTotal)} a day`);
    }
    if (earlySummary.avgNight !== null && lateSummary.avgNight !== null && Math.abs(lateSummary.avgNight - earlySummary.avgNight) >= 10) {
      const dir = lateSummary.avgNight > earlySummary.avgNight ? "up" : "down";
      bits.push(`night sleep is ${dir} from ${fmtDuration(earlySummary.avgNight)} to ${fmtDuration(lateSummary.avgNight)}`);
    }
    if (bits.length > 0) {
      insightSentence = `Over this period, ${bits.slice(0, 2).join(", and ")}.`;
    }
  }

  // ── Compare two periods (e.g. "when we started" vs "now") ─────────────────
  const totalSpanDays = Math.max(0, daysBetween(minDate, maxDate));
  const defaultWindow = Math.min(6, totalSpanDays); // 7-day window by default
  const pAStart = periodAStart || minDate;
  const pAEnd   = periodAEnd   || offsetDate(minDate, defaultWindow);
  const pBStart = periodBStart || offsetDate(maxDate, -defaultWindow);
  const pBEnd   = periodBEnd   || maxDate;
  const periodADays = activeDays.filter(d => d.date >= pAStart && d.date <= pAEnd);
  const periodBDays = activeDays.filter(d => d.date >= pBStart && d.date <= pBEnd);
  const summaryA = summarize(periodADays);
  const summaryB = summarize(periodBDays);

  const compareMetrics = [
    { key: "avgNightWakings", label: "Night wakings",       unit: "count", direction: "lower" },
    { key: "avgNight",        label: "Night sleep",         unit: "mins",  direction: "higher" },
    { key: "avgTotal",        label: "Total sleep (24h)",   unit: "mins",  direction: "higher" },
    { key: "avgNap",          label: "Nap sleep",           unit: "mins",  direction: "higher" },
    { key: "avgWW",           label: "Wake window",         unit: "mins",  direction: "neutral" },
  ];
  const fmtCompareVal = (v, unit) => v === null ? "—" : unit === "mins" ? fmtDuration(v) : `${v}×`;
  const fmtCompareDelta = (d, unit) => {
    if (d === null) return "—";
    if (d === 0) return unit === "mins" ? "0m" : "0";
    const sign = d > 0 ? "+" : "-";
    return sign + (unit === "mins" ? fmtDuration(Math.abs(d)) : `${Math.abs(d)}`);
  };

  const headlineParts = [];
  if (summaryA.avgNightWakings !== null && summaryB.avgNightWakings !== null) {
    headlineParts.push(`average night wakings went from ${summaryA.avgNightWakings} to ${summaryB.avgNightWakings} times a night`);
  }
  if (summaryA.avgTotal !== null && summaryB.avgTotal !== null) {
    headlineParts.push(`total sleep moved from ${fmtDuration(summaryA.avgTotal)} to ${fmtDuration(summaryB.avgTotal)} a day`);
  }
  // Child's name (from intake), not client.name — client.name is the parent/
  // login name, and "With Emma, ..." reads better than "With Sarah, ...".
  // Falls back to client.name if intake hasn't been completed yet.
  const headlineName = childName || client.name;
  const headline = headlineParts.length > 0 ? `With ${headlineName}, ${headlineParts.join(", and ")}.` : "";

  // The suggested sentence re-populates whenever the underlying periods
  // change (i.e. whenever the auto-generated `headline` changes) — Chloé can
  // then edit freely on top of that suggestion before copying or sharing.
  // This is a render-phase state adjustment rather than a useEffect, since a
  // hook can't be called after the loading/no-data early returns above.
  if (headline !== prevAutoHeadline) {
    setPrevAutoHeadline(headline);
    setEditedHeadline(headline);
  }

  const copyHeadline = () => {
    if (!editedHeadline) return;
    try {
      navigator.clipboard.writeText(editedHeadline);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  // Pushes the current Period A/B comparison table (not just the headline)
  // to the client's own Analysis tab, replacing whatever was shared before —
  // one row per client (upsert on client_id), so there's always exactly one
  // "current" shared snapshot rather than a growing history.
  const shareWithClient = async () => {
    await supabase.from("shared_comparisons").upsert({
      client_id: client.id,
      period_a_start: pAStart, period_a_end: pAEnd,
      period_b_start: pBStart, period_b_end: pBEnd,
      summary_a: summaryA, summary_b: summaryB,
      headline: editedHeadline || null,
      shared_at: new Date().toISOString(),
    }, { onConflict: "client_id" });
    setShared(true);
    loadSharedComparison();
    setTimeout(() => setShared(false), 1500);
  };

  // ── SVG line chart helper ─────────────────────────────────
  const LineChart = ({ data, color, label, yLabel }) => {
    // Count charts use a fixed scale starting at zero (a count can't be negative, and zero is a
    // real value: a night with no wakings should show as 0, not disappear from the line).
    const FIXED = { naps: { min: 0, max: 10, step: 2 }, wakings: { min: 0, max: 25, step: 5 } }[yLabel] || null;
    const hasValue = (d) => d.value !== null && d.value !== undefined && (FIXED ? d.value >= 0 : d.value > 0);
    const valid = data.filter(hasValue);
    if (valid.length < 2) return (
      <div style={{ textAlign: "center", color: C.muted, fontSize: 13, padding: "20px 0" }}>
        Not enough data to show trend
      </div>
    );
    const W = 560, H = 160, PAD = { top: 16, right: 16, bottom: 36, left: 48 };
    const minV = Math.min(...valid.map(d => d.value));
    const maxV = Math.max(...valid.map(d => d.value));
    const rangeV = maxV - minV || 60;
    // Other charts: a little breathing room above and below the data, but never below zero
    const yMin = FIXED ? FIXED.min : Math.max(0, minV - 15);
    const ySpan = FIXED ? FIXED.max - FIXED.min : (minV - 15 + rangeV + 30) - yMin;
    const xScale = (i) => PAD.left + (i / (data.length - 1)) * (W - PAD.left - PAD.right);
    const yScale = (v) => {
      const clamped = FIXED ? Math.min(Math.max(v, FIXED.min), FIXED.max) : v; // keep a stray huge value on the chart
      return PAD.top + (1 - (clamped - yMin) / ySpan) * (H - PAD.top - PAD.bottom);
    };

    const points = data.map((d, i) => ({
      x: xScale(i), y: hasValue(d) ? yScale(d.value) : null, ...d,
    }));
    const validPoints = points.filter(p => p.y !== null);
    const pathD = validPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

    // Y axis ticks
    const ticks = 4;
    const tickVals = FIXED
      ? Array.from({ length: Math.round((FIXED.max - FIXED.min) / FIXED.step) + 1 }, (_, i) => FIXED.min + i * FIXED.step)
      : Array.from({ length: ticks }, (_, i) => Math.round(yMin + (i / (ticks - 1)) * ySpan));

    return (
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", overflow: "visible" }}>
        {/* Grid lines */}
        {tickVals.map(v => (
          <line key={v} x1={PAD.left} x2={W - PAD.right}
            y1={yScale(v)} y2={yScale(v)}
            stroke={C.border} strokeWidth="1" />
        ))}
        {/* Y axis labels */}
        {tickVals.map(v => (
          <text key={v} x={PAD.left - 6} y={yScale(v) + 4}
            textAnchor="end" fontSize="10" fill={C.muted}>
            {yLabel === "mins" ? fmtDuration(v) : yLabel === "time" ? fromMin(v) : v}
          </text>
        ))}
        {/* X axis labels — show every other one if many entries */}
        {points.map((p, i) => (
          (i % Math.ceil(points.length / 10) === 0) && (
            <text key={i} x={p.x} y={H - 4}
              textAnchor="middle" fontSize="9" fill={C.muted}>
              {p.label}
            </text>
          )
        ))}
        {/* Line */}
        <path d={pathD} fill="none" stroke={color} strokeWidth="2.5"
          strokeLinecap="round" strokeLinejoin="round" />
        {/* Dots */}
        {validPoints.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="4" fill={color} stroke="white" strokeWidth="1.5">
            <title>{p.label}: {yLabel === "mins" ? fmtDuration(p.value) : yLabel === "time" ? (p.displayValue || fromMin(p.value)) : yLabel === "naps" ? p.value + " naps" : yLabel === "wakings" ? p.value + " wakings" : p.value}</title>
          </circle>
        ))}
        {/* Average line */}
        {avg([...valid.map(d => d.value)]) && (
          <line x1={PAD.left} x2={W - PAD.right}
            y1={yScale(avg(valid.map(d => d.value)))}
            y2={yScale(avg(valid.map(d => d.value)))}
            stroke={color} strokeWidth="1" strokeDasharray="4 4" opacity="0.5" />
        )}
      </svg>
    );
  };

  const charts = [
    {
      label: "Total Nap Sleep",
      avg: avgNap,
      color: C.blue,
      data: filteredDays.map(d => ({ label: d.label, value: d.napMins })),
      yLabel: "mins",
    },
    {
      label: "Night Sleep",
      avg: avgNight,
      color: C.terracotta,
      data: filteredDays.map(d => ({ label: d.label, value: d.nightMins })),
      yLabel: "mins",
    },
    {
      label: "Total Sleep in 24h",
      avg: avgTotal,
      color: C.gold,
      data: filteredDays.map(d => ({ label: d.label, value: d.totalMins })),
      yLabel: "mins",
    },
    {
      label: "Number of Naps",
      avg: avgNapCount,
      color: C.blueDark,
      data: filteredDays.map(d => ({ label: d.label, value: d.napCount })),
      yLabel: "naps",
    },
    {
      label: "Average Wake Window",
      avg: avgWW,
      color: C.terracottaDark,
      data: filteredDays.map(d => ({ label: d.label, value: d.avgWW })),
      yLabel: "mins",
    },
    {
      label: "Night Wakings",
      avg: avgNightWakings,
      color: C.blueDark,
      data: filteredDays.map(d => ({ label: d.label, value: d.nightWakings })),
      yLabel: "wakings",
    },
    {
      label: "Morning Wake Time",
      avg: null,
      color: C.gold,
      data: filteredDays.map(d => ({
        label: d.label,
        value: d.wakeTime ? parseTime(d.wakeTime) : null,
        displayValue: d.wakeTime ? (() => { const p = parse24ToWheel(d.wakeTime); return p.h !== null ? `${p.h}:${String(p.m).padStart(2,"0")} ${p.ampm.toUpperCase()}` : d.wakeTime; })() : null,
      })),
      yLabel: "time",
    },
    {
      label: "Time Went to Sleep",
      avg: null,
      color: C.terracottaDark,
      data: filteredDays.map(d => ({
        label: d.label,
        value: d.bedTime ? parseTime(d.bedTime) : null,
        displayValue: d.bedTime ? (() => { const p = parse24ToWheel(d.bedTime); return p.h !== null ? `${p.h}:${String(p.m).padStart(2,"0")} ${p.ampm.toUpperCase()}` : d.bedTime; })() : null,
      })),
      yLabel: "time",
    },
  ];

  return (
    <div>
      {/* Print button */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}
        className="no-print">
        <div>
          <h2 style={{ fontFamily: font.display, fontSize: 22, color: C.terracotta, margin: 0 }}>
            Sleep Analysis
          </h2>
          <p style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>
            {filteredDays.length} of {days.length} days logged shown{excludedCount > 0 ? ` (${excludedCount} excluded — see the Sleep Diary tab)` : ""} · {completeDays} complete · averages exclude incomplete days
          </p>
        </div>
        <button
          style={{ ...gStyle.btnGold, display: "flex", alignItems: "center", gap: 8 }}
          onClick={() => printOrGuide(setIosHelpOpen)}
        >
          🖨 Print / Save as PDF
        </button>
      </div>

      {/* Print header — only shows when printing */}
      <div className="print-only" style={{ display: "none", marginBottom: 24 }}>
        <div style={{ fontFamily: font.display, fontSize: 24, color: C.terracotta }}>Signs for Sleep</div>
        <div style={{ fontSize: 12, color: C.gold, letterSpacing: "0.05em" }}>Supporting sleep through connection and communication.</div>
        <div style={{ marginTop: 8, fontSize: 16, fontWeight: 700 }}>Sleep Analysis — {client.name}</div>
        <div style={{ fontSize: 12, color: C.muted }}>Showing {fmtDateLabel(effStart)} – {fmtDateLabel(effEnd)} · Generated {new Date().toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" })}</div>
        <hr style={{ borderColor: C.border, margin: "12px 0" }} />
      </div>

      {/* Date range filter */}
      <div className="no-print" style={{ ...gStyle.card, marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 14 }}>
          <div>
            <label style={gStyle.label}>Date range</label>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input type="date" style={gStyle.input} value={effStart}
                min={minDate} max={effEnd}
                onChange={(e) => setRangeStart(e.target.value)} />
              <span style={{ color: C.muted, fontSize: 13 }}>to</span>
              <input type="date" style={gStyle.input} value={effEnd}
                min={effStart} max={maxDate}
                onChange={(e) => setRangeEnd(e.target.value)} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {[
              { label: "All time", fn: "all" },
              { label: "First 7 days", fn: "first7" },
              { label: "Last 7 days", fn: "last7" },
              { label: "First 14 days", fn: "first14" },
              { label: "Last 14 days", fn: "last14" },
            ].map(p => (
              <button key={p.label} onClick={() => applyPreset(p.fn)}
                style={{ ...gStyle.btnSecondary, padding: "8px 14px", fontSize: 12 }}>
                {p.label}
              </button>
            ))}
            {isCoach && (
              <button onClick={() => setCompareOpen(o => !o)}
                style={{ ...gStyle.btnGold, padding: "8px 14px", fontSize: 12 }}>
                {compareOpen ? "Hide comparison" : "📊 Compare periods"}
              </button>
            )}
          </div>
        </div>
        {isFiltered && (
          <p style={{ fontSize: 12, color: C.terracotta, marginTop: 12, marginBottom: 0 }}>
            Showing a custom range — {fmtDateLabel(effStart)} to {fmtDateLabel(effEnd)} ({filteredDays.length} days).{" "}
            <button onClick={() => applyPreset("all")}
              style={{ background: "none", border: "none", color: C.terracotta, textDecoration: "underline", cursor: "pointer", fontSize: 12, padding: 0 }}>
              Reset to all time
            </button>
          </p>
        )}
        {excludedCount > 0 && (
          <p style={{ fontSize: 12, color: C.danger, marginTop: 12, marginBottom: 0 }}>
            🚫 {excludedCount} day{excludedCount !== 1 ? "s" : ""} excluded from the numbers below — toggled from the Sleep Diary tab on the day in question.
          </p>
        )}
        {filteredDays.some(d => d.openWakes > 0) && (() => {
          const nights = filteredDays.filter(d => d.openWakes > 0);
          const many = nights.length !== 1;
          return (
            <p style={{ fontSize: 12, color: "#6B4A1F", marginTop: 12, marginBottom: 0, lineHeight: 1.5 }}>
              ⏰ {nights.length} night{many ? "s" : ""} ({nights.map(d => d.label).join(", ")}) {many ? "have" : "has"} night wakes with no
              "back asleep" time. They're counted as wakings, but the time awake is missing, so {many ? "those nights'" : "that night's"} sleep
              may look a little longer than it was. Marked * in the Daily Breakdown.
            </p>
          );
        })()}
      </div>

      {/* Plain-language trend sentence — visible to coach and client alike */}
      {insightSentence && (
        <div style={{ ...gStyle.card, marginBottom: 20, background: C.blueLight, border: "none" }}>
          <p style={{ fontSize: 14, color: C.blueDark, lineHeight: 1.5, margin: 0, fontStyle: "italic" }}>
            💡 {insightSentence}
          </p>
        </div>
      )}

      {/* Client view of whatever comparison Chloé last shared — a fixed
          snapshot from the database, independent of the date-range filter
          above, using the same table layout as her Compare Periods tool. */}
      {!isCoach && sharedComparison && (
        <div style={{ ...gStyle.card, marginBottom: 24, background: C.cream }}>
          {/* Collapsible — starts open, collapses down to just the title so a
              client can tuck it away without losing it. */}
          <button type="button" onClick={() => setProgressOpen(o => !o)} style={{
            width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center",
            background: "none", border: "none", cursor: "pointer", padding: 0, fontFamily: font.body,
          }}>
            <h3 style={{ fontFamily: font.display, color: C.dark, margin: 0, fontSize: 16 }}>
              Your Progress
            </h3>
            <span style={{ color: C.gold, fontSize: 12 }}>{progressOpen ? "▲" : "▼"}</span>
          </button>
          {progressOpen && (
            <>
              <p style={{ fontSize: 12, color: C.muted, margin: "4px 0 16px" }}>
                Shared by Chloé on {new Date(sharedComparison.shared_at).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}
              </p>
              <div style={{ background: C.white, borderRadius: 12, border: `1px solid ${C.border}`, overflow: "hidden" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr", padding: "10px 14px", background: C.cream, fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  <div>Metric</div>
                  <div style={{ textAlign: "right" }}>Before</div>
                  <div style={{ textAlign: "right" }}>After</div>
                  <div style={{ textAlign: "right" }}>Change</div>
                </div>
                {compareMetrics.map((m, i) => {
                  const aVal = sharedComparison.summary_a?.[m.key] ?? null;
                  const bVal = sharedComparison.summary_b?.[m.key] ?? null;
                  const d = (aVal !== null && bVal !== null) ? bVal - aVal : null;
                  const improved = d !== null && d !== 0 && m.direction !== "neutral" && (m.direction === "lower" ? d < 0 : d > 0);
                  const worsened = d !== null && d !== 0 && m.direction !== "neutral" && (m.direction === "lower" ? d > 0 : d < 0);
                  const deltaColor = improved ? C.success : worsened ? C.blue : C.mid;
                  const pct = (aVal && bVal !== null && aVal !== 0) ? Math.round(((bVal - aVal) / aVal) * 100) : null;
                  return (
                    <div key={m.key} style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr", padding: "10px 14px", borderTop: `1px solid ${C.border}`, fontSize: 13, background: i % 2 === 0 ? C.white : C.cream, alignItems: "center" }}>
                      <div style={{ color: C.dark, fontWeight: 600 }}>{m.label}</div>
                      <div style={{ textAlign: "right", color: C.blueDark }}>{fmtCompareVal(aVal, m.unit)}</div>
                      <div style={{ textAlign: "right", color: C.terracottaDark, fontWeight: 700 }}>{fmtCompareVal(bVal, m.unit)}</div>
                      <div style={{ textAlign: "right", color: deltaColor, fontWeight: 700 }}>
                        {fmtCompareDelta(d, m.unit)}{pct !== null && d !== 0 ? ` (${pct > 0 ? "+" : ""}${pct}%)` : ""}
                      </div>
                    </div>
                  );
                })}
              </div>
              <p style={{ fontSize: 11, color: C.muted, marginTop: 10 }}>
                Before: {fmtDateLabel(sharedComparison.period_a_start)} – {fmtDateLabel(sharedComparison.period_a_end)} &nbsp;|&nbsp;
                After: {fmtDateLabel(sharedComparison.period_b_start)} – {fmtDateLabel(sharedComparison.period_b_end)}
              </p>
              {sharedComparison.headline && (
                <div style={{ marginTop: 16, background: C.terracottaLight, borderRadius: 10, padding: "14px 16px" }}>
                  <div style={{ fontSize: 14, color: C.terracottaDark, fontStyle: "italic", lineHeight: 1.5 }}>
                    "{sharedComparison.headline}"
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Compare two periods — e.g. "when we started" vs "now" — coach-only */}
      {isCoach && compareOpen && (
        <div style={{ ...gStyle.card, marginBottom: 24, background: C.cream }}>
          <h3 style={{ fontFamily: font.display, color: C.dark, margin: "0 0 4px", fontSize: 16 }}>
            Compare Two Periods
          </h3>
          <p style={{ fontSize: 12, color: C.muted, marginBottom: 16 }}>
            Pick a "before" and "after" window to show a client's progress at a glance.
          </p>

          <div className="no-print" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 18 }}>
            <div>
              <label style={{ ...gStyle.label, color: C.blueDark }}>Period A — before</label>
              <div style={{ display: "flex", gap: 8 }}>
                <input type="date" style={gStyle.input} value={pAStart}
                  min={minDate} max={pAEnd}
                  onChange={(e) => setPeriodAStart(e.target.value)} />
                <input type="date" style={gStyle.input} value={pAEnd}
                  min={pAStart} max={maxDate}
                  onChange={(e) => setPeriodAEnd(e.target.value)} />
              </div>
            </div>
            <div>
              <label style={{ ...gStyle.label, color: C.terracottaDark }}>Period B — after</label>
              <div style={{ display: "flex", gap: 8 }}>
                <input type="date" style={gStyle.input} value={pBStart}
                  min={minDate} max={pBEnd}
                  onChange={(e) => setPeriodBStart(e.target.value)} />
                <input type="date" style={gStyle.input} value={pBEnd}
                  min={pBStart} max={maxDate}
                  onChange={(e) => setPeriodBEnd(e.target.value)} />
              </div>
            </div>
          </div>

          <div style={{ background: C.white, borderRadius: 12, border: `1px solid ${C.border}`, overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr", padding: "10px 14px", background: C.cream, fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              <div>Metric</div>
              <div style={{ textAlign: "right" }}>Before</div>
              <div style={{ textAlign: "right" }}>After</div>
              <div style={{ textAlign: "right" }}>Change</div>
            </div>
            {compareMetrics.map((m, i) => {
              const aVal = summaryA[m.key];
              const bVal = summaryB[m.key];
              const d = (aVal !== null && bVal !== null) ? bVal - aVal : null;
              const improved = d !== null && d !== 0 && m.direction !== "neutral" && (m.direction === "lower" ? d < 0 : d > 0);
              const worsened = d !== null && d !== 0 && m.direction !== "neutral" && (m.direction === "lower" ? d > 0 : d < 0);
              // "Worsened" doesn't always mean worse (e.g. less nap sleep can be a good sign as
              // night sleep consolidates), so this uses the neutral blue rather than red/danger
              // to avoid implying a false negative.
              const deltaColor = improved ? C.success : worsened ? C.blue : C.mid;
              const pct = (aVal && bVal !== null && aVal !== 0) ? Math.round(((bVal - aVal) / aVal) * 100) : null;
              return (
                <div key={m.key} style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr", padding: "10px 14px", borderTop: `1px solid ${C.border}`, fontSize: 13, background: i % 2 === 0 ? C.white : C.cream, alignItems: "center" }}>
                  <div style={{ color: C.dark, fontWeight: 600 }}>{m.label}</div>
                  <div style={{ textAlign: "right", color: C.blueDark }}>{fmtCompareVal(aVal, m.unit)}</div>
                  <div style={{ textAlign: "right", color: C.terracottaDark, fontWeight: 700 }}>{fmtCompareVal(bVal, m.unit)}</div>
                  <div style={{ textAlign: "right", color: deltaColor, fontWeight: 700 }}>
                    {fmtCompareDelta(d, m.unit)}{pct !== null && d !== 0 ? ` (${pct > 0 ? "+" : ""}${pct}%)` : ""}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginTop: 10 }}>
            <p style={{ fontSize: 11, color: C.muted, margin: 0 }}>
              Before: {fmtDateLabel(pAStart)} – {fmtDateLabel(pAEnd)} · {periodADays.length} days logged ({summaryA.completeDays} complete) &nbsp;|&nbsp;
              After: {fmtDateLabel(pBStart)} – {fmtDateLabel(pBEnd)} · {periodBDays.length} days logged ({summaryB.completeDays} complete)
            </p>
            <button style={{ ...gStyle.btnGold, whiteSpace: "nowrap", flexShrink: 0 }} onClick={shareWithClient}>
              {shared ? "Shared!" : "📤 Share with client"}
            </button>
          </div>
          {sharedComparison && (
            <p className="no-print" style={{ fontSize: 11, color: C.muted, marginTop: 6 }}>
              Client last saw this comparison shared {new Date(sharedComparison.shared_at).toLocaleString("en-AU", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}.
            </p>
          )}

          {/* Pre-populated from the periods above, but fully editable before
              copying or sharing — re-seeds itself whenever the periods
              change (see the render-phase check near `headline` above). */}
          <div style={{ marginTop: 16, background: C.terracottaLight, borderRadius: 10, padding: "14px 16px" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
              <span style={{ fontSize: 22, color: C.terracottaDark, lineHeight: 1, fontFamily: font.display }}>"</span>
              <textarea
                className="no-print"
                value={editedHeadline}
                onChange={(e) => setEditedHeadline(e.target.value)}
                placeholder="No headline suggested yet for these periods — write your own, or adjust the dates above."
                style={{
                  flex: 1, fontSize: 14, color: C.terracottaDark, fontStyle: "italic", lineHeight: 1.5,
                  border: "none", background: "transparent", resize: "vertical", minHeight: 48,
                  fontFamily: font.body, outline: "none", padding: 0,
                }}
              />
              <span className="print-only" style={{ display: "none", fontSize: 14, color: C.terracottaDark, fontStyle: "italic" }}>{editedHeadline}</span>
              <span style={{ fontSize: 22, color: C.terracottaDark, lineHeight: 1, fontFamily: font.display }}>"</span>
            </div>
            <div className="no-print" style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
              <button style={{ ...gStyle.btnSecondary, whiteSpace: "nowrap" }}
                onClick={copyHeadline}>
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px,1fr))", gap: 12, marginBottom: 28 }}>
        {[
          { label: "Avg nap sleep", value: fmtDuration(avgNap), color: C.blue, sub: `${avgNapCount ?? "—"} naps/day` },
          { label: "Avg night sleep", value: fmtDuration(avgNight), color: C.terracotta, sub: "per night" },
          { label: "Avg total 24h", value: fmtDuration(avgTotal), color: C.gold, sub: "all sleep" },
          { label: "Avg wake window", value: fmtDuration(avgWW), color: C.blueDark, sub: "between sleeps" },
          { label: "Avg night wakings", value: avgNightWakings !== null ? avgNightWakings : "—", color: C.terracottaDark, sub: "times per night" },
          { label: "Days in range", value: filteredDays.length, color: C.mid, sub: `${completeDays} complete` },
        ].map((s) => (
          <div key={s.label} style={{
            background: C.white, border: `1px solid ${C.border}`,
            borderRadius: 12, padding: "16px 14px",
          }}>
            <div style={{ fontSize: 11, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value ?? "—"}</div>
            <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      {charts.map((chart) => (
        <div key={chart.label} style={{ ...gStyle.card, marginBottom: 20, pageBreakInside: "avoid" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3 style={{ fontFamily: font.display, color: C.dark, margin: 0, fontSize: 16 }}>{chart.label}</h3>
            {chart.avg !== null && (
              <span style={{ fontSize: 13, color: chart.color, fontWeight: 700 }}>
                Avg: {
                  chart.yLabel === "mins" ? fmtDuration(chart.avg) :
                  chart.yLabel === "naps" ? chart.avg + " naps" :
                  chart.yLabel === "wakings" ? chart.avg + " wakings" :
                  chart.avg
                }
              </span>
            )}
          </div>
          <LineChart data={chart.data} color={chart.color} label={chart.label} yLabel={chart.yLabel} />
          <p style={{ fontSize: 11, color: C.muted, marginTop: 6 }}>
            Dashed line = average · Hover dots to see exact values
          </p>
        </div>
      ))}

      {/* Daily breakdown table */}
      <div style={{ ...gStyle.card, pageBreakInside: "avoid" }}>
        <h3 style={{ fontFamily: font.display, color: C.dark, margin: "0 0 16px", fontSize: 16 }}>Daily Breakdown</h3>
        <div className="sfs-bd-scroll" style={{ overflow: "auto", maxHeight: "70vh", WebkitOverflowScrolling: "touch" }}>
          <table className="sfs-bd" style={{ width: "100%", fontSize: 13 }}>
            <thead>
              <tr>
                {["Date", "Wake Time", "Bedtime", "Naps", "Nap Sleep", "Night Sleep", "Total 24h", "Avg Wake Window", "Night Wakings", "Day Notes"].map(h => (
                  <th key={h} style={{ padding: "8px 10px", textAlign: "left", color: C.muted, fontWeight: 600, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredDays.map((d, i) => (
                <tr key={d.date} style={{ borderBottom: `1px solid ${C.border}`, background: i % 2 === 0 ? C.white : C.cream }}>
                  <td style={{ padding: "8px 10px", fontWeight: 600, color: C.dark }}>{d.label}</td>
                  <td style={{ padding: "8px 10px", color: C.gold }}>
                    {d.wakeTime ? (() => { const p = parse24ToWheel(d.wakeTime); return p.h !== null ? `${p.h}:${String(p.m).padStart(2,"0")} ${p.ampm.toUpperCase()}` : d.wakeTime; })() : "—"}
                  </td>
                  <td style={{ padding: "8px 10px", color: C.terracottaDark }}>
                    {d.bedTime ? (() => { const p = parse24ToWheel(d.bedTime); return p.h !== null ? `${p.h}:${String(p.m).padStart(2,"0")} ${p.ampm.toUpperCase()}` : d.bedTime; })() : "—"}
                  </td>
                  <td style={{ padding: "8px 10px", color: C.mid }}>{d.napCount}</td>
                  <td style={{ padding: "8px 10px", color: C.blue }}>{fmtDuration(d.napMins)}</td>
                  <td style={{ padding: "8px 10px", color: C.terracotta }}>
                    {fmtDuration(d.nightMins)}
                    {d.nightOpenWakes > 0 && <span title={`${d.nightOpenWakes} night wake${d.nightOpenWakes !== 1 ? "s" : ""} from this night ${d.nightOpenWakes !== 1 ? "have" : "has"} no "back asleep" time, so this may be slightly overstated`} style={{ color: "#B7791F", fontWeight: 700 }}> *</span>}
                  </td>
                  <td style={{ padding: "8px 10px", color: C.gold, fontWeight: 600 }}>{fmtDuration(d.totalMins)}</td>
                  <td style={{ padding: "8px 10px", color: C.mid }}>{d.avgWW ? fmtDuration(d.avgWW) : "—"}</td>
                  <td style={{ padding: "8px 10px", color: C.terracottaDark }}>
                    {d.nightWakings !== null ? d.nightWakings : "—"}
                    {d.openWakes > 0 && <span title={`Includes ${d.openWakes} wake${d.openWakes !== 1 ? "s" : ""} with no "back asleep" time (counted, but no time awake)`} style={{ color: "#B7791F", fontWeight: 700 }}> *</span>}
                  </td>
                  <td style={{ padding: "8px 10px", color: C.danger, fontSize: 12 }}>{tagLabels(d.tags) || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        /* Daily Breakdown: the title row and the Date column stay put while you scroll.
           (border-collapse: separate, because collapsed borders don't travel with sticky cells) */
        .sfs-bd { border-collapse: separate; border-spacing: 0; }
        .sfs-bd th, .sfs-bd td { border-bottom: 1px solid ${C.border}; }
        .sfs-bd thead th { position: sticky; top: 0; z-index: 2; background: ${C.white}; border-bottom: 2px solid ${C.border}; white-space: nowrap; }
        .sfs-bd thead th:first-child, .sfs-bd tbody td:first-child {
          position: sticky; left: 0; background: inherit; white-space: nowrap;
          box-shadow: 2px 0 4px -2px rgba(0,0,0,0.15);
        }
        .sfs-bd tbody td:first-child { z-index: 1; }
        .sfs-bd thead th:first-child { z-index: 3; background: ${C.white}; }
        @media print {
          .sfs-bd-scroll { max-height: none !important; overflow: visible !important; }
          .sfs-bd thead th, .sfs-bd thead th:first-child, .sfs-bd tbody td:first-child { position: static !important; box-shadow: none !important; }
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          body { background: white !important; }
          button { display: none !important; }
          /* Hide app chrome — header, tabs, nav */
          header, nav, [style*="sticky"], [style*="position: sticky"] { display: none !important; }
          /* Hide tab bar */
          div[style*="borderBottom"][style*="padding: \"0 24px\""] { display: none !important; }
        }
      `}</style>
      <IosPrintHelpModal open={iosHelpOpen} onClose={() => setIosHelpOpen(false)} />
    </div>
  );
}

// ── SLEEP PLAN ───────────────────────────────────────────────────────────────

const DEFAULT_SECTIONS = [
  { key: "consult_summary",   title: "Consult Summary" },
  { key: "goals",             title: "Goals" },
  { key: "sleep_reasons",     title: "Possible Reasons for Your Current Sleep Situation" },
  { key: "focus",             title: "What We Will Focus On" },
  { key: "methods",           title: "Sleep Methods & Strategies" },
  { key: "nap_schedule",      title: "Nap Schedule" },
  { key: "bedtime_routine",   title: "Bedtime Routine" },
  { key: "night_waking",      title: "Night Waking Plan" },
  { key: "additional_notes",  title: "Additional Notes" },
];

// Strips a section down to just what's stored (no ids / local fields)
const cleanPlanSections = (secs) => secs.map((s, i) => ({
  section_key: s.section_key || null,
  title: s.title || "",
  content: s.content || "",
  sort_order: i,
}));
const samePlanContent = (a, b) => JSON.stringify(cleanPlanSections(a || [])) === JSON.stringify(cleanPlanSections(b || []));

// How it works (coach side):
//  • Typing auto-saves to a private DRAFT (sleep_plans.draft_sections). The client never sees it.
//  • "Save & share this version" publishes the draft to sleep_plan_sections (what the client reads),
//    stores a History snapshot and triggers the client's "Updated" bell.
//  • Autosave never rewrites the text boxes from the database, so the cursor can't jump or lose words.
function SleepPlanEditor({ clientId, clientData, isCoach }) {
  const [plan, setPlan]         = useState(null);
  const [sections, setSections] = useState([]);
  const [publishedSections, setPublishedSections] = useState([]); // rows the client currently sees
  const [saving, setSaving]     = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishMsg, setPublishMsg] = useState("");
  const [loading, setLoading]   = useState(true);
  const [versions, setVersions] = useState([]);
  const [showVersions, setShowVersions] = useState(false);
  const [viewingVersion, setViewingVersion] = useState(null);
  const [childName, setChildName] = useState("");
  const [iosHelpOpen, setIosHelpOpen] = useState(false);
  const saveTimer    = useRef(null);
  const sectionsRef  = useRef([]);   // always the latest text, even between renders
  const planRef      = useRef(null);
  const savingRef    = useRef(false);
  const queuedRef    = useRef(false);
  const pendingRef   = useRef(false); // typed something that hasn't reached the database yet
  const savedMsgTimer = useRef(null);

  const applySections = (secs) => { sectionsRef.current = secs; setSections(secs); };
  const applyPlan = (p) => { planRef.current = p; setPlan(p); };

  // Load child name from intake
  useEffect(() => {
    supabase.from("intake_responses").select("child_name")
      .eq("client_id", clientId).maybeSingle()
      .then(({ data }) => { if (data?.child_name) setChildName(data.child_name); });
  }, [clientId]);

  // Load plan and sections
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      // The client only needs the published columns; the coach also gets the private draft.
      const { data: planData } = await supabase
        .from("sleep_plans").select(isCoach ? "*" : "id, client_id, shared, shared_at")
        .eq("client_id", clientId).maybeSingle();
      if (cancelled) return;

      if (planData) {
        applyPlan(planData);
        const { data: secData } = await supabase
          .from("sleep_plan_sections").select("*")
          .eq("plan_id", planData.id)
          .order("sort_order", { ascending: true });
        if (cancelled) return;
        const published = secData || [];
        setPublishedSections(published);
        if (isCoach && Array.isArray(planData.draft_sections)) {
          // Coach picks up exactly where they left off
          applySections(planData.draft_sections.map((s, i) => ({ ...s, sort_order: i })));
        } else if (published.length) {
          applySections(published);
        } else if (isCoach) {
          applySections(DEFAULT_SECTIONS.map((s, i) => ({
            section_key: s.key, title: s.title, content: "", sort_order: i,
          })));
        }
        // Load versions
        const { data: verData } = await supabase
          .from("sleep_plan_versions").select("*")
          .eq("plan_id", planData.id)
          .order("created_at", { ascending: false });
        if (!cancelled) setVersions(verData || []);
      } else if (isCoach) {
        // Initialise with default sections for coach
        applySections(DEFAULT_SECTIONS.map((s, i) => ({
          section_key: s.key, title: s.title,
          content: "", sort_order: i,
        })));
      }
      setLoading(false);
    };
    load();
    return () => { cancelled = true; };
  }, [clientId, isCoach]);

  // Makes sure a plan row exists and returns its id
  const ensurePlanId = async () => {
    if (planRef.current?.id) return planRef.current.id;
    const { data: newPlan } = await supabase
      .from("sleep_plans")
      .insert({ client_id: clientId, shared: false })
      .select("*").maybeSingle();
    if (newPlan) { applyPlan(newPlan); return newPlan.id; }
    return null;
  };

  // Autosave: writes the private draft only. One save at a time; if more typing arrives
  // while a save is running, it saves again straight afterwards with the newest text.
  // It never writes back into the text boxes, which is what used to make the cursor jump.
  const persistDraft = async () => {
    if (savingRef.current) { queuedRef.current = true; return; }
    savingRef.current = true;
    setSaving(true);
    try {
      do {
        queuedRef.current = false;
        pendingRef.current = false;
        const secs = cleanPlanSections(sectionsRef.current);
        const planId = await ensurePlanId();
        if (!planId) throw new Error("no plan row");
        const draftAt = new Date().toISOString();
        const { error } = await supabase.from("sleep_plans")
          .update({ draft_sections: secs, draft_updated_at: draftAt }).eq("id", planId);
        if (error) throw error;
        planRef.current = { ...planRef.current, draft_sections: secs, draft_updated_at: draftAt };
      } while (queuedRef.current);
      setSaveError(false);
      setSavedMsg(true);
      clearTimeout(savedMsgTimer.current);
      savedMsgTimer.current = setTimeout(() => setSavedMsg(false), 2000);
    } catch (e) {
      console.error("Sleep plan draft save failed", e);
      pendingRef.current = true;
      setSaveError(true);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const scheduleSave = () => {
    pendingRef.current = true;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(persistDraft, 1200);
  };

  // Don't lose typing if she switches tab / closes the page / leaves the plan
  useEffect(() => {
    if (!isCoach) return undefined;
    const flush = () => {
      if (pendingRef.current) { clearTimeout(saveTimer.current); persistDraft(); }
    };
    const onHide = () => { if (document.hidden) flush(); };
    const onBeforeUnload = (e) => {
      if (pendingRef.current || savingRef.current) { flush(); e.preventDefault(); e.returnValue = ""; }
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("beforeunload", onBeforeUnload);
      flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCoach, clientId]);

  const handleSectionChange = (idx, field, value) => {
    const updated = sectionsRef.current.map((s, i) => i === idx ? { ...s, [field]: value } : s);
    applySections(updated);
    scheduleSave();
  };

  const addCustomSection = () => {
    applySections([...sectionsRef.current, {
      section_key: null, title: "Custom Section",
      content: "", sort_order: sectionsRef.current.length,
    }]);
    scheduleSave();
  };

  const removeSection = (idx) => {
    applySections(sectionsRef.current.filter((_, i) => i !== idx));
    scheduleSave();
  };

  // Publish the current draft: this is the moment the client sees it.
  const publishPlan = async () => {
    if (publishing) return;
    setPublishing(true);
    setPublishMsg("");
    clearTimeout(saveTimer.current);
    try {
      // Let any save already in flight finish first so nothing overwrites the publish
      let guard = 0;
      while (savingRef.current && guard++ < 50) await new Promise(r => setTimeout(r, 100));

      const planId = await ensurePlanId();
      if (!planId) throw new Error("Couldn't create the plan");
      const secs = cleanPlanSections(sectionsRef.current);
      const wasShared = !!planRef.current?.shared;

      // 1) Add the new published sections, 2) remove the old ones — so the client
      //    is never left looking at an empty plan if something goes wrong midway.
      const oldIds = publishedSections.map(r => r.id).filter(Boolean);
      const { data: savedSecs, error: insErr } = await supabase
        .from("sleep_plan_sections")
        .insert(secs.map(s => ({ ...s, plan_id: planId }))).select("*");
      if (insErr || !savedSecs) throw insErr || new Error("Couldn't save sections");
      if (oldIds.length) await supabase.from("sleep_plan_sections").delete().in("id", oldIds);
      setPublishedSections(savedSecs.sort((a, b) => a.sort_order - b.sort_order));

      // History snapshot — its time is what triggers the client's "Updated" bell
      await supabase.from("sleep_plan_versions").insert({
        plan_id: planId,
        snapshot: secs.map(s => ({ ...s, plan_id: planId })),
      });
      const { data: verData } = await supabase
        .from("sleep_plan_versions").select("*")
        .eq("plan_id", planId)
        .order("created_at", { ascending: false });
      setVersions(verData || []);

      const nowIso = new Date().toISOString();
      const update = { shared: true, draft_sections: secs, draft_updated_at: nowIso };
      // "Shared on" date only moves when she shares it (again) after it was hidden, not on every revision
      if (!wasShared) update.shared_at = nowIso;
      const { error: upErr } = await supabase.from("sleep_plans").update(update).eq("id", planId);
      if (upErr) throw upErr;
      applyPlan({ ...planRef.current, ...update });
      pendingRef.current = false;

      setPublishMsg(wasShared ? "✓ Shared. The client now sees this version." : "✓ Shared with client. They'll see a notification next time they open the app.");
      setTimeout(() => setPublishMsg(""), 6000);
    } catch (e) {
      console.error("Publish failed", e);
      alert("Sorry, that didn't go through, so the client has NOT been sent this version. Your draft is still saved. Please try again.");
    }
    setPublishing(false);
  };

  // Throw away unshared edits and go back to what the client currently sees
  const discardDraft = async () => {
    if (!publishedSections.length) return;
    if (!window.confirm("Discard your unshared changes and go back to the version the client can see?")) return;
    clearTimeout(saveTimer.current);
    const back = publishedSections.map((s, i) => ({
      section_key: s.section_key || null, title: s.title, content: s.content || "", sort_order: i,
    }));
    applySections(back);
    await persistDraft();
  };

  const unshare = async () => {
    await supabase.from("sleep_plans").update({ shared: false }).eq("id", plan.id);
    applyPlan({ ...planRef.current, shared: false });
  };

  const printPlan = () => printOrGuide(setIosHelpOpen);

  if (loading) return <p style={{ color: C.muted, padding: 40 }}>Loading sleep plan…</p>;

  // Client view — only show if plan exists and is shared
  if (!isCoach) {
    if (!plan || !plan.shared) return (
      <div style={{ ...gStyle.card, textAlign: "center", padding: 48, color: C.muted }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>📋</div>
        <p style={{ fontSize: 16, marginBottom: 8 }}>Your sleep plan isn't ready yet.</p>
        <p style={{ fontSize: 13 }}>Your consultant will share it with you after your consult.</p>
      </div>
    );

    const filledSections = (viewingVersion
      ? viewingVersion.snapshot
      : sections
    ).filter(s => s.content && s.content.trim());

    return (
      <div>
        {/* Print header */}
        <div className="print-only" style={{ display: "none", marginBottom: 24, textAlign: "center" }}>
          <img src={LOGO_URL}
            alt="Signs for Sleep" style={{ maxWidth: 280, height: "auto" }} />
          <div style={{ fontFamily: font.display, fontSize: 20, color: "#4A6274", marginTop: 12 }}>
            Sleep Plan{childName ? ` for ${childName}` : ""}
          </div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>
            {plan.shared_at ? `Shared ${new Date(plan.shared_at).toLocaleDateString("en-AU", { day:"numeric", month:"long", year:"numeric" })}` : ""}
          </div>
          <hr style={{ borderColor: "#B8963E", margin: "16px 0" }} />
        </div>

        <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <h2 style={{ fontFamily: font.display, fontSize: 22, color: C.terracotta, margin: 0 }}>
              {childName ? `Sleep Plan for ${childName}` : "Your Sleep Plan"}
            </h2>
            {plan.shared_at && (
              <p style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>
                Shared {new Date(plan.shared_at).toLocaleDateString("en-AU", { day:"numeric", month:"long", year:"numeric" })}
              </p>
            )}
          </div>
          <button style={gStyle.btnGold} onClick={printPlan}>🖨 Print / Save PDF</button>
        </div>

        {filledSections.length === 0 ? (
          <div style={{ ...gStyle.card, color: C.muted, textAlign: "center", padding: 40 }}>
            No content has been added to your sleep plan yet.
          </div>
        ) : (
          <>
            {/* On-screen view — cards make it easy to scan while browsing in-app */}
            <div className="no-print">
              {filledSections.map((s, i) => (
                <div key={i} style={{ ...gStyle.card, marginBottom: 16 }}>
                  <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 12px", fontSize: 18 }}>
                    {s.title}
                  </h3>
                  <div style={{ fontSize: 14, color: C.dark, lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
                    {s.content}
                  </div>
                </div>
              ))}
            </div>
            {/* Print view — no card borders, and no pageBreakInside:avoid, so a
                heading sits directly under whatever came before it and a long
                body can flow across a page break instead of the whole section
                jumping to the next page and leaving a gap behind it. */}
            <div className="print-only" style={{ display: "none" }}>
              {filledSections.map((s, i) => (
                <div key={i} style={{ marginBottom: 20 }}>
                  <h3 style={{
                    fontFamily: font.display, color: "#C4714A", margin: "0 0 8px", fontSize: 18,
                    breakAfter: "avoid-page", pageBreakAfter: "avoid",
                  }}>
                    {s.title}
                  </h3>
                  <p style={{ fontSize: 14, color: C.dark, lineHeight: 1.8, whiteSpace: "pre-wrap", margin: 0 }}>
                    {s.content}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
        <style>{`
          @media print {
            .no-print { display: none !important; }
            .print-only { display: block !important; }
            body { background: white !important; }
            /* Without this, some browsers mute/shift text colours when
               printing (the terracotta headings come out closer to brown). */
            .print-only, .print-only * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              color-adjust: exact !important;
            }
          }
        `}</style>
        <IosPrintHelpModal open={iosHelpOpen} onClose={() => setIosHelpOpen(false)} />
      </div>
    );
  }

  // Coach view — full editor
  const filledCount = sections.filter(s => s.content && s.content.trim()).length;
  const hasUnshared = !!plan?.shared && !samePlanContent(sections, publishedSections);

  return (
    <div>
      {/* Coach toolbar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: font.display, fontSize: 22, color: C.terracotta, margin: 0 }}>
            {childName ? `Sleep Plan for ${childName}` : "Sleep Plan"}
          </h2>
          <p style={{ fontSize: 12, color: saveError ? C.danger : C.muted, marginTop: 4 }}>
            {filledCount} of {sections.length} sections filled · {saveError
              ? "⚠ Couldn't save your draft. Keep this page open; it will retry as you type"
              : saving ? "Saving draft…" : savedMsg ? "✓ Draft saved" : "Draft auto-saves as you type"}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {versions.length > 0 && (
            <button style={gStyle.btnSecondary} onClick={() => setShowVersions(!showVersions)}>
              🕐 History ({versions.length})
            </button>
          )}
          <button style={gStyle.btnGold} onClick={printPlan}>🖨 Print / PDF</button>
          {plan?.shared && (
            <button style={gStyle.btnDanger} onClick={unshare}>Unshare from client</button>
          )}
          {!plan?.shared ? (
            <button style={{ ...gStyle.btnPrimary, width: "auto" }} onClick={publishPlan} disabled={publishing}>
              {publishing ? "Sharing…" : "Share with client"}
            </button>
          ) : (
            <button
              style={{ ...gStyle.btnPrimary, width: "auto", opacity: hasUnshared ? 1 : 0.5 }}
              onClick={publishPlan} disabled={publishing || !hasUnshared}>
              {publishing ? "Sharing…" : "Save & share this version"}
            </button>
          )}
        </div>
      </div>

      {/* Status banner: what does the client see right now? */}
      {plan?.shared && hasUnshared ? (
        <div style={{ background: "#FFF4DC", border: `1px solid ${C.gold}`, borderRadius: 10, padding: "10px 16px",
          marginBottom: 20, fontSize: 13, color: C.dark, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <span>✏️ You have changes the client can't see yet. Take your time — they only see the last version you shared{plan.shared_at ? ` (first shared ${new Date(plan.shared_at).toLocaleDateString("en-AU")})` : ""}.</span>
          <button style={{ ...gStyle.btnSecondary, padding: "4px 12px", fontSize: 12 }} onClick={discardDraft}>Discard changes</button>
        </div>
      ) : plan?.shared ? (
        <div style={{ background: C.successLight, borderRadius: 10, padding: "10px 16px",
          marginBottom: 20, fontSize: 13, color: C.success, display: "flex", justifyContent: "space-between" }}>
          <span>✓ The client can see this plan, and it's up to date</span>
          <span style={{ color: C.muted }}>
            Shared {plan.shared_at ? new Date(plan.shared_at).toLocaleDateString("en-AU") : ""}
          </span>
        </div>
      ) : (
        <div style={{ background: C.cream, borderRadius: 10, padding: "10px 16px",
          marginBottom: 20, fontSize: 13, color: C.muted }}>
          📝 Draft. The client can't see this plan until you press "Share with client".
        </div>
      )}
      {publishMsg && (
        <div style={{ background: C.successLight, borderRadius: 10, padding: "10px 16px",
          marginBottom: 20, fontSize: 13, color: C.success }}>{publishMsg}</div>
      )}

      {/* Version history */}
      {showVersions && versions.length > 0 && (
        <div style={{ ...gStyle.card, marginBottom: 20, background: C.cream }}>
          <h4 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 12px" }}>Version History</h4>
          {versions.map((v, i) => (
            <div key={v.id} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "8px 0", borderBottom: i < versions.length - 1 ? `1px solid ${C.border}` : "none"
            }}>
              <span style={{ fontSize: 13, color: C.dark }}>
                Version {versions.length - i} — {new Date(v.created_at).toLocaleDateString("en-AU", {
                  day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
                })}
              </span>
              <button
                style={{ ...gStyle.btnSecondary, padding: "4px 12px", fontSize: 12 }}
                onClick={() => setViewingVersion(viewingVersion?.id === v.id ? null : v)}
              >
                {viewingVersion?.id === v.id ? "Close" : "View"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Viewing old version */}
      {viewingVersion && (
        <div style={{ ...gStyle.card, borderColor: C.gold, marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h4 style={{ fontFamily: font.display, color: C.gold, margin: 0 }}>
              Viewing version from {new Date(viewingVersion.created_at).toLocaleDateString("en-AU")}
            </h4>
            <button style={gStyle.btnSecondary} onClick={() => setViewingVersion(null)}>Back to current</button>
          </div>
          {viewingVersion.snapshot.filter(s => s.content?.trim()).map((s, i) => (
            <div key={i} style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: C.muted, fontWeight: 700, marginBottom: 4 }}>{s.title}</div>
              <div style={{ fontSize: 13, color: C.dark, whiteSpace: "pre-wrap", lineHeight: 1.7 }}>{s.content}</div>
            </div>
          ))}
        </div>
      )}

      {/* Print header */}
      <div className="print-only" style={{ display: "none", marginBottom: 24, textAlign: "center" }}>
        <img src={LOGO_URL}
          alt="Signs for Sleep" style={{ maxWidth: 280, height: "auto" }} />
        <div style={{ fontFamily: font.display, fontSize: 20, color: "#4A6274", marginTop: 12 }}>
          Sleep Plan{childName ? ` for ${childName}` : ""}
        </div>
        <hr style={{ borderColor: "#B8963E", margin: "16px 0" }} />
      </div>

      {/* Sections */}
      {sections.map((s, idx) => (
        <div key={idx} style={{ ...gStyle.card, marginBottom: 16 }} className="no-print">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            {s.section_key ? (
              <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: 0, fontSize: 16 }}>
                {s.title}
              </h3>
            ) : (
              <input
                style={{ ...gStyle.input, fontFamily: font.display, fontSize: 16,
                  color: C.terracotta, border: "none", padding: 0, fontWeight: 700, flex: 1 }}
                value={s.title}
                onChange={(e) => handleSectionChange(idx, "title", e.target.value)}
                placeholder="Section title…"
              />
            )}
            {!s.section_key && (
              <button onClick={() => removeSection(idx)}
                style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 18, marginLeft: 8 }}>
                ×
              </button>
            )}
          </div>
          <textarea
            style={{ ...gStyle.input, minHeight: 120, resize: "vertical", lineHeight: 1.7 }}
            placeholder={s.section_key ? `Add ${s.title.toLowerCase()} here…` : "Add content here…"}
            value={s.content || ""}
            onChange={(e) => handleSectionChange(idx, "content", e.target.value)}
          />
          {!s.content?.trim() && (
            <p style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>
              Leave empty to hide this section from the client
            </p>
          )}
        </div>
      ))}

      {/* Print version of sections — no pageBreakInside:avoid here, so a
          heading sits directly under whatever came before it and a long
          body can flow across a page break instead of the whole section
          jumping to the next page and leaving a gap behind it. */}
      {sections.filter(s => s.content?.trim()).map((s, i) => (
        <div key={i} className="print-only" style={{ display: "none", marginBottom: 20 }}>
          <h3 style={{
            fontFamily: font.display, color: "#C4714A", fontSize: 16, marginBottom: 8,
            breakAfter: "avoid-page", pageBreakAfter: "avoid",
          }}>{s.title}</h3>
          <p style={{ fontSize: 13, lineHeight: 1.8, whiteSpace: "pre-wrap", color: C.dark, margin: 0 }}>{s.content}</p>
        </div>
      ))}

      {/* Add custom section */}
      <button
        onClick={addCustomSection}
        style={{ ...gStyle.btnSecondary, width: "100%", marginBottom: 16, borderStyle: "dashed" }}
      >
        + Add Custom Section
      </button>

      {/* Bottom share controls, so she doesn't have to scroll back up after finishing */}
      <div className="no-print" style={{ ...gStyle.card, marginBottom: 16, background: hasUnshared ? "#FFF4DC" : C.cream,
        display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div style={{ fontSize: 13, color: C.dark, flex: 1, minWidth: 220 }}>
          {!plan?.shared
            ? "Finished? Share the plan so the client can see it."
            : hasUnshared
              ? "You have changes the client can't see yet."
              : "The client is seeing your latest version."}
          <div style={{ fontSize: 12, color: saveError ? (C.danger) : C.muted, marginTop: 2 }}>
            {saveError ? "⚠ Couldn't save your draft" : saving ? "Saving draft…" : "Your draft is auto-saved either way."}
          </div>
        </div>
        <button
          style={{ ...gStyle.btnPrimary, width: "auto", opacity: (!plan?.shared || hasUnshared) ? 1 : 0.5 }}
          onClick={publishPlan} disabled={publishing || (plan?.shared && !hasUnshared)}>
          {publishing ? "Sharing…" : plan?.shared ? "Save & share this version" : "Share with client"}
        </button>
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          body { background: white !important; }
          button { display: none !important; }
          /* Hide app chrome — header, tabs, nav */
          header, nav, [style*="sticky"], [style*="position: sticky"] { display: none !important; }
          /* Hide tab bar */
          div[style*="borderBottom"][style*="padding: \"0 24px\""] { display: none !important; }
          /* Without this, some browsers mute/shift text colours when
             printing (the terracotta headings come out closer to brown). */
          .print-only, .print-only * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }
        }
      `}</style>
      <IosPrintHelpModal open={iosHelpOpen} onClose={() => setIosHelpOpen(false)} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// KNOWLEDGE TOOLBOX — client offboarding document
// ═══════════════════════════════════════════════════════════════════════════

const emptyTile = () => ({
  id: Math.random().toString(36).slice(2),
  situation: "",
  strategy_id: "",
  strategy_title: "",
  strategy_description: "",
});

// Turns a DOB into a friendly age label, e.g. "20 months" or "2y 3m"
function ageFromDOB(dobStr, atDate) {
  if (!dobStr) return "";
  const dob = new Date(dobStr + "T00:00:00");
  const at = new Date((atDate || today()) + "T00:00:00");
  let months = (at.getFullYear() - dob.getFullYear()) * 12 + (at.getMonth() - dob.getMonth());
  if (at.getDate() < dob.getDate()) months--;
  if (months < 0) months = 0;
  if (months < 24) return `${months} month${months !== 1 ? "s" : ""}`;
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  return remMonths === 0 ? `${years} year${years !== 1 ? "s" : ""} old` : `${years}y ${remMonths}m`;
}

// Stylesheet shared by both the coach and client toolbox views.
// - Stacks the strategy tiles to a single column on narrow (mobile) screens,
//   keeps them side-by-side on desktop
// - Forces background colours to print (browsers strip them by default)
// - Sets a sensible page size/margin
// - Trims font sizes/padding slightly so more fits per printed page
const TOOLBOX_PRINT_CSS = `
  /* Sized for the current logo (tagline baked into the image, minimal
     built-in padding). If you swap the logo file again and the sizing looks
     off, adjust the max-width values below rather than using large negative
     margins — those were only needed to compensate for the old file's
     excess transparent padding. */
  .tb-logo { max-width: 260px; }

  @media screen and (max-width: 640px) {
    .tb-tiles-grid { grid-template-columns: 1fr !important; }
  }

  @media print {
    .no-print { display: none !important; }
    .print-only { display: block !important; }
    body { background: white !important; }
    button { display: none !important; }

    @page { size: A4; margin: 12mm; }

    /* Force background colours + text colours to actually print */
    .tb-summary, .tb-tile, .tb-summary *, .tb-tile * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }

    /* Tighten sizing so everything fits the page more comfortably */
    .tb-header { margin-bottom: 14px !important; padding-bottom: 10px !important; }
    .tb-title { font-size: 20px !important; }
    .tb-meta, .tb-eyebrow { font-size: 10px !important; }
    .tb-logo { max-width: 180px !important; }
    .tb-summary { padding: 12px 16px !important; margin-bottom: 14px !important; font-size: 11.5px !important; line-height: 1.5 !important; }
    .tb-tiles-grid { gap: 10px !important; grid-template-columns: 1fr 1fr !important; }
    .tb-tile { padding: 12px 14px !important; border-radius: 10px !important; }
    .tb-situation { font-size: 10.5px !important; margin-bottom: 8px !important; }
    .tb-strategy-title { font-size: 14px !important; margin-bottom: 4px !important; }
    .tb-strategy-desc { font-size: 10.5px !important; line-height: 1.45 !important; }
  }
`;

// ── STRATEGY LIBRARY MANAGER (coach only) ───────────────────────────────────
// Lets Chloé add/edit/delete strategies without touching code.
function StrategyLibraryManager({ library, onRefresh, onClose }) {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const addStrategy = async () => {
    if (!title.trim() || !desc.trim()) return;
    setSaving(true);
    if (editingId) {
      await supabase.from("strategy_library")
        .update({ title: title.trim(), description: desc.trim() })
        .eq("id", editingId);
    } else {
      await supabase.from("strategy_library")
        .insert({ title: title.trim(), description: desc.trim(), sort_order: library.length });
    }
    setTitle(""); setDesc(""); setEditingId(null);
    setSaving(false);
    onRefresh();
  };

  const editStrategy = (s) => { setEditingId(s.id); setTitle(s.title); setDesc(s.description); };

  const deleteStrategy = async (id) => {
    await supabase.from("strategy_library").delete().eq("id", id);
    onRefresh();
  };

  return (
    <div style={{ ...gStyle.card, borderColor: C.gold, marginBottom: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ fontFamily: font.display, color: C.gold, margin: 0 }}>Manage Strategy Library</h3>
        <button style={gStyle.btnSecondary} onClick={onClose}>Close</button>
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={gStyle.label}>Strategy name</label>
        <input style={{ ...gStyle.input, marginBottom: 10 }} value={title}
          onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Sleep pressure" />
        <label style={gStyle.label}>Description</label>
        <textarea style={{ ...gStyle.input, minHeight: 70, resize: "vertical", marginBottom: 10 }}
          value={desc} onChange={(e) => setDesc(e.target.value)}
          placeholder="How this strategy works…" />
        <div style={{ display: "flex", gap: 8 }}>
          <button style={{ ...gStyle.btnPrimary, width: "auto" }} onClick={addStrategy} disabled={saving}>
            {editingId ? "Save changes" : "+ Add strategy"}
          </button>
          {editingId && (
            <button style={gStyle.btnSecondary} onClick={() => { setEditingId(null); setTitle(""); setDesc(""); }}>
              Cancel edit
            </button>
          )}
        </div>
      </div>

      {library.length > 0 && (
        <div>
          {library.map((s) => (
            <div key={s.id} style={{
              display: "flex", justifyContent: "space-between", alignItems: "flex-start",
              padding: "10px 0", borderTop: `1px solid ${C.border}`, gap: 12,
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: C.dark }}>{s.title}</div>
                <div style={{ fontSize: 12, color: C.mid, marginTop: 2 }}>{s.description}</div>
              </div>
              <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                <button style={{ ...gStyle.btnSecondary, padding: "4px 10px", fontSize: 12 }} onClick={() => editStrategy(s)}>Edit</button>
                <button style={{ ...gStyle.btnDanger, padding: "4px 10px", fontSize: 12 }} onClick={() => deleteStrategy(s.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── SHARED HEADER (used by both coach + client + print views) ──────────────
function ToolboxHeader({ toolbox }) {
  return (
    <div className="tb-header" style={{ marginBottom: 20, paddingBottom: 16, borderBottom: `1px solid ${C.gold}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div className="tb-eyebrow" style={{ fontSize: 11, fontWeight: 700, color: C.gold, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>
            Knowledge Toolbox
          </div>
          <div className="tb-title" style={{ fontFamily: font.display, fontSize: 28, color: C.dark }}>{toolbox.title || "—"}</div>
          <div className="tb-meta" style={{ fontSize: 13, color: C.mid, marginTop: 4 }}>
            Prepared by Chloé
            {toolbox.prepared_date ? ` · ${new Date(toolbox.prepared_date + "T00:00:00").toLocaleDateString("en-AU", { month: "long", year: "numeric" })}` : ""}
            {toolbox.child_age_label ? ` · ${toolbox.child_age_label}` : ""}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <img
            src={LOGO_URL}
            alt="Signs for Sleep"
            className="tb-logo"
            style={{ width: "100%", height: "auto" }}
            onError={(e) => { e.target.style.display = "none"; }}
          />
        </div>
      </div>
    </div>
  );
}

function ToolboxTileView({ tile }) {
  return (
    <div className="tb-tile" style={{ background: C.blueDark, borderRadius: 14, padding: "18px 20px", color: C.white, pageBreakInside: "avoid" }}>
      <div className="tb-eyebrow" style={{ fontSize: 11, fontWeight: 700, color: C.gold, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>
        Your Situation
      </div>
      <div className="tb-situation" style={{ fontStyle: "italic", fontSize: 13, marginBottom: 14, lineHeight: 1.6 }}>{tile.situation}</div>
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.2)", paddingTop: 12 }}>
        <div className="tb-eyebrow" style={{ fontSize: 11, fontWeight: 700, color: C.gold, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>
          Strategy
        </div>
        <div className="tb-strategy-title" style={{ fontFamily: font.display, fontSize: 17, marginBottom: 6 }}>{tile.strategy_title}</div>
        <div className="tb-strategy-desc" style={{ fontSize: 13, lineHeight: 1.6, color: "rgba(255,255,255,0.9)" }}>{tile.strategy_description}</div>
      </div>
    </div>
  );
}

// ── MAIN COMPONENT (handles both coach editor and client read-only view) ───
function KnowledgeToolbox({ clientId, clientData, isCoach }) {
  const [toolbox, setToolbox] = useState(null);
  const [tiles, setTiles] = useState([]);
  const [library, setLibrary] = useState([]);
  const [childDob, setChildDob] = useState(null);
  const [childName, setChildName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [showLibraryManager, setShowLibraryManager] = useState(false);
  const [iosHelpOpen, setIosHelpOpen] = useState(false);
  const saveTimer = useRef(null);

  const loadLibrary = useCallback(async () => {
    const { data } = await supabase.from("strategy_library").select("*").order("sort_order", { ascending: true });
    setLibrary(data || []);
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const { data: intakeData } = await supabase.from("intake_responses")
        .select("child_dob, child_name").eq("client_id", clientId).maybeSingle();
      if (intakeData?.child_dob) setChildDob(intakeData.child_dob);
      if (intakeData?.child_name) setChildName(intakeData.child_name);

      const { data: tb } = await supabase.from("knowledge_toolboxes")
        .select("*").eq("client_id", clientId).maybeSingle();

      if (tb) {
        setToolbox(tb);
        setTiles(tb.tiles && tb.tiles.length ? tb.tiles : [emptyTile()]);
      } else if (isCoach) {
        // Default the title to the child's name from intake (falls back to the
        // client account name if intake hasn't been filled in yet). Fully editable.
        setToolbox({
          client_id: clientId,
          title: intakeData?.child_name || clientData?.name || "",
          prepared_date: today(),
          child_age_label: "",
          summary_text: "",
          shared: false,
        });
        setTiles([emptyTile()]);
      }
      await loadLibrary();
      setLoading(false);
    };
    load();
  }, [clientId, isCoach, loadLibrary]);

  const saveToolbox = async (updatedToolbox, updatedTiles, opts = {}) => {
    setSaving(true);
    const payload = {
      client_id: clientId,
      title: updatedToolbox.title || null,
      prepared_date: updatedToolbox.prepared_date || null,
      child_age_label: updatedToolbox.child_age_label || null,
      summary_text: updatedToolbox.summary_text || null,
      tiles: updatedTiles,
      updated_at: new Date().toISOString(),
    };
    if (opts.share !== undefined) {
      payload.shared = opts.share;
      if (opts.share) payload.shared_at = new Date().toISOString();
    }

    let saved;
    if (updatedToolbox?.id) {
      ({ data: saved } = await supabase.from("knowledge_toolboxes")
        .update(payload).eq("id", updatedToolbox.id).select("*").maybeSingle());
    } else {
      ({ data: saved } = await supabase.from("knowledge_toolboxes")
        .insert(payload).select("*").maybeSingle());
    }
    if (saved) setToolbox(saved);
    setSaving(false);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  const scheduleSave = (nextToolbox, nextTiles) => {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveToolbox(nextToolbox, nextTiles), 1000);
  };

  const updateHeaderField = (field, value) => {
    const next = { ...toolbox, [field]: value };
    setToolbox(next);
    scheduleSave(next, tiles);
  };

  const updateTile = (idx, field, value) => {
    const next = tiles.map((t, i) => i === idx ? { ...t, [field]: value } : t);
    setTiles(next);
    scheduleSave(toolbox, next);
  };

  const selectStrategy = (idx, strategyId) => {
    const strat = library.find((s) => s.id === strategyId);
    const next = tiles.map((t, i) => i === idx ? {
      ...t,
      strategy_id: strategyId,
      strategy_title: strat ? strat.title : "",
      strategy_description: strat ? strat.description : "",
    } : t);
    setTiles(next);
    scheduleSave(toolbox, next);
  };

  const addTile = () => {
    const next = [...tiles, emptyTile()];
    setTiles(next);
    scheduleSave(toolbox, next);
  };

  const removeTile = (idx) => {
    const next = tiles.filter((_, i) => i !== idx);
    setTiles(next);
    scheduleSave(toolbox, next);
  };

  const share = async () => { await saveToolbox(toolbox, tiles, { share: true }); };
  const unshare = async () => { await saveToolbox(toolbox, tiles, { share: false }); };
  const printToolbox = () => printOrGuide(setIosHelpOpen);

  // Auto-fill age label from the intake DOB once, if the coach hasn't set one
  useEffect(() => {
    if (isCoach && toolbox && childDob && !toolbox.child_age_label) {
      const age = ageFromDOB(childDob, toolbox.prepared_date);
      if (age) updateHeaderField("child_age_label", age);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [childDob, toolbox?.prepared_date]);

  if (loading) return <p style={{ color: C.muted, padding: 40 }}>Loading knowledge toolbox…</p>;

  // ── CLIENT VIEW ────────────────────────────────────────────────────────
  if (!isCoach) {
    if (!toolbox || !toolbox.shared) return (
      <div style={{ ...gStyle.card, textAlign: "center", padding: 48, color: C.muted }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>🧰</div>
        <p style={{ fontSize: 16, marginBottom: 8 }}>Your Knowledge Toolbox isn't ready yet.</p>
        <p style={{ fontSize: 13 }}>Your consultant will share it with you as your program wraps up.</p>
      </div>
    );

    const filledTiles = tiles.filter((t) => t.strategy_title);

    return (
      <div>
        <ToolboxHeader toolbox={toolbox} />
        <div className="no-print" style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
          <button style={gStyle.btnGold} onClick={printToolbox}>🖨 Print / Save PDF</button>
        </div>
        {toolbox.summary_text && (
          <div className="tb-summary" style={{
            background: C.terracotta, color: C.white, borderRadius: 14,
            padding: "20px 24px", marginBottom: 24, lineHeight: 1.7, fontSize: 14,
          }}>
            {toolbox.summary_text}
          </div>
        )}
        {filledTiles.length > 0 && (
          <div className="tb-tiles-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {filledTiles.map((t, i) => <ToolboxTileView key={t.id || i} tile={t} />)}
          </div>
        )}
        <style>{TOOLBOX_PRINT_CSS}</style>
        <IosPrintHelpModal open={iosHelpOpen} onClose={() => setIosHelpOpen(false)} />
      </div>
    );
  }

  // ── COACH VIEW ─────────────────────────────────────────────────────────
  return (
    <div>
      <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: font.display, fontSize: 22, color: C.terracotta, margin: 0 }}>Knowledge Toolbox</h2>
          <p style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>
            {saving ? "Saving…" : savedMsg ? "✓ Saved" : "Auto-saves as you type"}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button style={gStyle.btnSecondary} onClick={() => setShowLibraryManager((v) => !v)}>
            📚 Strategy Library
          </button>
          <button style={gStyle.btnGold} onClick={printToolbox}>🖨 Print / PDF</button>
          {toolbox?.shared ? (
            <button style={gStyle.btnDanger} onClick={unshare}>Unshare from client</button>
          ) : (
            <button style={{ ...gStyle.btnPrimary, width: "auto" }} onClick={share}>Share with client</button>
          )}
        </div>
      </div>

      {toolbox?.shared && (
        <div className="no-print" style={{
          background: C.successLight, borderRadius: 10, padding: "10px 16px",
          marginBottom: 20, fontSize: 13, color: C.success, display: "flex", justifyContent: "space-between",
        }}>
          <span>✓ Visible to client</span>
          <span style={{ color: C.muted }}>
            Shared {toolbox.shared_at ? new Date(toolbox.shared_at).toLocaleDateString("en-AU") : ""}
          </span>
        </div>
      )}

      {showLibraryManager && (
        <StrategyLibraryManager library={library} onRefresh={loadLibrary} onClose={() => setShowLibraryManager(false)} />
      )}

      {/* Editable header fields */}
      <div style={{ ...gStyle.card, marginBottom: 16 }} className="no-print">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
          <div>
            <label style={gStyle.label}>Title (e.g. child & sibling names)</label>
            <input style={gStyle.input} value={toolbox.title || ""} onChange={(e) => updateHeaderField("title", e.target.value)} />
            {childName && toolbox.title !== childName && (
              <button
                onClick={() => updateHeaderField("title", childName)}
                style={{
                  background: "none", border: "none", padding: 0, marginTop: 5,
                  fontFamily: font.body, fontSize: 11, color: C.terracotta,
                  cursor: "pointer", textDecoration: "underline",
                }}
              >
                Use "{childName}" from intake
              </button>
            )}
          </div>
          <div>
            <label style={gStyle.label}>Prepared date</label>
            <input type="date" style={gStyle.input} value={toolbox.prepared_date || today()} onChange={(e) => updateHeaderField("prepared_date", e.target.value)} />
          </div>
          <div>
            <label style={gStyle.label}>Age label</label>
            <input style={gStyle.input} value={toolbox.child_age_label || ""} placeholder="e.g. 20 months"
              onChange={(e) => updateHeaderField("child_age_label", e.target.value)} />
          </div>
        </div>
      </div>

      <ToolboxHeader toolbox={toolbox} />

      {/* Progress summary */}
      <div style={{ marginBottom: 20 }} className="no-print">
        <label style={gStyle.label}>Progress summary</label>
        <textarea
          style={{
            ...gStyle.input, minHeight: 100, resize: "vertical", lineHeight: 1.7,
            background: C.terracotta, color: C.white, border: "none", borderRadius: 14, padding: "18px 20px",
          }}
          placeholder="When we started, [child] was… Over our [x] weeks together we…"
          value={toolbox.summary_text || ""}
          onChange={(e) => updateHeaderField("summary_text", e.target.value)}
        />
      </div>

      {/* Tiles */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }} className="no-print">
        <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: 0, fontSize: 16 }}>Your Strategy Toolkit</h3>
        <button style={{ ...gStyle.btnSecondary, padding: "6px 14px", fontSize: 12 }} onClick={addTile}>+ Add tile</button>
      </div>

      <div className="no-print tb-tiles-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
        {tiles.map((t, idx) => (
          <div key={t.id || idx} style={{ background: C.blueDark, borderRadius: 14, padding: "18px 20px", color: C.white }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: C.gold, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Your Situation
              </span>
              {tiles.length > 1 && (
                <button onClick={() => removeTile(idx)} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: 16 }}>×</button>
              )}
            </div>
            <textarea
              style={{
                width: "100%", minHeight: 50, resize: "vertical", marginBottom: 14,
                background: "rgba(255,255,255,0.12)", border: "none", borderRadius: 8,
                color: C.white, fontFamily: font.body, fontStyle: "italic", fontSize: 13,
                padding: "8px 10px", outline: "none", boxSizing: "border-box",
              }}
              placeholder="Describe the client's particular struggle…"
              value={t.situation}
              onChange={(e) => updateTile(idx, "situation", e.target.value)}
            />
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.2)", paddingTop: 12 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: C.gold, textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: 6 }}>
                Strategy
              </label>
              <select
                style={{
                  width: "100%", padding: "8px 10px", borderRadius: 8, border: "none",
                  fontFamily: font.body, fontSize: 13, marginBottom: 10, cursor: "pointer",
                  background: "rgba(255,255,255,0.9)", color: C.dark,
                }}
                value={t.strategy_id || ""}
                onChange={(e) => selectStrategy(idx, e.target.value)}
              >
                <option value="">Select a strategy…</option>
                {library.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
              {t.strategy_title && (
                <>
                  <div style={{ fontFamily: font.display, fontSize: 17, marginBottom: 6 }}>{t.strategy_title}</div>
                  <div style={{ fontSize: 13, lineHeight: 1.6, color: "rgba(255,255,255,0.9)" }}>{t.strategy_description}</div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Print-only version — the live ToolboxHeader above already prints fine on
          its own, so this only needs to add the read-only summary + filled tiles
          (the editable textareas/selects above are hidden via .no-print). */}
      <div className="print-only" style={{ display: "none" }}>
        {toolbox.summary_text && (
          <div className="tb-summary" style={{ background: C.terracotta, color: C.white, borderRadius: 14, padding: "20px 24px", marginBottom: 24, lineHeight: 1.7, fontSize: 14 }}>
            {toolbox.summary_text}
          </div>
        )}
        <div className="tb-tiles-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {tiles.filter((t) => t.strategy_title).map((t, i) => <ToolboxTileView key={t.id || i} tile={t} />)}
        </div>
      </div>

      <style>{TOOLBOX_PRINT_CSS}</style>
      <IosPrintHelpModal open={iosHelpOpen} onClose={() => setIosHelpOpen(false)} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PROGRESS LOG — quick wins/milestones tracker + shareable recap
// ═══════════════════════════════════════════════════════════════════════════

const PROGRESS_TAGS = [
  { key: "win",         label: "Win",         emoji: "🎉", color: C.terracotta, bg: C.terracottaLight },
  { key: "milestone",   label: "Milestone",   emoji: "⭐", color: C.gold,       bg: C.goldLight },
  { key: "rough_patch", label: "Rough patch", emoji: "🌙", color: C.blueDark,   bg: C.blueLight },
  { key: "note",        label: "Note",        emoji: "📝", color: C.mid,        bg: "#F0EDE9" },
];

const PROGRESS_PRINT_CSS = `
  @media print {
    .no-print { display: none !important; }
    .print-only { display: block !important; }
    body { background: white !important; }
    button { display: none !important; }
    @page { size: A4; margin: 12mm; }
    .pr-intro, .pr-intro * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }
  }
`;

// Top-level tab: toggles between the working Timeline and the shareable Recap
function ProgressTab({ clientId, clientData, isCoach }) {
  const [view, setView] = useState("timeline"); // timeline | recap

  return (
    <div>
      <div className="no-print" style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {[
          { key: "timeline", label: "Timeline" },
          { key: "recap", label: "✨ Recap" },
        ].map((v) => (
          <button key={v.key} onClick={() => setView(v.key)} style={{
            padding: "8px 18px", borderRadius: 20, border: "none", cursor: "pointer",
            fontFamily: font.body, fontSize: 13, fontWeight: 600,
            background: view === v.key ? C.terracotta : C.terracottaLight,
            color: view === v.key ? C.white : C.terracottaDark,
          }}>
            {v.label}
          </button>
        ))}
      </div>
      {view === "timeline"
        ? <ProgressTimeline clientId={clientId} clientData={clientData} isCoach={isCoach} />
        : <ProgressRecap clientId={clientId} isCoach={isCoach} />}
    </div>
  );
}

// ── TIMELINE — the working log, both coach and client can add to it ────────
function ProgressTimeline({ clientId, clientData, isCoach }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTag, setSelectedTag] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const loadEntries = useCallback(async () => {
    const { data } = await supabase.from("progress_entries")
      .select("*").eq("client_id", clientId)
      .order("created_at", { ascending: false });
    setEntries(data || []);
    setLoading(false);
  }, [clientId]);

  useEffect(() => { loadEntries(); }, [loadEntries]);

  const addEntry = async () => {
    if (!selectedTag) return;
    setSaving(true);
    await supabase.from("progress_entries").insert({
      client_id: clientId,
      author: isCoach ? "coach" : "client",
      tag: selectedTag,
      note: note.trim() || null,
    });
    setSelectedTag("");
    setNote("");
    setSaving(false);
    loadEntries();
  };

  const deleteEntry = async (entry) => {
    await supabase.from("progress_entries").delete().eq("id", entry.id);
    loadEntries();
  };

  // Coach sees "You" for their own entries and the client's name for the client's;
  // client sees "You" for their own and "Chloé" for the coach's.
  const authorLabel = (entry) => {
    if (isCoach) return entry.author === "coach" ? "You" : (clientData?.name || "Client");
    return entry.author === "client" ? "You" : "Chloé";
  };

  // Coach can clear anything; client can only remove their own entries.
  const canDelete = (entry) => (isCoach ? true : entry.author === "client");

  return (
    <div>
      {/* Quick add */}
      <div style={gStyle.card}>
        <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 14px" }}>Log something</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
          {PROGRESS_TAGS.map((t) => (
            <button key={t.key} onClick={() => setSelectedTag(t.key)} style={{
              padding: "8px 16px", borderRadius: 20, border: "none", cursor: "pointer",
              fontFamily: font.body, fontSize: 13, fontWeight: 600,
              background: selectedTag === t.key ? t.color : t.bg,
              color: selectedTag === t.key ? C.white : t.color,
            }}>
              {t.emoji} {t.label}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            style={{ ...gStyle.input, flex: 1 }}
            placeholder="Add a quick note (optional)…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addEntry()}
          />
          <button
            style={{ ...gStyle.btnPrimary, width: "auto" }}
            onClick={addEntry}
            disabled={!selectedTag || saving}
          >
            {saving ? "Adding…" : "+ Add"}
          </button>
        </div>
        {!selectedTag && (
          <p style={{ fontSize: 11, color: C.muted, marginTop: 8 }}>Pick a tag above to add an entry.</p>
        )}
      </div>

      {/* Timeline */}
      {loading ? (
        <p style={{ color: C.muted, padding: 40 }}>Loading…</p>
      ) : entries.length === 0 ? (
        <div style={{ ...gStyle.card, textAlign: "center", padding: 40, color: C.muted }}>
          Nothing logged yet — tap a tag above to add the first entry.
        </div>
      ) : (
        entries.map((entry) => {
          const tagConfig = PROGRESS_TAGS.find((t) => t.key === entry.tag) || PROGRESS_TAGS[3];
          return (
            <div key={entry.id} style={{
              ...gStyle.card, borderLeft: `4px solid ${tagConfig.color}`,
              display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12,
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                  <span style={gStyle.tag(tagConfig.color, tagConfig.bg)}>{tagConfig.emoji} {tagConfig.label}</span>
                  <span style={{ fontSize: 11, color: C.muted }}>
                    {authorLabel(entry)} · {new Date(entry.created_at).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </div>
                {entry.note && <div style={{ fontSize: 14, color: C.dark }}>{entry.note}</div>}
              </div>
              {canDelete(entry) && (
                <button onClick={() => deleteEntry(entry)} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 16 }}>×</button>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

// ── RECAP — auto-compiled from Win/Milestone entries, shareable like the Sleep Plan/Toolbox ──
function ProgressRecap({ clientId, isCoach }) {
  const [recap, setRecap] = useState(null);
  const [entries, setEntries] = useState([]);
  const [childName, setChildName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [iosHelpOpen, setIosHelpOpen] = useState(false);
  const saveTimer = useRef(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const { data: intakeData } = await supabase.from("intake_responses")
        .select("child_name").eq("client_id", clientId).maybeSingle();
      if (intakeData?.child_name) setChildName(intakeData.child_name);

      const { data: rc } = await supabase.from("progress_recaps")
        .select("*").eq("client_id", clientId).maybeSingle();
      if (rc) {
        setRecap(rc);
      } else if (isCoach) {
        setRecap({ client_id: clientId, intro_text: "", shared: false });
      }

      const { data: entryData } = await supabase.from("progress_entries")
        .select("*").eq("client_id", clientId)
        .in("tag", ["win", "milestone"])
        .order("created_at", { ascending: true });
      setEntries(entryData || []);
      setLoading(false);
    };
    load();
  }, [clientId, isCoach]);

  const saveRecap = async (updated, opts = {}) => {
    setSaving(true);
    const payload = {
      client_id: clientId,
      intro_text: updated.intro_text || null,
      updated_at: new Date().toISOString(),
    };
    if (opts.share !== undefined) {
      payload.shared = opts.share;
      if (opts.share) payload.shared_at = new Date().toISOString();
    }
    let saved;
    if (updated?.id) {
      ({ data: saved } = await supabase.from("progress_recaps")
        .update(payload).eq("id", updated.id).select("*").maybeSingle());
    } else {
      ({ data: saved } = await supabase.from("progress_recaps")
        .insert(payload).select("*").maybeSingle());
    }
    if (saved) setRecap(saved);
    setSaving(false);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  const updateIntro = (value) => {
    const next = { ...recap, intro_text: value };
    setRecap(next);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveRecap(next), 1000);
  };

  const share = () => saveRecap(recap, { share: true });
  const unshare = async () => {
    await supabase.from("progress_recaps").update({ shared: false }).eq("id", recap.id);
    setRecap((prev) => ({ ...prev, shared: false }));
  };

  const printRecap = () => printOrGuide(setIosHelpOpen);

  if (loading) return <p style={{ color: C.muted, padding: 40 }}>Loading recap…</p>;

  const winCount = entries.filter((e) => e.tag === "win").length;
  const milestoneCount = entries.filter((e) => e.tag === "milestone").length;
  const spanLabel = (() => {
    if (entries.length < 2) return null;
    const first = new Date(entries[0].created_at);
    const last = new Date(entries[entries.length - 1].created_at);
    const days = Math.max(1, Math.round((last - first) / 86400000));
    return days < 14 ? `${days} days` : `${Math.round(days / 7)} weeks`;
  })();

  // ── CLIENT VIEW ──
  if (!isCoach) {
    if (!recap || !recap.shared) return (
      <div style={{ ...gStyle.card, textAlign: "center", padding: 48, color: C.muted }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>✨</div>
        <p style={{ fontSize: 16, marginBottom: 8 }}>Your progress recap isn't ready yet.</p>
        <p style={{ fontSize: 13 }}>Your consultant will share it with you when it's time.</p>
      </div>
    );

    return (
      <div>
        <RecapHeader childName={childName} winCount={winCount} milestoneCount={milestoneCount} spanLabel={spanLabel} />
        <div className="no-print" style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
          <button style={gStyle.btnGold} onClick={printRecap}>🖨 Print / Save PDF</button>
        </div>
        {recap.intro_text && (
          <div className="pr-intro" style={{ background: C.terracotta, color: C.white, borderRadius: 14, padding: "20px 24px", marginBottom: 24, lineHeight: 1.7, fontSize: 14 }}>
            {recap.intro_text}
          </div>
        )}
        <RecapEntryList entries={entries} />
        <style>{PROGRESS_PRINT_CSS}</style>
        <IosPrintHelpModal open={iosHelpOpen} onClose={() => setIosHelpOpen(false)} />
      </div>
    );
  }

  // ── COACH VIEW ──
  return (
    <div>
      <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: font.display, fontSize: 22, color: C.terracotta, margin: 0 }}>Progress Recap</h2>
          <p style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>
            {saving ? "Saving…" : savedMsg ? "✓ Saved" : "Auto-saves as you type"}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button style={gStyle.btnGold} onClick={printRecap}>🖨 Print / PDF</button>
          {recap?.shared ? (
            <button style={gStyle.btnDanger} onClick={unshare}>Unshare from client</button>
          ) : (
            <button style={{ ...gStyle.btnPrimary, width: "auto" }} onClick={share}>Share with client</button>
          )}
        </div>
      </div>

      {recap?.shared && (
        <div className="no-print" style={{
          background: C.successLight, borderRadius: 10, padding: "10px 16px",
          marginBottom: 20, fontSize: 13, color: C.success, display: "flex", justifyContent: "space-between",
        }}>
          <span>✓ Visible to client</span>
          <span style={{ color: C.muted }}>
            Shared {recap.shared_at ? new Date(recap.shared_at).toLocaleDateString("en-AU") : ""}
          </span>
        </div>
      )}

      <RecapHeader childName={childName} winCount={winCount} milestoneCount={milestoneCount} spanLabel={spanLabel} />

      <div className="no-print" style={{ marginBottom: 20 }}>
        <label style={gStyle.label}>Intro message</label>
        <textarea
          style={{
            ...gStyle.input, minHeight: 90, resize: "vertical", lineHeight: 1.7,
            background: C.terracotta, color: C.white, border: "none", borderRadius: 14, padding: "18px 20px",
          }}
          placeholder="Look how far you've come — here's every win captured along the way…"
          value={recap.intro_text || ""}
          onChange={(e) => updateIntro(e.target.value)}
        />
      </div>

      {/* Print-only intro — the editable textarea above is hidden via .no-print.
          Placed here (before the entries list) so print order matches the on-screen order. */}
      <div className="print-only" style={{ display: "none" }}>
        {recap.intro_text && (
          <div className="pr-intro" style={{ background: C.terracotta, color: C.white, borderRadius: 14, padding: "20px 24px", marginBottom: 24, lineHeight: 1.7, fontSize: 14 }}>
            {recap.intro_text}
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <div style={{ ...gStyle.card, textAlign: "center", padding: 40, color: C.muted }}>
          No wins or milestones logged yet — add some from the Timeline tab first.
        </div>
      ) : (
        <RecapEntryList entries={entries} />
      )}

      <style>{PROGRESS_PRINT_CSS}</style>
      <IosPrintHelpModal open={iosHelpOpen} onClose={() => setIosHelpOpen(false)} />
    </div>
  );
}

function RecapHeader({ childName, winCount, milestoneCount, spanLabel }) {
  return (
    <div style={{ marginBottom: 20, paddingBottom: 16, borderBottom: `1px solid ${C.gold}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.gold, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>
            Progress Recap
          </div>
          <div style={{ fontFamily: font.display, fontSize: 24, color: C.dark }}>
            {childName ? `${childName}'s Journey` : "Your Journey"}
          </div>
          <div style={{ fontSize: 13, color: C.mid, marginTop: 4 }}>
            {winCount} win{winCount !== 1 ? "s" : ""} · {milestoneCount} milestone{milestoneCount !== 1 ? "s" : ""}
            {spanLabel ? ` · captured over ${spanLabel}` : ""}
          </div>
        </div>
        <img
          src={LOGO_URL}
          alt="Signs for Sleep"
          style={{ maxWidth: 180, width: "100%", height: "auto" }}
          onError={(e) => { e.target.style.display = "none"; }}
        />
      </div>
    </div>
  );
}

function RecapEntryList({ entries }) {
  return (
    <div>
      {entries.map((entry) => {
        const tagConfig = PROGRESS_TAGS.find((t) => t.key === entry.tag) || PROGRESS_TAGS[0];
        return (
          <div key={entry.id} style={{ borderLeft: `4px solid ${tagConfig.color}`, paddingLeft: 14, marginBottom: 16, pageBreakInside: "avoid" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4, flexWrap: "wrap", gap: 6 }}>
              <span style={{ fontWeight: 700, fontSize: 13, color: tagConfig.color }}>{tagConfig.emoji} {tagConfig.label}</span>
              <span style={{ fontSize: 11, color: C.muted }}>
                {new Date(entry.created_at).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}
              </span>
            </div>
            {entry.note && <div style={{ fontSize: 14, color: C.dark, lineHeight: 1.6 }}>{entry.note}</div>}
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// RESOURCE LIBRARY — videos + PDFs, shared across clients with tiered access
// ═══════════════════════════════════════════════════════════════════════════

const RESOURCE_ACCESS_LEVELS = [
  { key: "all",          label: "All clients" },
  { key: "gentle_start", label: "Gentle Start only" },
  { key: "foundations",  label: "Foundations only" },
  { key: "private",      label: "Private (manual only)" },
];

function accessLabel(key) {
  return RESOURCE_ACCESS_LEVELS.find((a) => a.key === key)?.label || key;
}

// Does this resource come included automatically, based on the client's package?
function resourceIncludedByDefault(resource, clientPackage) {
  if (resource.default_access === "all") return true;
  if (resource.default_access && resource.default_access === clientPackage) return true;
  return false;
}

function groupByCategory(resources) {
  const groups = {};
  resources.forEach((r) => {
    const cat = r.category?.trim() || "General";
    if (!groups[cat]) groups[cat] = [];
    groups[cat].push(r);
  });
  return groups;
}

// "11 videos, 1 PDF" — the count line shown next to a collapsed category
// heading so a client can tell what's inside before opening it.
function summarizeResourceCounts(items) {
  const videoCount = items.filter((r) => r.type === "video").length;
  const pdfCount = items.filter((r) => r.type === "pdf").length;
  const parts = [];
  if (videoCount > 0) parts.push(`${videoCount} video${videoCount === 1 ? "" : "s"}`);
  if (pdfCount > 0) parts.push(`${pdfCount} PDF${pdfCount === 1 ? "" : "s"}`);
  return parts.length > 0 ? parts.join(", ") : `${items.length} item${items.length === 1 ? "" : "s"}`;
}

// Converts a raw Supabase storage URL into a branded path on your own domain
// (yoursite.com/files/...) via the rewrite rule in vercel.json — the file
// still physically lives in Supabase, this just hides the address in the
// browser's address bar. Falls back to the raw URL if it doesn't match the
// expected pattern, so nothing breaks if the storage setup ever changes.
function resourceFileUrl(rawUrl) {
  if (!rawUrl) return rawUrl;
  const marker = "/storage/v1/object/public/resources/";
  const idx = rawUrl.indexOf(marker);
  if (idx === -1) return rawUrl;
  return "/files/" + rawUrl.slice(idx + marker.length);
}

// Pulls the 11-character video ID out of any common YouTube URL shape
// (watch?v=, youtu.be/, /embed/, /shorts/) so it can be dropped into an
// embed player. Returns null if the link doesn't look like YouTube.
function extractYouTubeId(url) {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

// Renders an embedded YouTube player or a "view PDF" button, depending on
// resource type. Videos are hosted on YouTube (as Unlisted) rather than
// Supabase Storage — free tier's 50MB-per-file cap makes even short phone
// video far too tight, and YouTube handles storage/compression/bandwidth
// for free with no meaningful limit for clips this length.
//
// PDFs open via onOpenPdf (an in-app modal — see PdfViewerModal) rather than
// a plain target="_blank" link. In a phone's installed PWA, target="_blank"
// often just navigates the app's own single window instead of opening a
// real new tab, leaving no obvious way back short of the OS back-swipe. The
// modal always has a visible close button regardless of platform.
function ResourceMedia({ resource, onOpenPdf }) {
  if (resource.type === "video") {
    const videoId = extractYouTubeId(resource.file_url);
    if (!videoId) {
      return (
        <div style={{ padding: 16, background: C.cream, borderRadius: 10, color: C.danger, fontSize: 13 }}>
          This video link couldn't be read — check it's a valid YouTube URL.
        </div>
      );
    }
    return (
      <div style={{ position: "relative", paddingTop: "56.25%", borderRadius: 10, overflow: "hidden", background: "#000" }}>
        <iframe
          src={`https://www.youtube.com/embed/${videoId}`}
          title={resource.title || "Video"}
          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: "none" }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <button
      onClick={() => onOpenPdf(resource)}
      style={{
        display: "flex", alignItems: "center", gap: 10, padding: "16px",
        background: C.cream, borderRadius: 10, border: "none",
        color: C.terracottaDark, fontWeight: 600, fontSize: 14,
        width: "100%", textAlign: "left", cursor: "pointer", fontFamily: font.body,
      }}
    >
      📄 View PDF
    </button>
  );
}

// Full-screen in-app PDF viewer. Exists specifically so there's always a
// visible, tappable way out — on desktop the browser's own tab/window
// controls are enough, but a phone's installed PWA has no chrome of its own,
// so without this an opened PDF can trap someone until they force-close the
// app or discover the OS back-swipe gesture.
function PdfViewerModal({ resource, onClose }) {
  useEffect(() => {
    if (!resource) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // A PDF opened this way renders at its actual page size rather than
    // fit-to-width, so on a phone it looks "zoomed in" compared to opening
    // it in a new tab. Pinching back out should fix that — but the app's own
    // viewport meta tag (set to stop double-tap-zoom on the rest of the UI)
    // blocks pinch-zoom for everything on the page, including this iframe's
    // content, since mobile Safari applies that restriction page-wide. Relax
    // it just while the PDF is open, and restore the exact previous value on
    // close so the rest of the app is unaffected.
    const viewportMeta = document.querySelector('meta[name="viewport"]');
    const prevViewportContent = viewportMeta ? viewportMeta.getAttribute("content") : null;
    if (viewportMeta) {
      viewportMeta.setAttribute("content", "width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes");
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      if (viewportMeta && prevViewportContent !== null) {
        viewportMeta.setAttribute("content", prevViewportContent);
      }
    };
  }, [resource]);

  if (!resource) return null;
  const url = resourceFileUrl(resource.file_url);
  // Pointing the iframe straight at the PDF hands rendering to the OS's
  // built-in plugin — on iOS that plugin is much more limited inside a
  // nested iframe than when it's the top-level page: no pinch-zoom-out and
  // only the first page of multi-page files. Routing it through PDF.js's
  // viewer instead renders every page on a canvas (real web content, not a
  // native plugin), so it behaves the same everywhere and still lives inside
  // our own page — which is what lets the close button keep working.
  // Needs the raw absolute Supabase URL (not the branded /files/ path) since
  // pdf.js runs on mozilla.github.io and has to fetch it cross-origin.
  const viewerSrc = `https://mozilla.github.io/pdf.js/web/viewer.html?file=${encodeURIComponent(resource.file_url)}#zoom=page-width`;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 2000,
      background: C.white, display: "flex", flexDirection: "column",
    }}>
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        gap: 12, padding: "calc(env(safe-area-inset-top, 0px) + 10px) 14px 10px",
        borderBottom: `1px solid ${C.border}`, background: C.white, flexShrink: 0,
      }}>
        <span style={{
          fontWeight: 700, fontSize: 14, color: C.dark,
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>
          {resource.title || "PDF"}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              ...gStyle.btnSecondary, padding: "6px 12px", fontSize: 12,
              textDecoration: "none", display: "flex", alignItems: "center",
            }}
          >
            ⤢ Open in new tab
          </a>
          <button
            onClick={onClose}
            aria-label="Close PDF"
            style={{
              width: 36, height: 36, borderRadius: "50%", border: `1.5px solid ${C.border}`,
              background: C.white, color: C.dark, fontSize: 18, lineHeight: 1,
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            ✕
          </button>
        </div>
      </div>
      <iframe
        src={viewerSrc}
        title={resource.title || "PDF"}
        style={{ flex: 1, width: "100%", border: "none" }}
      />
    </div>
  );
}

// ── COACH: top-level library manager (upload once, reuse everywhere) ───────
function ResourceLibraryManager({ onBack }) {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [type, setType] = useState("video");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [defaultAccess, setDefaultAccess] = useState("private");
  const [file, setFile] = useState(null);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const loadResources = useCallback(async () => {
    const { data } = await supabase.from("resource_library")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    setResources(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { loadResources(); }, [loadResources]);

  const resetForm = () => {
    setType("video"); setTitle(""); setDescription(""); setCategory("");
    setDefaultAccess("private"); setFile(null); setYoutubeUrl(""); setEditingId(null); setError("");
  };

  const startEdit = (r) => {
    setEditingId(r.id);
    setType(r.type);
    setTitle(r.title);
    setDescription(r.description || "");
    setCategory(r.category || "");
    setDefaultAccess(r.default_access);
    setFile(null);
    setYoutubeUrl(r.type === "video" ? (r.file_url || "") : "");
    setError("");
    setShowForm(true);
  };

  const uploadFile = async (f) => {
    const ext = f.name.split(".").pop();
    const path = `${type}s/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("resources")
      .upload(path, f, { cacheControl: "3600", upsert: false });
    if (upErr) throw upErr;
    const { data } = supabase.storage.from("resources").getPublicUrl(path);
    return data.publicUrl;
  };

  const save = async () => {
    if (!title.trim()) { setError("Give it a title first."); return; }

    let fileUrl = null;

    if (type === "video") {
      const trimmedUrl = youtubeUrl.trim();
      if (!trimmedUrl && !editingId) { setError("Paste the YouTube link."); return; }
      if (trimmedUrl) {
        if (!extractYouTubeId(trimmedUrl)) {
          setError("Couldn't read a video ID from that link — check it's a full YouTube URL.");
          return;
        }
        fileUrl = trimmedUrl;
      }
    } else {
      if (!editingId && !file) { setError("Choose a PDF to upload."); return; }
    }

    setUploading(true);
    setError("");
    try {
      if (type === "pdf" && file) fileUrl = await uploadFile(file);

      if (editingId) {
        const payload = {
          type, title: title.trim(), description: description.trim() || null,
          category: category.trim() || null, default_access: defaultAccess,
        };
        if (fileUrl) payload.file_url = fileUrl;
        await supabase.from("resource_library").update(payload).eq("id", editingId);
      } else {
        await supabase.from("resource_library").insert({
          type, title: title.trim(), description: description.trim() || null,
          category: category.trim() || null, default_access: defaultAccess,
          file_url: fileUrl, sort_order: resources.length,
        });
      }
      resetForm();
      setShowForm(false);
      loadResources();
    } catch (e) {
      setError(e.message || "Something went wrong.");
    }
    setUploading(false);
  };

  const deleteResource = async (id) => {
    await supabase.from("resource_library").delete().eq("id", id);
    loadResources();
  };

  if (loading) return <p style={{ color: C.muted, padding: 40 }}>Loading resource library…</p>;

  const grouped = groupByCategory(resources);
  const categories = Object.keys(grouped).sort();

  return (
    <div>
      <button onClick={onBack} style={{ ...gStyle.btnSecondary, marginBottom: 20 }}>← Back</button>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: font.display, fontSize: 26, color: C.terracotta, margin: "0 0 4px" }}>Resource Library</h1>
          <p style={{ fontSize: 13, color: C.muted, margin: 0 }}>Videos and guides you can share across all your clients</p>
        </div>
        <button style={{ ...gStyle.btnPrimary, width: "auto" }} onClick={() => { resetForm(); setShowForm(true); }}>
          + Add Resource
        </button>
      </div>

      {showForm && (
        <div style={{ ...gStyle.card, borderColor: C.terracotta, marginBottom: 24 }}>
          <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 16px" }}>
            {editingId ? "Edit Resource" : "New Resource"}
          </h3>

          <div style={{ marginBottom: 14 }}>
            <label style={gStyle.label}>Type</label>
            <div style={{ display: "flex", gap: 8 }}>
              {[{ key: "video", label: "🎬 Video" }, { key: "pdf", label: "📄 PDF" }].map((t) => (
                <button key={t.key} onClick={() => !editingId && setType(t.key)} style={{
                  padding: "8px 16px", borderRadius: 8, border: "none",
                  cursor: editingId ? "default" : "pointer", fontFamily: font.body, fontSize: 13, fontWeight: 600,
                  background: type === t.key ? C.terracotta : C.terracottaLight,
                  color: type === t.key ? C.white : C.terracottaDark,
                  opacity: editingId && type !== t.key ? 0.5 : 1,
                }}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
            <div>
              <label style={gStyle.label}>Title</label>
              <input style={gStyle.input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Sign for 'sleep'" />
            </div>
            <div>
              <label style={gStyle.label}>Category (for grouping)</label>
              <input style={gStyle.input} list="resource-categories" value={category}
                onChange={(e) => setCategory(e.target.value)} placeholder="e.g. First Signs" />
              <datalist id="resource-categories">
                {[...new Set(resources.map((r) => r.category).filter(Boolean))].map((c) => <option key={c} value={c} />)}
              </datalist>
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={gStyle.label}>Description</label>
            <textarea style={{ ...gStyle.input, minHeight: 60, resize: "vertical" }} value={description}
              onChange={(e) => setDescription(e.target.value)} placeholder="A short line explaining what this is…" />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={gStyle.label}>Who gets this automatically?</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {RESOURCE_ACCESS_LEVELS.map((a) => (
                <button key={a.key} onClick={() => setDefaultAccess(a.key)} style={{
                  padding: "8px 14px", borderRadius: 8, border: "none", cursor: "pointer",
                  fontFamily: font.body, fontSize: 13, fontWeight: 600,
                  background: defaultAccess === a.key ? C.terracotta : C.terracottaLight,
                  color: defaultAccess === a.key ? C.white : C.terracottaDark,
                }}>
                  {a.label}
                </button>
              ))}
            </div>
            <p style={{ fontSize: 11, color: C.muted, marginTop: 6 }}>
              "Private" means it's hidden until you grant it to specific clients from their profile's Resources tab.
            </p>
          </div>

          {type === "video" ? (
            <div style={{ marginBottom: 14 }}>
              <label style={gStyle.label}>YouTube link</label>
              <input
                style={gStyle.input}
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=…"
              />
              <p style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>
                Upload the clip to YouTube as "Unlisted" first, then paste the link here. Unlisted keeps it off your channel and search — only people with the link (or this embedded player) can see it.
              </p>
            </div>
          ) : (
            <div style={{ marginBottom: 14 }}>
              <label style={gStyle.label}>{editingId ? "Replace file (optional)" : "File"}</label>
              <input type="file" accept="application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)} />
              {editingId && <p style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>Leave empty to keep the existing file.</p>}
            </div>
          )}

          {error && <p style={{ color: C.danger, fontSize: 13, marginBottom: 12 }}>{error}</p>}

          <div style={{ display: "flex", gap: 8 }}>
            <button style={{ ...gStyle.btnPrimary, width: "auto" }} onClick={save} disabled={uploading}>
              {uploading ? "Uploading…" : editingId ? "Save changes" : "Add to library"}
            </button>
            <button style={gStyle.btnSecondary} onClick={() => { resetForm(); setShowForm(false); }}>Cancel</button>
          </div>
        </div>
      )}

      {resources.length === 0 ? (
        <div style={{ ...gStyle.card, textAlign: "center", padding: 48, color: C.muted }}>
          Nothing in your library yet — click "+ Add Resource" to upload your first video or guide.
        </div>
      ) : (
        categories.map((cat) => (
          <div key={cat} style={{ marginBottom: 28 }}>
            <h3 style={{ fontFamily: font.display, color: C.terracottaDark, fontSize: 16, margin: "0 0 12px" }}>{cat}</h3>
            {grouped[cat].map((r) => (
              <div key={r.id} style={{ ...gStyle.card, display: "flex", gap: 14, alignItems: "flex-start" }}>
                <div style={{ fontSize: 24, flexShrink: 0 }}>{r.type === "video" ? "🎬" : "📄"}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, fontSize: 15, color: C.dark }}>{r.title}</span>
                    <span style={gStyle.tag(C.terracottaDark, C.terracottaLight)}>{accessLabel(r.default_access)}</span>
                  </div>
                  {r.description && <p style={{ fontSize: 13, color: C.mid, margin: "0 0 8px" }}>{r.description}</p>}
                  <a href={resourceFileUrl(r.file_url)} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: C.blue }}>
                    View file →
                  </a>
                </div>
                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                  <button style={{ ...gStyle.btnSecondary, padding: "6px 12px", fontSize: 12 }} onClick={() => startEdit(r)}>Edit</button>
                  <button style={{ ...gStyle.btnDanger, padding: "6px 12px", fontSize: 12 }} onClick={() => deleteResource(r.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  );
}

// ── COACH: per-client Resources tab — see what's included, grant/revoke extras ──
function ClientResourceGrants({ clientId, clientData }) {
  const [resources, setResources] = useState([]);
  const [grantedIds, setGrantedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const clientPackage = clientData?.package || null;

  const load = useCallback(async () => {
    setLoading(true);
    const { data: allResources } = await supabase.from("resource_library")
      .select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true });
    const { data: grants } = await supabase.from("client_resource_grants")
      .select("resource_id").eq("client_id", clientId);
    setResources(allResources || []);
    setGrantedIds(new Set((grants || []).map((g) => g.resource_id)));
    setLoading(false);
  }, [clientId]);

  useEffect(() => { load(); }, [load]);

  const toggleGrant = async (resourceId, currentlyGranted) => {
    setBusyId(resourceId);
    if (currentlyGranted) {
      await supabase.from("client_resource_grants").delete()
        .eq("client_id", clientId).eq("resource_id", resourceId);
    } else {
      await supabase.from("client_resource_grants").insert({ client_id: clientId, resource_id: resourceId });
    }
    await load();
    setBusyId(null);
  };

  if (loading) return <p style={{ color: C.muted, padding: 40 }}>Loading resources…</p>;

  if (resources.length === 0) return (
    <div style={{ ...gStyle.card, textAlign: "center", padding: 48, color: C.muted }}>
      Your resource library is empty — add videos or guides from the 📚 Resources button up top first.
    </div>
  );

  const included = resources.filter((r) => resourceIncludedByDefault(r, clientPackage));
  const grantedExtras = resources.filter((r) => !resourceIncludedByDefault(r, clientPackage) && grantedIds.has(r.id));
  const browsable = resources.filter((r) => !resourceIncludedByDefault(r, clientPackage));

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h3 style={{ fontFamily: font.display, color: C.terracotta, margin: "0 0 4px" }}>Included automatically</h3>
        <p style={{ fontSize: 12, color: C.muted, margin: "0 0 12px" }}>
          {clientPackage
            ? `Based on their ${PACKAGES[clientPackage]?.label || clientPackage} package, plus anything marked "All clients."`
            : `This client has no package set — only "All clients" resources show here.`}
        </p>
        {included.length === 0 ? (
          <p style={{ fontSize: 13, color: C.muted }}>Nothing included automatically yet.</p>
        ) : (
          included.map((r) => (
            <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: `1px solid ${C.border}` }}>
              <span style={{ fontSize: 18 }}>{r.type === "video" ? "🎬" : "📄"}</span>
              <span style={{ fontSize: 14, color: C.dark, flex: 1 }}>{r.title}</span>
              <span style={gStyle.tag(C.success, C.successLight)}>Included</span>
            </div>
          ))
        )}
      </div>

      {grantedExtras.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontFamily: font.display, color: C.gold, margin: "0 0 12px" }}>Extra access granted</h3>
          {grantedExtras.map((r) => (
            <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: `1px solid ${C.border}` }}>
              <span style={{ fontSize: 18 }}>{r.type === "video" ? "🎬" : "📄"}</span>
              <span style={{ fontSize: 14, color: C.dark, flex: 1 }}>{r.title}</span>
              <button
                style={{ ...gStyle.btnSecondary, padding: "5px 12px", fontSize: 12 }}
                onClick={() => toggleGrant(r.id, true)}
                disabled={busyId === r.id}
              >
                Revoke
              </button>
            </div>
          ))}
        </div>
      )}

      <div>
        <h3 style={{ fontFamily: font.display, color: C.dark, margin: "0 0 4px" }}>Browse full library</h3>
        <p style={{ fontSize: 12, color: C.muted, margin: "0 0 12px" }}>
          Toggle anything extra you'd like to give this client, regardless of their package.
        </p>
        {browsable.length === 0 ? (
          <p style={{ fontSize: 13, color: C.muted }}>Everything in your library is already included for this client.</p>
        ) : (
          browsable.map((r) => {
            const granted = grantedIds.has(r.id);
            return (
              <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: `1px solid ${C.border}` }}>
                <span style={{ fontSize: 18 }}>{r.type === "video" ? "🎬" : "📄"}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, color: C.dark }}>{r.title}</div>
                  <div style={{ fontSize: 11, color: C.muted }}>{accessLabel(r.default_access)}</div>
                </div>
                <button
                  onClick={() => toggleGrant(r.id, granted)}
                  disabled={busyId === r.id}
                  style={{
                    padding: "6px 14px", borderRadius: 20, border: "none", cursor: "pointer",
                    fontFamily: font.body, fontSize: 12, fontWeight: 600,
                    background: granted ? C.success : C.terracottaLight,
                    color: granted ? C.white : C.terracottaDark,
                  }}
                >
                  {granted ? "✓ Granted" : "Grant"}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ── CLIENT: read-only viewer, grouped by category ───────────────────────────
function ClientResourcesViewer({ clientId, newIds = [] }) {
  const [resources, setResources] = useState([]);
  const [clientPackage, setClientPackage] = useState(null);
  const [grantedIds, setGrantedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [viewingPdf, setViewingPdf] = useState(null);
  // Categories currently expanded — starts empty so every heading loads
  // collapsed, letting a client scan the list of headings + counts and jump
  // straight to the one they want instead of scrolling past every video.
  const [expandedCats, setExpandedCats] = useState(new Set());
  // Keyword search — when a client remembers roughly what a resource was
  // about but not which category it's filed under.
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const { data: clientRow } = await supabase.from("clients").select("package").eq("id", clientId).maybeSingle();
      setClientPackage(clientRow?.package || null);

      const { data: allResources } = await supabase.from("resource_library")
        .select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true });
      setResources(allResources || []);

      const { data: grants } = await supabase.from("client_resource_grants")
        .select("resource_id").eq("client_id", clientId);
      setGrantedIds(new Set((grants || []).map((g) => g.resource_id)));

      setLoading(false);
    };
    load();
  }, [clientId]);

  // Resources Chloé has added since the client last looked get a gold outline + bell.
  const newKey = newIds.map(String).join(",");
  const newSet = new Set(newIds.map(String));
  // …and the categories holding them open up automatically so they're easy to spot
  useEffect(() => {
    if (loading || newSet.size === 0) return;
    const cats = resources.filter((r) => newSet.has(String(r.id))).map((r) => r.category?.trim() || "General");
    if (cats.length) setExpandedCats((prev) => new Set([...prev, ...cats]));
  }, [loading, newKey]);

  if (loading) return <p style={{ color: C.muted, padding: 40 }}>Loading resources…</p>;

  const accessible = resources.filter((r) => resourceIncludedByDefault(r, clientPackage) || grantedIds.has(r.id));

  if (accessible.length === 0) return (
    <div style={{ ...gStyle.card, textAlign: "center", padding: 48, color: C.muted }}>
      <div style={{ fontSize: 32, marginBottom: 12 }}>🎬</div>
      <p style={{ fontSize: 16, marginBottom: 8 }}>No resources available yet.</p>
      <p style={{ fontSize: 13 }}>Your consultant will add videos and guides here as they become relevant.</p>
    </div>
  );

  const groupedAll = groupByCategory(accessible);
  const query = searchQuery.trim().toLowerCase();
  const matchesSearch = (r) => !query || r.title?.toLowerCase().includes(query) || r.description?.toLowerCase().includes(query);

  // While searching, narrow each category down to matching items and drop
  // categories with none, and force the surviving ones open — a search
  // result hidden behind a collapsed heading would defeat the point.
  const grouped = {};
  Object.keys(groupedAll).forEach((cat) => {
    const items = query ? groupedAll[cat].filter(matchesSearch) : groupedAll[cat];
    if (items.length > 0) grouped[cat] = items;
  });
  const categories = Object.keys(grouped).sort();

  const toggleCategory = (cat) => {
    setExpandedCats((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat); else next.add(cat);
      return next;
    });
  };

  return (
    <div>
      <div style={{ position: "relative", marginBottom: 18 }}>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="🔍 Search resources by keyword…"
          style={{ ...gStyle.input, padding: "12px 16px" }}
        />
        {query && (
          <button onClick={() => setSearchQuery("")} style={{
            position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
            background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 16,
          }}>×</button>
        )}
      </div>
      {query && categories.length === 0 && (
        <div style={{ ...gStyle.card, textAlign: "center", padding: 32, color: C.muted }}>
          No resources match "{searchQuery}".
        </div>
      )}
      {categories.map((cat) => {
        const items = grouped[cat];
        const isOpen = query ? true : expandedCats.has(cat);
        return (
          <div key={cat} style={{ marginBottom: 16 }}>
            <button
              type="button"
              onClick={() => toggleCategory(cat)}
              style={{
                width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
                gap: 12, background: C.white, border: `1px solid ${C.border}`, borderRadius: 12,
                padding: "14px 18px", cursor: "pointer", textAlign: "left", fontFamily: font.body,
              }}
            >
              <span style={{ fontFamily: font.display, color: C.terracotta, fontSize: 18 }}>
                {cat}
                {items.some((r) => newSet.has(String(r.id))) && (
                  <span style={{ ...gStyle.tag(C.white, C.gold), marginLeft: 10, fontFamily: font.body, fontSize: 11 }}>
                    🔔 {items.filter((r) => newSet.has(String(r.id))).length} new
                  </span>
                )}
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                <span style={{ fontSize: 12, color: C.muted, fontWeight: 600 }}>{summarizeResourceCounts(items)}</span>
                <span style={{ color: C.gold, fontSize: 12 }}>{isOpen ? "▲" : "▼"}</span>
              </span>
            </button>
            {isOpen && (
              <div className="resource-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 14 }}>
                {items.map((r) => (
                  <div key={r.id} style={{
                    ...gStyle.card, position: "relative",
                    boxShadow: newSet.has(String(r.id)) ? `0 0 0 2px ${C.gold}` : gStyle.card.boxShadow,
                  }}>
                    {newSet.has(String(r.id)) && (
                      <span style={{ ...gStyle.tag(C.white, C.gold), position: "absolute", top: 10, right: 10, zIndex: 2 }}>🔔 New</span>
                    )}
                    <ResourceMedia resource={r} onOpenPdf={setViewingPdf} />
                    <div style={{ fontWeight: 700, fontSize: 14, color: C.dark, margin: "10px 0 2px" }}>{r.title}</div>
                    {r.description && <div style={{ fontSize: 12, color: C.mid }}>{r.description}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <style>{`
        @media screen and (max-width: 640px) {
          .resource-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
      <PdfViewerModal resource={viewingPdf} onClose={() => setViewingPdf(null)} />
    </div>
  );
}

// ── SLEEP CALCULATIONS ──────────────────────────────────────────────────────
function calcNapMins(entry) {
  const { naps = [] } = entry;
  return naps.reduce((acc, n) => {
    if (n.start && n.end) {
      const dur = diffMins(parseTime(n.start), parseTime(n.end));
      return acc + (dur > 0 && dur < 480 ? dur : 0);
    }
    return acc;
  }, 0);
}

// Night sleep = previous day bed_time until current day wake_time
// This must be called with both entries available
function calcNightSleep(prevBedTime, todayWakeTime) {
  if (!prevBedTime || !todayWakeTime) return null;
  // Normalise both times to HH:MM (strip seconds if present)
  const normBed = String(prevBedTime).slice(0, 5);
  const normWake = String(todayWakeTime).slice(0, 5);
  const bedMins = parseTime(normBed);
  const wakeMins = parseTime(normWake);
  if (bedMins === null || wakeMins === null) return null;
  // Bed time is PM, wake time is AM next day — add 1440 if wake <= bed
  let night = wakeMins - bedMins;
  if (night <= 0) night += 1440;
  // Sanity check: night sleep should be between 2h and 16h
  if (night < 120 || night > 960) return null;
  return night;
}

function calcSleep(entry) {
  const totalNapMins = calcNapMins(entry);
  return {
    total_nap_mins: totalNapMins,
    night_sleep_mins: null, // calculated cross-day in doSave
    total_sleep_24h: totalNapMins, // updated after night sleep is known
  };
}
