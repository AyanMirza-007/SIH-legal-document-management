import React, { useState, useEffect } from "react";
import { Calendar, Clock, Plus, ChevronRight, AlertCircle, CheckCircle2, X } from "lucide-react";
import { calendarService } from "../../services/calendarService";
import { formatDate } from "../../utils/formatDate";

const PRIORITY_STYLES = {
  Critical: "bg-rose-950/60 border-rose-800/60 text-rose-400",
  High: "bg-amber-950/60 border-amber-800/60 text-amber-400",
  Medium: "bg-blue-950/60 border-blue-800/60 text-blue-400",
  Low: "bg-emerald-950/60 border-emerald-800/60 text-emerald-400",
};

const PRIORITY_DOT = {
  Critical: "bg-rose-400",
  High: "bg-amber-400",
  Medium: "bg-blue-400",
  Low: "bg-emerald-400",
};

const DaysLeftBadge = ({ daysLeft }) => {
  if (daysLeft <= 0) return (
    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-zinc-900 text-zinc-400 border border-zinc-700">PAST DUE</span>
  );
  if (daysLeft <= 3) return (
    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-950 text-rose-300 border border-rose-700 animate-pulse">{daysLeft}d left</span>
  );
  if (daysLeft <= 7) return (
    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-950 text-amber-300 border border-amber-700">{daysLeft}d left</span>
  );
  return (
    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-zinc-900 text-zinc-400 border border-zinc-700">{daysLeft}d left</span>
  );
};

