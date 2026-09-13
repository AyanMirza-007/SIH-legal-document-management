import React from "react";
import { Outlet } from "react-router-dom";
import { motion } from "framer-motion";
import { Scale, ShieldCheck, Sparkles, Lock } from "lucide-react";
import ThemeToggle from "../components/common/ThemeToggle";
import { useTheme } from "../context/ThemeContext";

export const AuthLayout = () => {
  const { isDark } = useTheme();

  return (
    <div className="min-h-screen w-full relative flex flex-col justify-between overflow-hidden transition-colors duration-500 bg-slate-50 dark:bg-[#05070d] text-slate-900 dark:text-slate-100">
      
      {/* ── Background Ambient Glowing Orbs with Framer Motion ── */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <motion.div
          animate={{
            x: [0, 40, 0],
            y: [0, -30, 0],
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className={`absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[550px] rounded-full blur-[140px] opacity-70 transition-colors duration-700 ${
            isDark ? "bg-blue-600/15" : "bg-blue-400/20"
          }`}
        />
        <motion.div
          animate={{
            x: [0, -30, 0],
            y: [0, 35, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
          className={`absolute bottom-0 right-10 w-[550px] h-[500px] rounded-full blur-[130px] opacity-60 transition-colors duration-700 ${
            isDark ? "bg-amber-500/10" : "bg-amber-400/15"
          }`}
        />
        <motion.div
          animate={{
            x: [0, 25, 0],
            y: [0, 25, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 4,
          }}
          className={`absolute top-1/3 left-10 w-[400px] h-[400px] rounded-full blur-[120px] opacity-50 transition-colors duration-700 ${
            isDark ? "bg-indigo-600/10" : "bg-indigo-300/20"
          }`}
        />

        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.07] dark:opacity-[0.12]" />
      </div>

      {/* ── Top Bar with Theme Toggle ── */}
      <header className="relative z-20 w-full px-4 sm:px-8 py-4 flex items-center justify-between max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 flex items-center justify-center text-white shadow-md shadow-blue-900/20 border border-blue-400/30">
            <Scale size={20} />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight block leading-none text-slate-900 dark:text-white">
              Doc<span className="text-blue-600 dark:text-cyan-400">Secure</span>
            </span>
            <span className="text-[10px] font-mono text-slate-500 dark:text-blue-300/70 uppercase tracking-wider block mt-0.5">
              SDMS Gov Portal • https://sdms.gov.in
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex items-center gap-3"
        >
          <a
            href="/steps"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-cyan-300 hover:bg-blue-100 transition-colors"
          >
            <span>12 Steps Visual Guide</span>
          </a>
          <ThemeToggle showLabel={true} />
        </motion.div>
      </header>

      {/* ── Main Content Area ── */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-6 sm:px-6 w-full max-w-xl mx-auto">
        
        {/* Browser URL Bar Simulator */}
        <div className="w-full max-w-lg mx-auto mb-4 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-[#0c1a2e]/90 border border-slate-200 dark:border-blue-900/50 shadow-sm flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 font-mono">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
            </div>
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-100 dark:bg-[#071120] text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              <Lock size={11} className="text-emerald-500" />
              <span>https://sdms.gov.in/auth</span>
            </div>
          </div>
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">256-Bit SSL</span>
        </div>

        {/* Dynamic Form Outlet */}
        <div className="w-full max-w-lg">
          <Outlet />
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="relative z-10 py-4 px-6 text-center text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between max-w-7xl mx-auto w-full gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck size={13} className="text-emerald-500" />
          <span>Secure Digital Document Management System • Official Legal Gateway</span>
        </div>
        <div>
          FIPS 140-2 Cryptographic Standards • Step 1 & 2 Authentication
        </div>
      </footer>
    </div>
  );
};

export default AuthLayout;
