import React from "react";
import Modal from "./Modal";
import { AlertTriangle } from "lucide-react";

export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Legal Action",
  message = "Are you certain you wish to proceed? This change will be permanently logged in the audit trail.",
  confirmText = "Proceed",
  confirmVariant = "bg-rose-600 hover:bg-rose-500"
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="flex gap-4 items-start mb-6">
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl shrink-0">
          <AlertTriangle size={22} />
        </div>
        <div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
            {message}
          </p>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors border border-slate-200 dark:border-transparent"
          onClick={onClose}
        >
          Cancel
        </button>
        <button
          type="button"
          className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-all shadow-lg shadow-rose-900/20 ${confirmVariant}`}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
