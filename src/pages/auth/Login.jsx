import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../hooks/useAuth";
import {
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  Sparkles,
  AlertCircle,
  ShieldCheck,
  KeyRound
} from "lucide-react";
import { isValidEmail } from "../../utils/validation";

export const Login = () => {
  const [loginEmail, setLoginEmail] = useState("officer.legal@sdms.gov.in");
  const [loginPassword, setLoginPassword] = useState("password123");
  const [masterKey, setMasterKey] = useState("INVESTIGATOR_MASTER_KEY_2026");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!isValidEmail(loginEmail)) {
      setError("Please enter a valid official SDMS counsel email.");
      return;
    }
    if (!loginPassword) {
      setError("Please enter your system password.");
      return;
    }
    if (!masterKey || masterKey.trim().length < 4) {
      setError("Master key is mandatory for this role.");
      return;
    }

    setLoading(true);
    const result = await login(loginEmail, loginPassword, masterKey);
    setLoading(false);

    if (result.success) {
      navigate("/dashboard");
    } else {
      setError(result.error || "Authentication failed. Please verify credentials and master key.");
    }
  };

  const handle1ClickDemoAccess = async () => {
    setLoading(true);
    setError("");
    const result = await login("officer.legal@sdms.gov.in", "password123", "INVESTIGATOR_MASTER_KEY_2026");
    setLoading(false);
    if (result.success) {
      navigate("/dashboard");
    } else {
      setError("Demo access failed.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-3xl p-6 sm:p-8 shadow-2xl bg-white dark:bg-[#0c1a2e] border border-slate-200 dark:border-blue-900/50 relative overflow-hidden transition-colors duration-300"
    >
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-600" />

      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
            1
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
            Step 1: Open the System
          </span>
        </div>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-2 p-2.5 rounded-xl mb-4 text-xs font-medium bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300"
          >
            <AlertCircle size={14} className="shrink-0 text-rose-500" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleLogin} className="space-y-3.5">
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Username / Email
          </label>
          <div className="relative group">
            <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500" />
            <input
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value.trim().toLowerCase())}
              placeholder="officer.legal@sdms.gov.in"
              required
              className="w-full bg-slate-50 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/50 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 font-medium"
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Password
            </label>
            <Link to="/forgot-password" className="text-[11px] font-semibold text-blue-600 dark:text-cyan-400 hover:underline">
              Forgot Password?
            </Link>
          </div>
          <div className="relative group">
            <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500" />
            <input
              type={showPassword ? "text" : "password"}
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full bg-slate-50 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/50 rounded-xl pl-10 pr-10 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 font-medium"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Master Key
          </label>
          <div className="relative group">
            <KeyRound size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500" />
            <input
              type="text"
              value={masterKey}
              onChange={(e) => setMasterKey(e.target.value)}
              placeholder="INVESTIGATOR_MASTER_KEY_2026"
              required
              className="w-full bg-slate-50 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/50 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 font-medium"
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-1">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded text-blue-600 border-slate-300"
            />
            <span>Remember me</span>
          </label>
          <span className="text-[11px] font-mono text-slate-400">Gov Vault Node 1</span>
        </div>

        <div className="pt-2 space-y-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{loading ? "Authenticating..." : "Login"}</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </form>

      <div className="mt-4 text-center">
        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
          New legal officer or attorney?{" "}
          <Link
            to="/register"
            className="font-bold text-blue-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1"
          >
            <span>Register Account (Sign Up)</span>
            <ArrowRight size={12} />
          </Link>
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-200 dark:border-blue-900/40">
        <button
          type="button"
          onClick={handle1ClickDemoAccess}
          className="w-full py-2 px-3 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/30 dark:hover:bg-amber-900/40 border border-amber-300 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
        >
          <Sparkles size={14} className="text-amber-500" />
          <span>1-Click Instant Evaluator Access</span>
        </button>
      </div>
    </motion.div>
  );
};

export default Login;
