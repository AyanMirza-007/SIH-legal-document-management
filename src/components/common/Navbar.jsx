import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { Scale, Bell, Search, LogOut, Menu, ShieldCheck, Sparkles, Compass, Shield } from "lucide-react";
import GlobalSearchModal from "./GlobalSearchModal";
import ThemeToggle from "./ThemeToggle";

export const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <header
        className={`h-[64px] sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between transition-all duration-300 navbar-bg ${
          scrolled ? "shadow-md shadow-slate-900/10 dark:shadow-black/50" : ""
        }`}
      >
        {/* Left: hamburger + brand */}
        <div className="flex items-center gap-3">
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="md:hidden p-2 rounded-xl text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
              aria-label="Toggle Navigation"
            >
              <Menu size={18} />
            </button>
          )}

          <Link to="/dashboard" className="flex items-center gap-2.5 group">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shadow-md border border-blue-400/30 transition-transform group-hover:scale-105"
              style={{ background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)" }}
            >
              <Shield size={18} className="text-white" />
            </div>
            <div>
              <span className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-1 leading-tight">
                Doc<span className="text-blue-600 dark:text-cyan-400">Secure</span>
              </span>
              <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-blue-300/80 block uppercase tracking-wider">
                SDMS Legal Vault
              </span>
            </div>
          </Link>

          {/* Divider */}
          <div className="hidden lg:block h-5 w-px bg-slate-200 dark:bg-white/[0.08] mx-1" />

          {/* 12 Steps Guide Link */}
          <Link
            to="/steps"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 text-blue-700 dark:text-cyan-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-all cursor-pointer shadow-sm"
            title="View the 12 Simple Steps Visual Workflow"
          >
            <Compass size={15} className="text-blue-600 dark:text-cyan-400 animate-spin-slow" />
            <span>12 Steps Flow</span>
          </Link>
        </div>

        {/* Center: Search */}
        <button
          onClick={() => setSearchOpen(true)}
          className="hidden md:flex items-center justify-between gap-3 px-4 py-2 rounded-xl transition-all text-xs sm:text-sm font-medium bg-slate-100 dark:bg-white/[0.04] border border-slate-300 dark:border-white/[0.12] text-slate-600 dark:text-slate-300 hover:border-blue-500 cursor-pointer w-72 shadow-inner"
        >
          <div className="flex items-center gap-2">
            <Search size={15} className="text-slate-500 dark:text-slate-400" />
            <span>Search documents or cases...</span>
          </div>
          <kbd className="px-1.5 py-0.5 rounded text-[11px] font-mono font-bold bg-white dark:bg-white/[0.08] border border-slate-300 dark:border-white/[0.15] text-slate-600 dark:text-slate-300 shadow-xs">
            Ctrl K
          </kbd>
        </button>

        {/* Right: Actions */}
        <div className="flex items-center gap-2.5">
          {/* Vault Status */}
          <Link
            to="/security"
            className="hidden xl:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700/50 text-emerald-700 dark:text-emerald-300 transition-colors shadow-xs"
          >
            <ShieldCheck size={14} className="text-emerald-600 dark:text-emerald-400" />
            <span>SDMS Verified</span>
          </Link>

          {/* Notifications */}
          <button
            onClick={() => alert("DocSecure Notification: System verified under SHA-256. 3 active cases require review.")}
            className="relative p-2 rounded-xl text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
            title="Notifications (3 unread)"
          >
            <Bell size={18} />
            <span
              className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-blue-600 dark:bg-cyan-400 animate-pulse"
              style={{ boxShadow: "0 0 6px rgba(37,99,235,0.6)" }}
            />
          </button>

          {/* White <-> Blue Theme Toggle */}
          <ThemeToggle />

          {/* Divider */}
          <div className="h-6 w-px bg-slate-300 dark:bg-white/[0.12] mx-0.5" />

          {/* User Profile */}
          {user ? (
            <div className="flex items-center gap-2.5">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">{user.name}</span>
                <span className="text-[11px] font-mono font-semibold text-blue-600 dark:text-cyan-400">{user.role}</span>
              </div>
              <div className="relative group">
                <img
                  src={user.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80"}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover border border-slate-300 dark:border-white/15 shadow-sm"
                />
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-xl text-slate-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                title="Sign Out"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="btn-primary text-xs"
            >
              Sign In
            </Link>
          )}
        </div>
      </header>

      <GlobalSearchModal isOpen={searchOpen} onClose={setSearchOpen} />
    </>
  );
};

export default Navbar;