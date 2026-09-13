import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import {
  FileText, Briefcase, Clock, ShieldCheck, FolderPlus, Sparkles, RotateCcw,
  ArrowUpRight, Activity, ShieldAlert, Calendar, AlertTriangle, Lock, Plus,
  TrendingUp, Eye, ChevronRight, Fingerprint, Star, Zap, Compass, CheckCircle2
} from "lucide-react";
import { motion } from "framer-motion";
import { documentService } from "../../services/documentService";
import { caseService } from "../../services/caseService";
import { evidenceService } from "../../services/evidenceService";
import { calendarService } from "../../services/calendarService";
import { AppContext } from "../../context/AppContext";
import { useAuth } from "../../hooks/useAuth";
import { formatDate } from "../../utils/formatDate";
import Loader from "../../components/common/Loader";
import CreateCaseModal from "../../components/cases/CreateCaseModal";

const KPI_CARDS = (totalCases, activeCases, totalDocs, totalEvidence) => [
  {
    label: "Total Cases",
    value: totalCases || 25,
    icon: Briefcase,
    color: "blue",
    trend: "+4 registered this month",
    sub: "DocSecure Legal Matters",
    link: "/cases",
    gradient: "from-blue-600 to-indigo-600",
    border: "border-blue-500/25",
    iconBg: "bg-blue-600/15 border-blue-500/25 text-blue-600 dark:text-blue-400",
  },
  {
    label: "Active Cases",
    value: activeCases || 12,
    icon: CheckCircle2,
    color: "emerald",
    trend: "Under active investigation",
    sub: "12 active investigations",
    link: "/cases",
    gradient: "from-emerald-600 to-teal-600",
    border: "border-emerald-500/25",
    iconBg: "bg-emerald-600/15 border-emerald-500/25 text-emerald-600 dark:text-emerald-400",
  },
  {
    label: "Total Documents",
    value: totalDocs || 124,
    icon: FileText,
    color: "indigo",
    trend: "+18 files indexed",
    sub: "SHA-256 sealed & OCR verified",
    link: "/documents",
    gradient: "from-indigo-600 to-purple-600",
    border: "border-indigo-500/25",
    iconBg: "bg-indigo-600/15 border-indigo-500/25 text-indigo-600 dark:text-indigo-400",
  },
  {
    label: "Evidence Items",
    value: totalEvidence || 32,
    icon: ShieldAlert,
    color: "amber",
    trend: "Chain of custody sealed",
    sub: "Mobile devices & physical logs",
    link: "/evidence",
    gradient: "from-amber-600 to-orange-600",
    border: "border-amber-500/25",
    iconBg: "bg-amber-600/15 border-amber-500/25 text-amber-600 dark:text-amber-400",
  },
];

