import React from "react";
import { Users, Edit2, Trash2 } from "lucide-react";
import { formatDate } from "../../utils/formatDate";

export const UserTable = ({ users, onEdit, onDelete }) => {
  const getRoleBadge = (role) => {
    switch (role) {
      case "admin":
        return "bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-400";
      case "senior_attorney":
        return "bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-400";
      case "investigator":
        return "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-400";
      default:
        return "bg-slate-100 dark:bg-zinc-800/60 border-slate-200 dark:border-zinc-700/60 text-slate-700 dark:text-zinc-400";
    }
  };

  if (!users || users.length === 0) {
    return (
      <div className="glass text-center py-12">
        <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-4">
          <Users size={28} />
        </div>
        <h4 className="text-base font-semibold text-slate-900 dark:text-zinc-200 mb-1">
          No Legal Staff Registered
        </h4>
        <p className="text-xs text-slate-600 dark:text-zinc-400 max-w-sm mx-auto mb-4 font-medium">
          Add attorneys, paralegals, or forensic examiners to delegate access to vault records.
        </p>
      </div>
    );
  }

  return (
    <div className="glass">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-100 dark:bg-zinc-950/80 text-slate-700 dark:text-zinc-400 border-b border-slate-200 dark:border-zinc-800 font-bold uppercase tracking-wider">
              <th className="py-3.5 px-5">Legal Professional</th>
              <th className="py-3.5 px-5">Role & Access</th>
              <th className="py-3.5 px-5">Practice Department</th>
              <th className="py-3.5 px-5">Bar ID / Credentials</th>
              <th className="py-3.5 px-5">Direct Contact</th>
              <th className="py-3.5 px-5">Joined</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
            {users.map((u) => (
              <tr
                key={u.id}
                className="hover:bg-slate-50 dark:hover:bg-zinc-950/80 transition-colors"
              >
                <td className="py-3.5 px-5">
                  <div className="flex items-center gap-3">
                    <img
                      src={u.avatar}
                      alt={u.name}
                      className="w-8 h-8 rounded-full object-cover border border-slate-300 dark:border-zinc-700 shrink-0"
                    />
                    <div>
                      <strong className="text-slate-900 dark:text-zinc-200 text-xs block font-bold">{u.name}</strong>
                      <span className="text-[10px] text-slate-500 dark:text-zinc-500 font-medium">{u.email}</span>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-5">
                  <span className={`inline-block px-2 py-0.5 rounded-md border text-[10px] font-semibold uppercase tracking-wider ${getRoleBadge(u.role)}`}>
                    {u.role.replace("_", " ")}
                  </span>
                </td>
                <td className="py-3.5 px-5 text-slate-700 dark:text-zinc-300 font-medium">
                  {u.department}
                </td>
                <td className="py-3.5 px-5 font-mono text-[11px] text-slate-600 dark:text-zinc-400 font-semibold">
                  {u.barNumber}
                </td>
                <td className="py-3.5 px-5 text-slate-600 dark:text-zinc-400">
                  {u.phone}
                </td>
                <td className="py-3.5 px-5 text-slate-600 dark:text-zinc-400">
                  {formatDate(u.joinedDate)}
                </td>
                <td className="py-3.5 px-5 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      onClick={() => onEdit(u)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                      title="Edit Profile"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => onDelete(u)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:text-zinc-400 dark:hover:text-rose-400 dark:hover:bg-rose-500/10 transition-colors"
                      title="Revoke Access"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserTable;
