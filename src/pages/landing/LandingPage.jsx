import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Scale, 
  ShieldCheck, 
  Zap, 
  FileText, 
  Briefcase, 
  Lock, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Users, 
  FileSearch, 
  Shield, 
  Clock,
  Layers,
  ChevronRight,
  Database,
  Cpu,
  Fingerprint,
  Search,
  Check,
  X,
  Play,
  Terminal,
  RotateCcw,
  LayoutDashboard
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useTheme } from "../../context/ThemeContext";
import ThemeToggle from "../../components/common/ThemeToggle";
import VaultIntroLoader from "../../components/common/VaultIntroLoader";

export const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const { isDark } = useTheme();

  // Intro loader state (runs on first load or when manually replayed)
  const [showLoader, setShowLoader] = useState(() => {
    return !sessionStorage.getItem("jurismatrix_intro_seen");
  });

  const handleLoaderComplete = () => {
    sessionStorage.setItem("jurismatrix_intro_seen", "true");
    setShowLoader(false);
  };

  return (
    <>
      {/* ── Cinematic Entrance Loader ── */}
      <AnimatePresence>
        {showLoader && (
          <VaultIntroLoader onComplete={handleLoaderComplete} />
        )}
      </AnimatePresence>

      <div className="min-h-screen bg-slate-50 dark:bg-[#05060e] text-slate-900 dark:text-slate-100 font-modern overflow-x-hidden relative transition-colors duration-500">
        
        {/* Ambient Dynamic Background Lighting with Framer Motion */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          <motion.div
            animate={{
              x: [0, 50, 0],
              y: [0, -30, 0],
              scale: [1, 1.15, 1],
            }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
            className={`absolute -top-48 left-1/2 -translate-x-1/2 w-[1100px] h-[550px] rounded-full blur-[160px] opacity-60 transition-colors duration-700 ${
              isDark ? "bg-blue-600/20" : "bg-blue-400/25"
            }`}
          />
          <motion.div
            animate={{
              x: [0, -40, 0],
              y: [0, 40, 0],
              scale: [1, 1.1, 1],
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className={`absolute top-[750px] -left-60 w-[700px] h-[500px] rounded-full blur-[150px] opacity-40 transition-colors duration-700 ${
              isDark ? "bg-amber-500/10" : "bg-amber-400/15"
            }`}
          />
          <motion.div
            animate={{
              x: [0, 30, 0],
              y: [0, 30, 0],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            className={`absolute top-[1700px] -right-60 w-[800px] h-[600px] rounded-full blur-[160px] opacity-50 transition-colors duration-700 ${
              isDark ? "bg-indigo-600/15" : "bg-indigo-300/25"
            }`}
          />
          
          {/* Subtle Workspace Grid */}
          <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.06] dark:opacity-[0.12]" />
        </div>

        {/* ── Floating Public Navigation Bar ── */}
        <header className="sticky top-4 z-50 max-w-6xl mx-auto px-4">
          <motion.div
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border px-5 sm:px-6 h-16 flex items-center justify-between shadow-xl backdrop-blur-2xl transition-colors duration-300 bg-white/85 dark:bg-[#090d18]/85 border-slate-200/80 dark:border-slate-800/80 shadow-slate-200/40 dark:shadow-black/60"
          >
            <Link to="/" className="flex items-center gap-3 group">
              <motion.div
                whileHover={{ scale: 1.08, rotate: 3 }}
                whileTap={{ scale: 0.95 }}
                className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-700 flex items-center justify-center text-amber-300 shadow-md shadow-blue-900/20 border border-blue-400/30"
              >
                <Scale size={18} />
              </motion.div>
              <div className="flex flex-col">
                <span className="text-xl font-royal font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
                  Juris<span className="text-amber-500 dark:text-amber-400">Matrix</span>
                </span>
                <span className="text-[9px] font-mono tracking-widest text-slate-500 dark:text-slate-400 uppercase">
                  Legal Vault Intelligence
                </span>
              </div>
            </Link>

            {/* Navigation Items */}
            <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <a href="#about" className="hover:text-blue-600 dark:hover:text-white transition-colors">About</a>
              <a href="#features" className="hover:text-blue-600 dark:hover:text-white transition-colors">Features</a>
              <a href="#security" className="hover:text-blue-600 dark:hover:text-white transition-colors">Security</a>
            </nav>

            {/* Action CTAs & Theme Toggle */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <ThemeToggle />

              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-900/25 cursor-pointer"
                >
                  <span>Workspace</span>
                  <ArrowRight size={14} />
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-3.5 py-2 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-white text-xs font-bold rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/login"
                    className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-900/25 border border-blue-400/25"
                  >
                    <span>Launch Portal</span>
                    <ChevronRight size={14} />
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        </header>

        {/* ── Hero Section ── */}
        <section className="relative z-10 pt-16 sm:pt-24 pb-20 px-6 text-center max-w-5xl mx-auto">
          
          {/* Animated Pill Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border shadow-sm backdrop-blur-md mb-6 bg-white/80 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 text-blue-600 dark:text-blue-400 text-xs font-semibold"
          >
            <Sparkles size={14} className="text-amber-400 animate-spin-slow" />
            <span className="font-classic text-xs tracking-wide text-slate-800 dark:text-slate-200">Zero-Knowledge Cryptographic Vault</span>
            <span className="text-slate-300 dark:text-slate-600">•</span>
            <span className="text-amber-500 dark:text-amber-400 font-mono text-[11px]">FIPS 140-2 Active</span>
          </motion.div>

          {/* Hero Title with Royal Typography */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-4xl sm:text-6xl lg:text-7xl font-royal font-black tracking-tight text-slate-900 dark:text-white leading-[1.12] mb-6"
          >
            Architected for <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 dark:from-blue-400 dark:via-indigo-300 dark:to-cyan-300">Complex Law</span>, Engineered for <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 dark:from-amber-300 dark:via-amber-400 dark:to-amber-500">Ironclad Speed</span>.
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="text-base sm:text-lg font-classic italic text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed mb-10"
          >
            "Where evidentiary integrity meets real-time digital intelligence. Verifiable courtroom custody, optical clause parsing, and cryptographic matter indexing."
          </motion.p>

          {/* CTA Buttons with Framer Motion Physics */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
          >
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/steps"
                className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-bold rounded-2xl transition-all shadow-xl shadow-blue-900/30 border border-blue-400/30 group cursor-pointer"
              >
                <span>View 12 Simple Steps Guide</span>
                <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform" />
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/dashboard"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-4 rounded-2xl border text-sm font-bold transition-all backdrop-blur-md bg-white/80 dark:bg-[#0c1c33] border-slate-200 dark:border-blue-900/60 text-slate-800 dark:text-cyan-300 hover:border-blue-500 cursor-pointer shadow-sm"
              >
                <LayoutDashboard size={16} className="text-blue-600 dark:text-cyan-400" />
                <span>Open SDMS Dashboard</span>
              </Link>
            </motion.div>

          </motion.div>

          {/* Metrics Quick Strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto mb-16"
          >
            {[
              { val: "$42B+", label: "Litigation Value Sealed" },
              { val: "SHA-256", label: "Tamper-Evident Hashing" },
              { val: "100%", label: "Zero-Knowledge Custody" },
              { val: "<15ms", label: "Multi-Clause OCR Latency" },
            ].map((m, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl border bg-white/70 dark:bg-dark-950/70 border-slate-200 dark:border-slate-800/80 backdrop-blur-md shadow-sm"
              >
                <div className="text-lg font-royal font-bold text-blue-600 dark:text-amber-400 leading-none">
                  {m.val}
                </div>
                <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-wider">
                  {m.label}
                </div>
              </div>
            ))}
          </motion.div>

        </section>

        {/* ── Core Enterprise Features ── */}
        <section id="features" className="py-20 px-6 max-w-6xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <span className="text-xs font-mono text-blue-600 dark:text-blue-400 uppercase tracking-widest block mb-2">
              Forensic Capability Matrix
            </span>
            <h2 className="text-3xl sm:text-5xl font-royal font-bold text-slate-900 dark:text-white tracking-tight">
              Courtroom-Grade Legal Infrastructure
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto mt-3">
              Eliminate discovery disputes and evidentiary sanctions with an automated cryptographic record.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: ShieldCheck,
                color: "text-emerald-500",
                bg: "bg-emerald-500/10 border-emerald-500/20",
                title: "Chain of Custody Sealing",
                desc: "Every download, export, and annotation generates an immutable audit entry verified under SHA-256.",
              },
              {
                icon: Cpu,
                color: "text-blue-500",
                bg: "bg-blue-500/10 border-blue-500/20",
                title: "Multi-Clause OCR & AI",
                desc: "High-speed OCR scans scanned briefs, contracts, and transcripts, automatically tagging indemnities and warranties.",
              },
              {
                icon: Lock,
                color: "text-amber-500",
                bg: "bg-amber-500/10 border-amber-500/20",
                title: "Granular Privilege Gates",
                desc: "Partition sensitive trial materials between Senior Partners, External Experts, and Junior Associates with zero leak vectors.",
              },
              {
                icon: Briefcase,
                color: "text-indigo-500",
                bg: "bg-indigo-500/10 border-indigo-500/20",
                title: "Matter & Docket Hub",
                desc: "Organize hundreds of litigation matters with court docket tracking, assigned judges, opposing counsel, and filing stages.",
              },
              {
                icon: Clock,
                color: "text-purple-500",
                bg: "bg-purple-500/10 border-purple-500/20",
                title: "Judicial Deadline Radar",
                desc: "Automatic statutory countdowns for discovery cutoffs, summary judgment motions, and trial appearance dates.",
              },
              {
                icon: Database,
                color: "text-cyan-500",
                bg: "bg-cyan-500/10 border-cyan-500/20",
                title: "Digital Evidence Room",
                desc: "Store multimedia depositions, forensic bitstream images, and physical evidence photos with cryptographic tamper stamps.",
              },
            ].map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  whileHover={{ y: -6, scale: 1.02 }}
                  className="rounded-3xl p-6 sm:p-7 border backdrop-blur-xl transition-all shadow-md bg-white/80 dark:bg-[#0b101d]/80 border-slate-200 dark:border-slate-800/80 shadow-slate-200/50 dark:shadow-black/40 hover:border-blue-400 dark:hover:border-blue-500/40"
                >
                  <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-5 ${feat.bg} ${feat.color}`}>
                    <Icon size={22} />
                  </div>
                  <h3 className="text-lg font-bold font-royal text-slate-900 dark:text-white mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feat.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ── Security Comparison Matrix ── */}
        <section id="security" className="py-20 px-6 max-w-5xl mx-auto relative z-10">
          <div className="rounded-3xl p-8 sm:p-10 border bg-white/90 dark:bg-dark-900/90 border-slate-200 dark:border-slate-800 shadow-2xl backdrop-blur-2xl">
            <div className="text-center mb-10">
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 uppercase tracking-widest block mb-1">
                Compliance & Trust Architecture
              </span>
              <h3 className="text-2xl sm:text-4xl font-royal font-bold text-slate-900 dark:text-white">
                JurisMatrix vs Generic Cloud Storage
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider font-mono">
                    <th className="py-3 px-4">Evidentiary Requirement</th>
                    <th className="py-3 px-4 text-blue-600 dark:text-amber-400 font-bold">JurisMatrix Vault</th>
                    <th className="py-3 px-4">Standard Cloud Drives</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60 font-medium">
                  {[
                    { req: "Cryptographic SHA-256 Chain of Custody", jm: true, cloud: false },
                    { req: "Zero-Knowledge Hardware Sealed Vault", jm: true, cloud: false },
                    { req: "Optical Character Recognition with Legal Clause Parsing", jm: true, cloud: false },
                    { req: "Court-Admissible Tamper Verification Certificate", jm: true, cloud: false },
                    { req: "Role-Based Privilege Gates (Attorney-Client / Work Product)", jm: true, cloud: false },
                  ].map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                      <td className="py-3.5 px-4 text-slate-800 dark:text-slate-200 font-semibold">{row.req}</td>
                      <td className="py-3.5 px-4 text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1.5">
                        <CheckCircle2 size={16} />
                        <span>Built-in by default</span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 flex items-center gap-1.5">
                        <X size={15} className="text-rose-400" />
                        <span>Requires complex 3rd party plugins</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ── Call To Action Banner ── */}
        <section className="py-16 px-6 max-w-5xl mx-auto relative z-10 text-center">
          <div className="rounded-3xl p-10 sm:p-14 border bg-gradient-to-br from-blue-600 via-indigo-700 to-blue-800 text-white shadow-2xl relative overflow-hidden">
            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <span className="px-3.5 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-semibold uppercase tracking-wider inline-block">
                Immediate Courtroom Clearance
              </span>
              <h2 className="text-3xl sm:text-5xl font-royal font-bold tracking-tight text-white leading-tight">
                Secure Your Matters Under Cryptographic Seal.
              </h2>
              <p className="text-xs sm:text-sm text-blue-100 font-medium">
                Experience instant litigation intelligence, tamper-proof evidentiary custody, and multi-user trial preparation.
              </p>
              <div className="pt-3">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-white hover:bg-slate-100 text-blue-900 text-sm font-bold rounded-2xl shadow-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <span>Launch JurisMatrix Portal</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── Landing Page Footer ── */}
        <footer className="py-8 px-6 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Scale size={16} className="text-amber-500" />
            <span className="font-royal font-bold text-slate-700 dark:text-slate-300">JurisMatrix Vault</span>
            <span>• Cryptographic Legal Intelligence Platform</span>
          </div>
          <div>
            © {new Date().getFullYear()} JurisMatrix Inc. All rights reserved.
          </div>
        </footer>

      </div>
    </>
  );
};

export default LandingPage;
