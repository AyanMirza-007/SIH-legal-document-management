import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, 
  Lock, 
  AlertOctagon, 
  CheckCircle2, 
  Key, 
  Server, 
  Activity, 
  FileCheck,
  AlertTriangle
} from "lucide-react";
import { securityService } from "../../services/securityService";
import { formatDate } from "../../utils/formatDate";

export const SecurityCenter = () => {
  const [stats, setStats] = useState({
    authentication: "ACTIVE",
    encryption: "ACTIVE (AES-256 / TLS 1.3)",
    auditLogging: "ACTIVE (Tamper-Resistant)",
    documentIntegrity: "VERIFIED",
    totalDocuments: 0,
    verifiedDocuments: 0,
    underReviewDocuments: 0,
    alertDocuments: 0
  });
  const [logs, setLogs] = useState([]);
  const [alertTriggered, setAlertTriggered] = useState(false);

  const loadData = async () => {
    try {
      const [s, l] = await Promise.all([
        securityService.getSecurityStats(),
        securityService.getSecurityLogs()
      ]);
      if (s) setStats(s);
      if (l) setLogs(l);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleTriggerSimulatedMismatch = async () => {
    await securityService.logIncident({
      type: "ERROR",
      title: "Simulated Hash Mismatch Detected",
      detail: "Manual diagnostic triggered: Original SHA-256 does not match disk image for Vault Artifact.",
      ip: "10.0.4.19 (Admin Diagnostics)",
      user: "System Audit Agent"
    });
    setAlertTriggered(true);
    await loadData();
  };

  const handleRestoreIntegrity = async () => {
    try {
      await securityService.restoreIntegrity();
      setAlertTriggered(false);
      await loadData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 animate-entrance">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-royal font-semibold mb-1">
            <ShieldCheck size={13} />
            <span>Cryptographic Trust & Threat Mitigation</span>
          </div>
          <h1 className="text-2xl font-royal font-bold text-slate-900 dark:text-white tracking-tight">
            Security & Cryptographic Trust Center
          </h1>
          <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 font-modern">
            Real-time status of zero-knowledge storage, tamper detection telemetry, and judicial chain-of-custody verification.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleTriggerSimulatedMismatch}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-rose-950 border border-rose-500/30 hover-glow cursor-pointer"
          >
            Simulate Document Tamper Alert
          </button>
          <button
            onClick={handleRestoreIntegrity}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-all shadow-md border border-emerald-500/30 flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck size={14} />
            <span>Restore Integrity</span>
          </button>
        </div>
      </div>

      {/* Security Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl glass-card-interactive border border-slate-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider">Authentication</span>
            <div className="text-xl font-bold font-royal text-slate-900 dark:text-white mt-0.5">{stats.authentication}</div>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-mono flex items-center gap-1 mt-1 font-semibold">
              <CheckCircle2 size={11} /> Master Key / JWT Verified
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Key size={18} />
          </div>
        </div>

        <div className="p-5 rounded-2xl glass-card-interactive border border-slate-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider">Vault Encryption</span>
            <div className="text-xl font-bold font-royal text-slate-900 dark:text-white mt-0.5">AES-256</div>
            <span className="text-[10px] text-blue-700 dark:text-blue-400 font-mono flex items-center gap-1 mt-1 font-semibold">
              <Lock size={11} /> TLS 1.3 In Transit
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Lock size={18} />
          </div>
        </div>

        <div className="p-5 rounded-2xl glass-card-interactive border border-slate-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider">Audit Logging</span>
            <div className="text-xl font-bold font-royal text-slate-900 dark:text-white mt-0.5">{stats.auditLogging}</div>
            <span className="text-[10px] text-indigo-700 dark:text-indigo-400 font-mono flex items-center gap-1 mt-1 font-semibold">
              <Activity size={11} /> Tamper-Evident Chain
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Activity size={18} />
          </div>
        </div>

        <div className="p-5 rounded-2xl glass-card-interactive border border-slate-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider">Integrity Rate</span>
            <div className="text-xl font-bold font-royal text-slate-900 dark:text-white mt-0.5">
              {stats.totalDocuments > 0 ? Math.round((stats.verifiedDocuments / stats.totalDocuments) * 100) : 100}%
            </div>
            <span className="text-[10px] text-amber-700 dark:text-amber-400 font-mono flex items-center gap-1 mt-1 font-semibold">
              <FileCheck size={11} /> {stats.verifiedDocuments} Verified Docs
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <FileCheck size={18} />
          </div>
        </div>
      </div>

      {/* Security Alert Notification if Triggered or Active in Ledger */}
      {(alertTriggered || (stats.alertDocuments && stats.alertDocuments > 0)) && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-600 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-entrance">
          <div className="flex items-center gap-3">
            <AlertOctagon size={22} className="text-rose-600 dark:text-rose-400 shrink-0" />
            <div>
              <strong className="text-xs font-royal text-rose-900 dark:text-white block font-bold">
                CRITICAL HASH MISMATCH DETECTED ({stats.alertDocuments || 1} Record Flagged)
              </strong>
              <span className="text-[11px] text-rose-700 dark:text-rose-300 font-medium">
                Cryptographic divergence logged in MySQL tamper-evident audit ledger.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleRestoreIntegrity}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs rounded-lg transition-colors font-semibold shadow-sm flex items-center gap-1 cursor-pointer"
            >
              <ShieldCheck size={13} />
              <span>Re-anchor Root Hashes</span>
            </button>
            <button
              onClick={() => setAlertTriggered(false)}
              className="px-3 py-1.5 bg-white hover:bg-slate-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-slate-300 dark:border-zinc-700 text-xs text-slate-800 dark:text-zinc-300 rounded-lg transition-colors font-medium shadow-sm cursor-pointer"
            >
              Acknowledge
            </button>
          </div>
        </div>
      )}

      {/* Telemetry Log */}
      <div className="glass rounded-3xl p-6 border border-slate-200 dark:border-zinc-800">
        <h3 className="text-sm font-royal font-bold text-slate-900 dark:text-white mb-4 pb-3 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
          <span>Real-time Security Telemetry & Incident Logs</span>
          <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Live DB Telemetry Active
          </span>
        </h3>

        <div className="divide-y divide-slate-200 dark:divide-zinc-800/70">
          {logs.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 dark:text-zinc-400">
              <ShieldCheck size={28} className="mx-auto mb-2 text-emerald-500" />
              <span className="font-semibold text-slate-700 dark:text-zinc-200">No active security alerts or hash mismatches detected.</span>
              <p className="text-[11px] text-slate-400 mt-0.5">All cryptographic node hashes and tamper-evident audit seals match root ledger.</p>
            </div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${log.type === "ERROR" ? "bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800" : log.type === "WARNING" ? "bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800" : "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"}`}
                  >
                    {log.type}
                  </span>
                  <div>
                    <strong className="text-slate-900 dark:text-zinc-200 block text-xs font-bold">{log.title}</strong>
                    <p className="text-slate-600 dark:text-zinc-400 text-[11px] font-medium">{log.detail}</p>
                  </div>
                </div>

                <div className="text-right text-[11px] text-slate-500 dark:text-zinc-500 font-mono">
                  <div>{formatDate(log.timestamp)}</div>
                  <div>Node IP: {log.ip} ({log.user})</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
export default SecurityCenter;
