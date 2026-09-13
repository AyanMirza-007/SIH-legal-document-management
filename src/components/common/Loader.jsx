import React from "react";
import { Loader2 } from "lucide-react";

export const Loader = ({ message = "Loading legal vault records...", fullPage = false }) => {
  if (fullPage) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-400">
        <Loader2 size={36} className="animate-spin text-blue-500" />
        <p className="text-sm font-medium tracking-wide text-slate-300">{message}</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-12 gap-3 text-slate-400">
      <Loader2 size={22} className="animate-spin text-blue-500" />
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
};

export default Loader;
