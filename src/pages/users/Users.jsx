import React, { useState, useEffect, useContext } from "react";
import { UserPlus, Search, RotateCcw } from "lucide-react";
import { userService } from "../../services/userService";
import { AppContext } from "../../context/AppContext";
import { USER_ROLES, AUDIT_ACTIONS } from "../../utils/constants";
import UserTable from "../../components/users/UserTable";
import UserForm from "../../components/users/UserForm";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Loader from "../../components/common/Loader";

export const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { addAuditLog, showNotification } = useContext(AppContext);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await userService.getUsers({ search, role: roleFilter });
      setUsers(data);
    } catch (err) {
      showNotification("Failed to load team members", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, roleFilter]);

  const handleCreateOrUpdate = async (formData) => {
    try {
      if (editingUser) {
        const updated = await userService.updateUser(editingUser.id, formData);
        setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
        addAuditLog(
          "Team Member Updated",
          updated.name,
          "Current User",
          `Updated details for ${updated.name}`
        );
        showNotification(`Team member ${updated.name} updated!`, "success");
      } else {
        const created = await userService.createUser(formData);
        setUsers((prev) => [created, ...prev]);
        addAuditLog(
          AUDIT_ACTIONS.USER_INVITE,
          created.name,
          "Current User",
          `Added ${created.name} (${created.role}) to the team`
        );
        showNotification(`Added ${created.name} to the team!`, "success");
      }
      setModalOpen(false);
      setEditingUser(null);
    } catch (err) {
      showNotification(err.message || "Failed to save team member", "error");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await userService.deleteUser(deleteTarget.id);
      addAuditLog("Team Member Removed", deleteTarget.name, "Current User", `Removed ${deleteTarget.name} from team`);
      showNotification(`Removed ${deleteTarget.name}`, "success");
      setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
    } catch (err) {
      showNotification("Failed to remove user", "error");
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-royal font-bold tracking-tight text-slate-900 dark:text-white">
            Team & Lawyers
          </h1>
          <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 font-medium">
            Manage law firm staff, attorneys, paralegals, and user permissions.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingUser(null);
            setModalOpen(true);
          }}
          className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-blue-950"
        >
          <UserPlus size={15} />
          <span>Add Team Member</span>
        </button>
      </div>

      {/* Filter bar */}
      <div className="glass">
        <div className="relative flex-1 min-w-[240px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
          <input
            type="text"
            className="w-full bg-slate-50 dark:bg-zinc-950/80 border border-slate-300 dark:border-zinc-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500"
            placeholder="Search team by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="w-full sm:w-56">
          <select
            className="w-full bg-slate-50 dark:bg-zinc-950/80 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="All">All Roles</option>
            {Object.entries(USER_ROLES).map(([k, v]) => (
              <option key={k} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setSearch("");
            setRoleFilter("All");
          }}
          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:text-zinc-300 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5 border border-slate-200 dark:border-transparent"
        >
          <RotateCcw size={14} />
          <span>Reset</span>
        </button>
      </div>

      {/* Users table */}
      {loading ? (
        <Loader message="Loading team..." />
      ) : (
        <UserTable
          users={users}
          onEdit={(u) => {
            setEditingUser(u);
            setModalOpen(true);
          }}
          onDelete={(u) => setDeleteTarget(u)}
        />
      )}

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingUser(null);
        }}
        title={editingUser ? `Edit Profile: ${editingUser.name}` : "Add New Team Member"}
        maxWidth="max-w-lg"
      >
        <UserForm
          initialData={editingUser}
          onSubmit={handleCreateOrUpdate}
          onCancel={() => {
            setModalOpen(false);
            setEditingUser(null);
          }}
        />
      </Modal>

      {/* Confirm Remove */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Remove Team Member"
        message={`Are you sure you want to remove ${deleteTarget?.name} from the team?`}
        confirmText="Remove"
      />
    </div>
  );
};

export default Users;
