import React from "react";
import { NavLink, Link } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  ShieldAlert,
  Search,
  Bell,
  Users,
  Settings,
  FolderPlus,
  Shield,
  Layers,
  KeyRound,
  History,
  Compass,
  X
} from "lucide-react";

const NAV_ITEMS = [
  { path: "/dashboard",        label: "Dashboard",            icon: LayoutDashboard },
  { path: "/cases",            label: "Cases",                icon: Briefcase },
  { path: "/documents",        label: "Documents",            icon: FileText },
  { path: "/evidence",         label: "Evidence",             icon: ShieldAlert },
  { path: "/chain-of-custody", label: "Chain of Custody",     icon: History },
  { path: "/permissions",      label: "Permissions & Share",  icon: KeyRound },
  { path: "/audit",            label: "Audit Logs",           icon: Bell, badge: "3" },
  { path: "/users",            label: "Users & Roles",        icon: Users },
  { path: "/settings",         label: "Settings",             icon: Settings },
  { path: "/steps",            label: "12 Steps Flow",        icon: Compass, highlight: true },
];

export const Sidebar = ({ isOpen, onClose }) => {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 sidebar-bg flex flex-col transition-transform duration-300 md:translate-x-0 md:static ${
          isOpen ? "translate-x-0 shadow-2xl shadow-slate-900/30 dark:shadow-black/80" : "-translate-x-full"
        }`}
      >
        {/* Logo / Brand */}
        <div className="px-5 py-5 border-b border-slate-200 dark:border-white/5 relative">
          {/* Mobile close */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 md:hidden w-7 h-7 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <X size={14} />
          </button>

          <Link to="/dashboard" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 flex items-center justify-center shadow-md shadow-blue-900/20 border border-blue-400/30 group-hover:scale-105 transition-transform">
              <Shield size={21} className="text-white" />
            </div>
            <div>
              <div className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
                Doc<span className="text-blue-600 dark:text-cyan-400">Secure</span>
              </div>
              <div className="text-xs font-mono font-semibold text-slate-500 dark:text-blue-300/70 mt-1 uppercase tracking-wider">
                SDMS Portal v2.0
              </div>
            </div>
          </Link>

          {/* Node Status */}
          <div className="mt-4 flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08]">
            <div>
              <div className="text-[10px] uppercase font-mono tracking-widest text-slate-500 dark:text-zinc-400 font-bold">Security State</div>
              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5 mt-0.5">
                <Layers size={13} className="text-blue-600 dark:text-cyan-400" />
                Federal Secure Locker
              </div>
            </div>
            <span className="flex h-2.5 w-2.5 relative shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          <div className="text-xs uppercase font-mono tracking-widest text-slate-500 dark:text-zinc-400 font-bold px-3 mb-2.5">DocSecure Workspace</div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `nav-item flex items-center justify-between text-sm font-semibold ${isActive ? "active font-bold" : ""} ${
                    item.highlight ? "text-blue-700 dark:text-cyan-300 font-bold bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/50" : ""
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-600 text-white leading-none">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Upload CTA */}
        <div className="px-4 py-4 border-t border-slate-200 dark:border-white/[0.08]">
          <NavLink
            to="/documents"
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-white transition-all shadow-md cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)",
              boxShadow: "0 4px 15px rgba(37,99,235,0.3)"
            }}
          >
            <FolderPlus size={16} />
            <span>Upload Document</span>
          </NavLink>

          <div className="mt-3 flex items-center justify-center gap-1.5 text-xs font-mono font-medium text-slate-500 dark:text-zinc-400">
            <Shield size={12} className="text-emerald-500" />
            <span>SHA-256 · AES-256 GCM</span>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;