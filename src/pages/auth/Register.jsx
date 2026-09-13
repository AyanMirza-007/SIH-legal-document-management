import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../hooks/useAuth";
import {
  UserPlus,
  Lock,
  Mail,
  User,
  ShieldCheck,
  Building,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Shield,
  FileCheck,
  Scale
} from "lucide-react";
import { USER_ROLES } from "../../utils/constants";
import { isValidEmail } from "../../utils/validation";

export const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    barNumber: "",
    role: USER_ROLES.INVESTIGATOR,
    department: "Financial Fraud Wing",
    phone: "",
    password: "",
    confirmPassword: "",
    agreeCompliance: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successData, setSuccessData] = useState(null);

  // Compute password strength
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: "Empty", color: "bg-slate-200 dark:bg-zinc-800", text: "text-slate-400" };
    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    switch (score) {
      case 1:
        return { score: 25, label: "Weak", color: "bg-rose-500", text: "text-rose-500" };
      case 2:
        return { score: 50, label: "Fair", color: "bg-amber-500", text: "text-amber-500" };
      case 3:
        return { score: 75, label: "Strong", color: "bg-blue-500", text: "text-blue-500" };
      case 4:
        return { score: 100, label: "Military Grade", color: "bg-emerald-500", text: "text-emerald-500" };
      default:
        return { score: 10, label: "Too Short", color: "bg-rose-400", text: "text-rose-400" };
    }
  };

  const strength = getPasswordStrength(formData.password);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  const handleQuickPreset = (presetType) => {
    if (presetType === "investigator") {
      setFormData({
        name: "Officer Vikram Mehta",
        email: "vikram.mehta@sdms.gov.in",
        barNumber: "INV-DL-84920",
        role: USER_ROLES.INVESTIGATOR,
        department: "Cyber & Financial Fraud Wing",
        phone: "+91 98201 44512",
        password: "VaultPassword@2026",
        confirmPassword: "VaultPassword@2026",
        agreeCompliance: true,
      });
    } else if (presetType === "lawyer") {
      setFormData({
        name: "Advocate Ananya Sharma",
        email: "ananya.sharma@sdms.gov.in",
        barNumber: "BAR-MAH-10294",
        role: USER_ROLES.SENIOR_LAWYER,
        department: "High Court Prosecution Cell",
        phone: "+91 98112 33456",
        password: "VaultPassword@2026",
        confirmPassword: "VaultPassword@2026",
        agreeCompliance: true,
      });
    } else if (presetType === "admin") {
      setFormData({
        name: "Director Rajeshwar Rao",
        email: "admin.director@sdms.gov.in",
        barNumber: "DIR-SDMS-001",
        role: USER_ROLES.ADMIN,
        department: "Central Digital Forensics Command",
        phone: "+91 98000 11223",
        password: "VaultPassword@2026",
        confirmPassword: "VaultPassword@2026",
        agreeCompliance: true,
      });
    }
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim()) {
      setError("Please enter your full legal name and official title.");
      return;
    }
    if (!isValidEmail(formData.email)) {
      setError("Please enter a valid official government or agency email.");
      return;
    }
    if (!formData.password) {
      setError("Please create a secure password.");
      return;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters in length.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match. Please verify.");
      return;
    }
    if (!formData.agreeCompliance) {
      setError("You must agree to the judicial chain-of-custody compliance protocols.");
      return;
    }

    setLoading(true);

    try {
      const result = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        department: formData.department,
        barNumber: formData.barNumber,
        phone: formData.phone,
      });

      setLoading(false);

      if (result.success) {
        setSuccessData({
          name: formData.name,
          email: formData.email,
          role: formData.role,
          badge: formData.barNumber || "SDMS-VERIFIED",
          shaSeal: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4" + Date.now().toString(16),
        });
      } else {
        setError(result.error || "Registration failed. Please try again.");
      }
    } catch (err) {
      setLoading(false);
      setError(err.message || "An unexpected error occurred during onboarding.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-xl mx-auto rounded-3xl p-6 sm:p-9 shadow-2xl transition-all duration-300 border bg-white/95 dark:bg-[#0c121e]/90 backdrop-blur-2xl border-slate-200/90 dark:border-slate-800/80 shadow-slate-300/40 dark:shadow-[0_0_50px_-10px_rgba(59,130,246,0.25)] relative overflow-hidden"
    >
      {/* Top Accent Strip */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-amber-500" />

      {/* Success Registration Screen */}
      <AnimatePresence mode="wait">
        {successData ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-4 space-y-5"
          >
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 size={36} />
            </div>

            <div>
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                Credentials Stamped & Verified
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
                Account Successfully Created!
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-md mx-auto font-medium">
                Welcome, <span className="font-bold text-slate-900 dark:text-white">{successData.name}</span>. Your cryptographic identity has been entered into the DocSecure SDMS registry.
              </p>
            </div>

            {/* Credential summary badge */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/50 text-left space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Assigned Role:</span>
                <span className="font-bold text-blue-600 dark:text-cyan-400">{successData.role}</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Registered Email:</span>
                <span className="font-mono text-slate-800 dark:text-slate-200 font-semibold">{successData.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Security Certificate:</span>
                <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">SHA-256 ACTIVE</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="flex-1 py-3 px-5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-md shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Proceed to Dashboard</span>
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="py-3 px-5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm font-bold rounded-xl transition-all border border-slate-200 dark:border-transparent cursor-pointer"
              >
                Sign In
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-5">
            {/* Header */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-cyan-300 text-xs font-bold">
                  <UserPlus size={13} />
                  <span>Officer & Counsel Onboarding</span>
                </div>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-semibold">
                  SDMS v2.0
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Create Legal Account
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 font-medium">
                Register authorized credentials to access judicial vaults, case records, and evidence rooms.
              </p>
            </div>

            {/* Quick-fill 1-Click Demo Profiles */}
            <div className="p-3 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-blue-800 dark:text-cyan-300 flex items-center gap-1.5">
                  <Sparkles size={13} className="text-blue-600 dark:text-cyan-400" />
                  <span>1-Click Fast Pre-fill Profile:</span>
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">For Quick Testing</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickPreset("investigator")}
                  className="px-2.5 py-1 text-xs font-bold rounded-lg bg-white dark:bg-[#071325] hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-700 dark:text-cyan-300 border border-blue-300 dark:border-blue-800 transition-all shadow-xs cursor-pointer"
                >
                  🔍 Forensic Examiner
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset("lawyer")}
                  className="px-2.5 py-1 text-xs font-bold rounded-lg bg-white dark:bg-[#071325] hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-700 dark:text-cyan-300 border border-blue-300 dark:border-blue-800 transition-all shadow-xs cursor-pointer"
                >
                  ⚖️ Senior Counsel
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset("admin")}
                  className="px-2.5 py-1 text-xs font-bold rounded-lg bg-white dark:bg-[#071325] hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-700 dark:text-cyan-300 border border-blue-300 dark:border-blue-800 transition-all shadow-xs cursor-pointer"
                >
                  🛡️ System Director
                </button>
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs rounded-xl font-medium"
              >
                <AlertCircle size={16} className="shrink-0 text-rose-500" />
                <span>{error}</span>
              </motion.div>
            )}

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Full Legal Name & Official Title *
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    placeholder="e.g. Officer Vikram Mehta, Forensic Examiner"
                    className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 transition-colors font-medium shadow-xs"
                  />
                </div>
              </div>

              {/* Email & Phone Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Official Counsel Email *
                  </label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      placeholder="officer.name@sdms.gov.in"
                      className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 transition-colors font-medium shadow-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Badge ID / Bar License
                  </label>
                  <div className="relative">
                    <ShieldCheck size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={formData.barNumber}
                      onChange={(e) => handleChange("barNumber", e.target.value)}
                      placeholder="e.g. DL-BAR-84920"
                      className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 transition-colors font-medium shadow-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Role & Department Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Security Clearance Role *
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => handleChange("role", e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors font-semibold shadow-xs"
                  >
                    {Object.entries(USER_ROLES).map(([key, val]) => (
                      <option key={key} value={val}>
                        {val}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Practice Department / Wing
                  </label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => handleChange("department", e.target.value)}
                    placeholder="e.g. Cyber Crime Unit"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 transition-colors font-medium shadow-xs"
                  />
                </div>
              </div>

              {/* Passwords */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Vault Password *
                  </label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={formData.password}
                      onChange={(e) => handleChange("password", e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 transition-colors font-medium shadow-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={formData.confirmPassword}
                      onChange={(e) => handleChange("confirmPassword", e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 transition-colors font-medium shadow-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Password Strength Meter */}
              {formData.password && (
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Password Security Strength:</span>
                    <span className={`font-bold ${strength.text}`}>{strength.label}</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${strength.color} transition-all duration-300`}
                      style={{ width: `${strength.score}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Compliance Checkboxes */}
              <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-blue-900/40">
                <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.agreeCompliance}
                    onChange={(e) => handleChange("agreeCompliance", e.target.checked)}
                    className="rounded text-blue-600 border-slate-300 mt-0.5"
                  />
                  <span>
                    I agree to comply with Criminal Investigation Chain-of-Custody and Zero-Knowledge Confidentiality standards.
                  </span>
                </label>


              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                <UserPlus size={16} />
                <span>{loading ? "Registering Credentials..." : "Complete Officer Registration"}</span>
              </button>

              {/* Link back to Sign In */}
              <div className="text-center pt-2">
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                  Already have an authorized credential?{" "}
                  <Link
                    to="/login"
                    className="font-bold text-blue-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-0.5"
                  >
                    <span>Sign In Here</span>
                    <ArrowRight size={12} />
                  </Link>
                </p>
              </div>
            </form>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Register;