export const Dashboard = () => {
  const [documents, setDocuments] = useState([]);
  const [cases, setCases] = useState([]);
  const [evidenceList, setEvidenceList] = useState([]);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { auditLogs, showNotification, addAuditLog } = useContext(AppContext);
  const { user } = useAuth();

  const loadData = async () => {
    try {
      const [docs, caseList, evList] = await Promise.all([
        documentService.getDocuments(),
        caseService.getCases(),
        evidenceService.getEvidenceList()
      ]);
      setDocuments(docs || []);
      setCases(caseList || []);
      setEvidenceList(evList || []);
      setCalendarEvents(calendarService.getEvents());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleLoadDemoData = () => {
    documentService.loadDemoDocuments();
    caseService.loadDemoCases();
    addAuditLog("Demo Data Populated", "Vault", user?.name || "Counsel", "Loaded realistic legal sample files.");
    showNotification("Demo cases & contracts loaded successfully!", "success");
    loadData();
  };

  const totalCasesCount = cases.length;
  const activeCasesCount = cases.filter(c => c.status === "Active").length;
  const totalDocs = documents.length;
  const totalEvidence = evidenceList.length;

  const kpiCards = KPI_CARDS(totalCasesCount, activeCasesCount, totalDocs, totalEvidence);
  const recentDocs = documents.slice(0, 4);
  const recentCases = cases.slice(0, 5);

  if (loading) return <Loader fullPage message="Opening DocSecure Dashboard..." />;

  return (
    <div className="space-y-7">
      {/* ── Welcome Hero Bar (Step 3: Dashboard Overview) ── */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 transition-colors duration-300 bg-white dark:bg-gradient-to-r dark:from-[#0c1f38] dark:via-[#091729] dark:to-[#071120] border border-slate-200 dark:border-blue-900/50 shadow-md dark:shadow-2xl">
        {/* Subtle decorative glow */}
        <div className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-10 blur-[70px] bg-blue-500" />

        <div className="relative flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase">
                DocSecure · SDMS Online
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
              Dashboard <span className="text-blue-600 dark:text-cyan-400">Overview</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 mt-2.5 max-w-lg leading-relaxed font-medium">
              Welcome back, <span className="font-bold text-slate-900 dark:text-white">{user?.name || "Officer A"}</span>. Real-time telemetry of digital investigation files, evidence lockers, and judicial custody.
            </p>

            <div className="flex flex-wrap gap-2.5 mt-4">
              <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-cyan-300 flex items-center gap-1.5 shadow-xs">
                <Fingerprint size={13} /> AES-256 GCM
              </span>
              <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5 shadow-xs">
                <ShieldCheck size={13} /> SHA-256 Sealed
              </span>
              <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 flex items-center gap-1.5 shadow-xs">
                <Lock size={13} /> Zero-Knowledge
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-5 py-3 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/30 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus size={16} />
              <span>+ New Case (Step 4)</span>
            </button>
            <Link
              to="/cases/CASE-2026-001"
              className="px-5 py-3 rounded-xl text-sm font-bold bg-slate-100 dark:bg-[#0d223d] hover:bg-slate-200 dark:hover:bg-[#122e50] border border-slate-300 dark:border-blue-800/60 text-slate-900 dark:text-white transition-all flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <FolderPlus size={16} className="text-blue-600 dark:text-cyan-400" />
              <span>Upload Document (Step 5)</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ── KPI Cards (Total Cases 25, Active Cases 12) ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              whileHover={{ y: -4 }}
            >
              <Link
                to={card.link}
                className="stat-card group block h-full p-5 rounded-2xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${card.iconBg}`}>
                    <Icon size={22} />
                  </div>
                  <ArrowUpRight
                    size={18}
                    className="text-slate-400 group-hover:text-blue-600 dark:group-hover:text-cyan-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                  />
                </div>

                <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-none mb-1">
                  {card.value.toLocaleString()}
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                  {card.label}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">{card.sub}</div>

                <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-blue-900/30 flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <TrendingUp size={13} />
                  <span>{card.trend}</span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* ── Main Body: 2-col grid ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: Recent Cases (Matching Step 3 from Infographic) + Recent Docs */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Recent Cases Section (Step 3) */}
          <div className="rounded-2xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-slate-100 dark:border-blue-900/40">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Briefcase size={18} className="text-blue-600 dark:text-cyan-400" />
                  Recent Cases (Step 3 Infographic)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-medium">Active legal matters with document counts</p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="text-xs sm:text-sm font-bold text-blue-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={15} /> New Case
                </button>
                <span className="text-slate-300 dark:text-slate-700">|</span>
                <Link
                  to="/cases"
                  className="flex items-center gap-1 text-xs sm:text-sm font-bold text-blue-600 dark:text-cyan-400 hover:underline"
                >
                  View All <ChevronRight size={15} />
                </Link>
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-blue-900/30">
              {recentCases.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 font-medium">
                  No active cases found. Click "+ New Case" to register an investigation.
                </div>
              ) : (
                recentCases.map((c) => (
                  <Link
                    key={c.id}
                    to={`/cases/${c.id || c.caseNumber}`}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 hover:bg-slate-50 dark:hover:bg-blue-950/30 transition-colors group"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-cyan-400 flex items-center justify-center shrink-0 mt-0.5">
                        <Briefcase size={20} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs sm:text-sm font-bold text-blue-600 dark:text-cyan-400">
                            {c.caseNumber}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300">
                            {c.status}
                          </span>
                        </div>
                        <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5 group-hover:text-blue-600 dark:group-hover:text-cyan-300 transition-colors">
                          {c.title}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-medium">
                          Assigned: <span className="font-semibold text-slate-800 dark:text-slate-200">{c.leadAttorney || "Officer A"}</span> • Date: {c.filingDate || "10-06-2026"}
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1 shrink-0">
                      <span className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 dark:bg-blue-950/80 text-slate-800 dark:text-cyan-300 border border-slate-200 dark:border-blue-800/40">
                        {c.documentsCount ?? 0} Documents
                      </span>
                      <span className="text-xs text-blue-600 dark:text-cyan-400 font-bold group-hover:underline flex items-center gap-0.5 mt-1">
                        Open Matter <ChevronRight size={13} />
                      </span>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* Recent Vault Documents */}
          <div className="rounded-2xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-slate-100 dark:border-blue-900/40">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText size={16} className="text-blue-600 dark:text-cyan-400" />
                  Recent Documents
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">SHA-256 verified evidence & filings</p>
              </div>
              <Link
                to="/documents"
                className="flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline"
              >
                View All <ChevronRight size={13} />
              </Link>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-blue-900/30">
              <Link
                to="/documents/preview"
                className="flex items-center justify-between px-6 py-3.5 hover:bg-slate-50 dark:hover:bg-blue-950/30 transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                    <FileText size={16} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-cyan-400">
                      Evidence_Report.pdf (Forensic Lab Report)
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Sample ID: EV-001 • CASE-2026-001 • 10-06-2026
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300 text-[10px] font-bold uppercase">
                  Confidential
                </span>
              </Link>

              <Link
                to="/documents"
                className="flex items-center justify-between px-6 py-3.5 hover:bg-slate-50 dark:hover:bg-blue-950/30 transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                    <FileText size={16} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-cyan-400">
                      Bank_Statement.pdf
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Financial Records • CASE-2026-001 • 11-06-2026
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-cyan-300 text-[10px] font-bold uppercase">
                  Evidence
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Right column: Recent Activity (Step 9) + Quick 12-Step Access */}
        <div className="space-y-6">
          
          {/* Recent Activity & Audit Trail (Step 9) */}
          <div className="rounded-2xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-blue-900/40">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-blue-600 dark:text-cyan-400" />
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">Recent Activity (Step 9)</h3>
              </div>
              <Link to="/audit" className="text-[11px] font-bold text-blue-600 dark:text-cyan-400 hover:underline">
                View All
              </Link>
            </div>

            {/* Timestamps from infographic */}
            <div className="space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5 p-2 rounded-xl bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/30">
                <div className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Lock size={12} />
                </div>
                <div>
                  <div className="font-mono text-[10px] text-slate-500">10:32 AM</div>
                  <div className="text-[11px] font-semibold text-slate-800 dark:text-white">
                    <span className="font-bold text-blue-600 dark:text-cyan-400">Officer A</span> uploaded Evidence_Report.pdf
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2 rounded-xl bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/30">
                <div className="w-6 h-6 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Eye size={12} />
                </div>
                <div>
                  <div className="font-mono text-[10px] text-slate-500">10:35 AM</div>
                  <div className="text-[11px] font-semibold text-slate-800 dark:text-white">
                    <span className="font-bold text-blue-600 dark:text-cyan-400">Officer B</span> viewed Evidence_Report.pdf
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2 rounded-xl bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/30">
                <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Activity size={12} />
                </div>
                <div>
                  <div className="font-mono text-[10px] text-slate-500">11:10 AM</div>
                  <div className="text-[11px] font-semibold text-slate-800 dark:text-white">
                    <span className="font-bold text-blue-600 dark:text-cyan-400">Officer B</span> downloaded Evidence_Report.pdf
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2 rounded-xl bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/30">
                <div className="w-6 h-6 rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                  <FolderPlus size={12} />
                </div>
                <div>
                  <div className="font-mono text-[10px] text-slate-500">11:20 AM</div>
                  <div className="text-[11px] font-semibold text-slate-800 dark:text-white">
                    <span className="font-bold text-blue-600 dark:text-cyan-400">Officer A</span> uploaded new version of Evidence_Report.pdf
                  </div>
                </div>
              </div>
            </div>

            <Link
              to="/audit"
              className="w-full mt-2 py-2 text-center text-xs font-bold text-blue-600 dark:text-cyan-400 bg-blue-50 dark:bg-blue-950/40 rounded-xl hover:bg-blue-100 transition-colors block"
            >
              Open Full Audit Log & Blockchain
            </Link>
          </div>

          {/* Quick Step Launcher */}
          <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-5 shadow-lg space-y-3">
            <div className="flex items-center gap-2">
              <Compass size={18} className="text-cyan-300" />
              <h4 className="text-sm font-bold">12 Steps Master Guide</h4>
            </div>
            <p className="text-xs text-blue-100 leading-relaxed">
              Explore the entire legal document journey from Master Key login to Forensic PDF preview and Chain of Custody.
            </p>
            <Link
              to="/steps"
              className="w-full py-2 bg-white hover:bg-slate-100 text-blue-900 text-xs font-bold rounded-xl text-center shadow-md block transition-colors cursor-pointer"
            >
              Open Poster Showcase →
            </Link>
          </div>
        </div>
      </div>

      {/* Step 4: Create Case Modal */}
      <CreateCaseModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCaseCreated={() => loadData()}
      />
    </div>
  );
};

export default Dashboard;