import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon, Sparkles } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export const ThemeToggle = ({ className = "", showLabel = true, compact = false }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.94 }}
      className={`relative inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl transition-all duration-300 border shadow-sm cursor-pointer select-none ${
        isDark
          ? "bg-[#0d213f] hover:bg-[#112d57] border-blue-500/50 text-blue-200 shadow-blue-950/60"
          : "bg-white hover:bg-slate-50 border-slate-300 text-slate-800 shadow-slate-200/80"
      } ${className}`}
      title={isDark ? "Currently Blue Vault. Click to switch to White Theme" : "Currently White Theme. Click to switch to Blue Vault Theme"}
      aria-label="Toggle White / Blue Vault theme"
    >
      <div className="relative w-5 h-5 flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.div
              key="blue-moon"
              initial={{ y: -14, opacity: 0, rotate: -45 }}
              animate={{ y: 0, opacity: 1, rotate: 0 }}
              exit={{ y: 14, opacity: 0, rotate: 45 }}
              transition={{ duration: 0.2 }}
              className="text-cyan-400"
            >
              <Moon size={18} className="fill-cyan-400/30 stroke-[2.2]" />
            </motion.div>
          ) : (
            <motion.div
              key="white-sun"
              initial={{ y: 14, opacity: 0, rotate: 45 }}
              animate={{ y: 0, opacity: 1, rotate: 0 }}
              exit={{ y: -14, opacity: 0, rotate: -45 }}
              transition={{ duration: 0.2 }}
              className="text-amber-500"
            >
              <Sun size={18} className="stroke-[2.4]" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {showLabel && !compact && (
        <span className="text-xs sm:text-sm font-bold tracking-wide">
          {isDark ? (
            <span className="text-cyan-300 flex items-center gap-1.5">
              Blue Vault <span className="text-xs text-blue-300/80 font-medium hidden lg:inline">(Click for White)</span>
            </span>
          ) : (
            <span className="text-slate-900 flex items-center gap-1.5">
              White Theme <span className="text-xs text-slate-500 font-medium hidden lg:inline">(Click for Blue)</span>
            </span>
          )}
        </span>
      )}

      {/* Pill indicator */}
      <span
        className={`w-2 h-2 rounded-full transition-colors ${
          isDark
            ? "bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)] animate-pulse"
            : "bg-blue-600 shadow-[0_0_6px_rgba(37,99,235,0.6)]"
        }`}
      />
    </motion.button>
  );
};

export default ThemeToggle;

