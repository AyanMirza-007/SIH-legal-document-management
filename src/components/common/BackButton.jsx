import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronLeft } from "lucide-react";

/**
 * Animated premium back button with ripple effect, hover glow, and smooth transitions.
 * Usage: <BackButton to="/documents" label="Back to Documents" />
 * If `to` is not provided, it navigates back using browser history.
 */
export const BackButton = ({ to, label, className = "" }) => {
  const navigate = useNavigate();
  const [ripple, setRipple] = useState(false);

  const handleClick = () => {
    setRipple(true);
    setTimeout(() => setRipple(false), 500);
    setTimeout(() => {
      if (to) navigate(to);
      else navigate(-1);
    }, 120);
  };

  return (
    <button
      onClick={handleClick}
      className={`group relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-300 overflow-hidden ${className}`}
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.09)",
        color: "rgba(148,163,184,0.85)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "rgba(59,130,246,0.1)";
        e.currentTarget.style.borderColor = "rgba(59,130,246,0.35)";
        e.currentTarget.style.color = "#93c5fd";
        e.currentTarget.style.boxShadow = "0 0 20px -6px rgba(59,130,246,0.35)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "rgba(255,255,255,0.04)";
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)";
        e.currentTarget.style.color = "rgba(148,163,184,0.85)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      {/* Ripple effect */}
      {ripple && (
        <span
          className="absolute inset-0 rounded-xl"
          style={{
            background: "radial-gradient(circle at center, rgba(59,130,246,0.25) 0%, transparent 70%)",
            animation: "ripple-fade 0.5s ease-out forwards",
          }}
        />
      )}

      {/* Animated arrow icon */}
      <span
        className="transition-transform duration-300 group-hover:-translate-x-1"
        style={{ display: "flex", alignItems: "center" }}
      >
        <ArrowLeft size={14} />
      </span>

      <span className="relative">{label || "Back"}</span>
    </button>
  );
};

export default BackButton;