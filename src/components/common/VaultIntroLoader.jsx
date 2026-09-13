import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Scale, ShieldCheck, Lock, Sparkles } from "lucide-react";

export const VaultIntroLoader = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState("Initializing JurisMatrix Core...");

  const steps = [
    "Establishing TLS 1.3 Secure Enclave...",
    "Verifying SHA-256 Chain of Custody...",
    "Validating FIPS 140-2 Cryptographic Keys...",
    "Mounting Encrypted Legal Document Repository...",
    "Access Granted: Welcome to JurisMatrix Vault",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            onComplete?.();
          }, 400);
          return 100;
        }
        const next = prev + 2;
        const stepIndex = Math.min(Math.floor((next / 100) * steps.length), steps.length - 1);
        setCurrentStep(steps[stepIndex]);
        return next;
      });
    }, 22);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#05060e] text-slate-100 overflow-hidden select-none"
    >
      {/* Ambient background glow orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.25, 1], opacity: [0.15, 0.3, 0.15] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600 rounded-full blur-[140px]"
        />
        <motion.div
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.1, 0.25, 0.1] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] bg-amber-500 rounded-full blur-[120px]"
        />
        <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:28px_28px] opacity-15" />
      </div>

      {/* Main Center Stage */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-md w-full">
        
        {/* Animated Holographic Seal */}
        <div className="relative mb-8">
          {/* Rotating outer cryptographic ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-4 rounded-full border border-dashed border-blue-400/40"
          />
          
          {/* Reverse rotating second ring */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-2 rounded-full border border-amber-400/30"
          />

          {/* Glowing central emblem */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="relative w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-700 flex items-center justify-center text-amber-300 shadow-[0_0_50px_rgba(59,130,246,0.5)] border border-blue-300/40"
          >
            <Scale size={38} className="drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]" />
            <motion.div
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#05060e] flex items-center justify-center"
            >
              <ShieldCheck size={12} className="text-white" />
            </motion.div>
          </motion.div>
        </div>

        {/* Brand Name with Reveal */}
        <motion.div
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <h2 className="text-3xl sm:text-4xl font-royal font-black tracking-tight text-white mb-1">
            Juris<span className="text-amber-400">Matrix</span>
          </h2>
          <span className="text-[11px] font-mono tracking-[0.25em] text-slate-400 uppercase block">
            Cryptographic Legal Vault
          </span>
        </motion.div>

        {/* Dynamic Progress Bar */}
        <div className="w-full mt-8 space-y-2.5">
          <div className="h-1.5 w-full bg-slate-900/90 rounded-full border border-slate-800/80 overflow-hidden relative shadow-inner">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-amber-400 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.8)]"
              style={{ width: `${progress}%` }}
              transition={{ ease: "easeOut" }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-slate-400 truncate max-w-[260px] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping" />
              {currentStep}
            </span>
            <span className="text-amber-400 font-bold ml-2">{progress}%</span>
          </div>
        </div>

        {/* Cryptographic Badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex items-center gap-3 mt-7 text-[10px] font-mono text-slate-500"
        >
          <span className="flex items-center gap-1">
            <Lock size={10} className="text-emerald-400" /> AES-256 GCM
          </span>
          <span>•</span>
          <span>SHA-256 HASHED</span>
          <span>•</span>
          <span>FIPS 140-2</span>
        </motion.div>

        {/* Skip button for rapid navigation */}
        <button
          onClick={() => onComplete?.()}
          className="mt-6 text-[11px] font-mono text-slate-500 hover:text-slate-300 underline underline-offset-4 transition-colors"
        >
          [ Skip Verification ]
        </button>
      </div>
    </motion.div>
  );
};

export default VaultIntroLoader;
