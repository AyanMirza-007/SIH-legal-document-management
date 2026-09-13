import React from "react";
import { ShieldCheck, Lock } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="mt-auto px-8 py-4 border-t border-slate-200 dark:border-slate-800/60 bg-white/80 dark:bg-[#070a12]/70 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <ShieldCheck size={14} className="text-emerald-500" />
        <span>© {new Date().getFullYear()} <strong>DocSecure SDMS</strong> — Secure Digital Document Management. All rights reserved.</span>
      </div>

      <div className="flex items-center gap-6 text-[11px]">
        <div className="flex items-center gap-1.5 text-slate-400">
          <Lock size={11} className="text-blue-400" />
          <span>AES-256 Bit Encryption Active</span>
        </div>
        <a href="#compliance" className="hover:text-slate-300 transition-colors">
          Security & Privacy
        </a>
        <a href="#help" className="hover:text-slate-300 transition-colors">
          Support
        </a>
      </div>
    </footer>
  );
};

export default Footer;