export const CalendarPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [filterPriority, setFilterPriority] = useState("All");
  const [newEvent, setNewEvent] = useState({
    title: "",
    date: "",
    type: "Hearing",
    priority: "High",
    caseNumber: "",
    court: "",
    notes: "",
  });

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await calendarService.getEvents();
      setEvents(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleAddEvent = async (e) => {
    e.preventDefault();
    if (!newEvent.title || !newEvent.date) return;
    try {
      const created = await calendarService.addEvent(newEvent);
      setEvents((prev) => [created, ...prev]);
      setModalOpen(false);
      setNewEvent({ title: "", date: "", type: "Hearing", priority: "High", caseNumber: "", court: "", notes: "" });
    } catch (err) {
      console.error("Failed to add deadline:", err);
    }
  };

  const filtered = filterPriority === "All" ? events : events.filter((ev) => ev.priority === filterPriority);
  const urgentCount = events.filter((ev) => ev.daysLeft <= 7 && ev.daysLeft > 0).length;
  const pastDueCount = events.filter((ev) => ev.daysLeft <= 0).length;

  return (
    <div className="space-y-6 animate-entrance">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-indigo-700 dark:text-indigo-400 text-xs font-royal font-semibold mb-1">
            <Calendar size={13} />
            <span>Judicial Calendar & Deadline Management</span>
          </div>
          <h1 className="text-2xl font-royal font-bold text-slate-900 dark:text-white tracking-tight">Calendar & Deadlines</h1>
          <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 font-modern">
            Track hearing dates, filing deadlines, deposition schedules, and court appearances.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-indigo-950 hover-glow"
        >
          <Plus size={15} />
          <span>Add Deadline</span>
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Events", value: events.length, color: "text-slate-900 dark:text-white", bg: "bg-slate-50 dark:bg-zinc-900" },
          { label: "Upcoming (7 days)", value: urgentCount, color: "text-amber-700 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/30" },
          { label: "Past Due", value: pastDueCount, color: "text-rose-700 dark:text-rose-400", bg: "bg-rose-50 dark:bg-rose-950/30" },
          { label: "This Month", value: events.filter((e) => e.daysLeft > 0 && e.daysLeft <= 30).length, color: "text-blue-700 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-950/30" },
        ].map((stat) => (
          <div key={stat.label} className={`p-4 rounded-2xl glass-card-interactive border border-slate-200 dark:border-zinc-800 ${stat.bg}`}>
            <div className={`text-2xl font-bold font-royal ${stat.color}`}>{stat.value}</div>
            <div className="text-[11px] text-slate-600 dark:text-zinc-400 mt-0.5 font-medium">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="glass rounded-2xl px-4 py-3 border border-slate-200 dark:border-zinc-800 flex flex-wrap items-center gap-3">
        <span className="text-xs text-slate-700 dark:text-zinc-500 font-semibold">Filter by Priority:</span>
        {["All", "Critical", "High", "Medium", "Low"].map((p) => (
          <button
            key={p}
            onClick={() => setFilterPriority(p)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${filterPriority === p ? "bg-blue-600 text-white shadow-sm" : "bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white border border-slate-200 dark:border-zinc-800"}`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Events List */}
      <div className="space-y-4">
        {filtered.length === 0 && (
          <div className="glass rounded-3xl p-12 border border-slate-200 dark:border-zinc-800 flex flex-col items-center gap-3 text-center">
            <Calendar size={40} className="text-slate-400 dark:text-zinc-600" />
            <div className="text-sm font-royal text-slate-600 dark:text-zinc-400 font-semibold">No deadlines scheduled</div>
            <button onClick={() => setModalOpen(true)} className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition-all">
              Add First Deadline
            </button>
          </div>
        )}

        {filtered.map((ev) => (
          <div key={ev.id} className="glass-card-interactive rounded-2xl p-5 border border-slate-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 flex flex-col items-center justify-center shrink-0">
                <span className="text-[10px] text-slate-500 dark:text-zinc-500 uppercase font-bold">
                  {new Date(ev.date).toLocaleString("en", { month: "short" })}
                </span>
                <span className="text-lg font-royal font-bold text-slate-900 dark:text-white leading-none">
                  {new Date(ev.date).getDate()}
                </span>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${PRIORITY_DOT[ev.priority] || "bg-zinc-500"}`} />
                  <span className="text-sm font-bold text-slate-900 dark:text-white font-royal truncate">{ev.title}</span>
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase border ${PRIORITY_STYLES[ev.priority] || "bg-slate-100 dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-400"}`}>
                    {ev.priority}
                  </span>
                </div>
                <div className="text-xs text-slate-600 dark:text-zinc-400 space-y-0.5">
                  {ev.caseNumber && <div>Case: <span className="text-slate-900 dark:text-zinc-200 font-semibold">{ev.caseNumber}</span></div>}
                  {ev.court && <div>Court: <span className="text-slate-900 dark:text-zinc-200 font-semibold">{ev.court}</span></div>}
                  <div className="flex items-center gap-1 text-slate-500 dark:text-zinc-500">
                    <Clock size={11} />
                    <span>{formatDate(ev.date)}</span>
                    <span className="text-slate-400 dark:text-zinc-600 mx-1">•</span>
                    <span className="text-slate-600 dark:text-zinc-400 font-mono font-medium">{ev.type}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="shrink-0">
              <DaysLeftBadge daysLeft={ev.daysLeft} />
            </div>
          </div>
        ))}
      </div>

      {/* Add Event Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-white dark:bg-[#0c1c33] rounded-3xl border border-slate-200 dark:border-zinc-700 p-6 animate-entrance shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-sm font-royal font-bold text-slate-900 dark:text-white">Schedule Deadline / Hearing</h3>
              <button onClick={() => setModalOpen(false)} className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-400 dark:hover:text-white flex items-center justify-center transition-all">
                <X size={14} />
              </button>
            </div>
            <form onSubmit={handleAddEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Event Title</label>
                <input type="text" required placeholder="e.g. Pre-Trial Hearing - NexaTech v. Meridian" value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 placeholder:text-slate-400 dark:placeholder:text-zinc-600" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Date</label>
                  <input type="date" required value={newEvent.date} onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Type</label>
                  <select value={newEvent.type} onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-zinc-200 focus:outline-none focus:border-blue-500">
                    <option>Hearing</option>
                    <option>Filing Deadline</option>
                    <option>Deposition</option>
                    <option>Discovery Cutoff</option>
                    <option>Trial Date</option>
                    <option>Settlement Conference</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Priority</label>
                  <select value={newEvent.priority} onChange={(e) => setNewEvent({ ...newEvent, priority: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-zinc-200 focus:outline-none focus:border-blue-500">
                    <option>Critical</option>
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Case Number</label>
                  <input type="text" placeholder="2026-CV-001" value={newEvent.caseNumber} onChange={(e) => setNewEvent({ ...newEvent, caseNumber: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 placeholder:text-slate-400 dark:placeholder:text-zinc-600" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">Court / Venue</label>
                <input type="text" placeholder="e.g. Southern District of New York" value={newEvent.court} onChange={(e) => setNewEvent({ ...newEvent, court: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 placeholder:text-slate-400 dark:placeholder:text-zinc-600" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-300 rounded-xl text-xs border border-slate-200 dark:border-transparent">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md">Schedule Event</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarPage;