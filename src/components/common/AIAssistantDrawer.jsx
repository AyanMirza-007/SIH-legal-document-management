import React, { useState, useRef, useEffect } from "react";
import { X, Sparkles, Send, Loader2, FileText, Users, AlertTriangle, Scale } from "lucide-react";

import { api } from "../../services/api";

const QUICK_PROMPTS = [
  { icon: FileText, label: "Summarize Document", prompt: "Summarize this legal document for me." },
  { icon: AlertTriangle, label: "Identify Risk Clauses", prompt: "Identify risk clauses and red flags in this document." },
  { icon: Scale, label: "Extract Key Dates", prompt: "Extract all key legal dates and deadlines from this document." },
  { icon: Users, label: "List Parties", prompt: "Who are the key parties in this legal matter?" },
];

export const AIAssistantDrawer = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState([
    { id: 1, role: "assistant", text: "Welcome to JurisMatrix AI Legal Assistant. I can help you analyze documents, identify risk clauses, extract key dates, and summarize complex legal matters. How can I assist you today?" },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const sendMessage = async (text) => {
    if (!text.trim() || isLoading) return;
    setMessages((prev) => [...prev, { id: Date.now(), role: "user", text }]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await api.post("/ai/assistant", { prompt: text });
      const reply = res.reply || res.data?.reply || "Legal intelligence analysis completed.";
      setMessages((prev) => [...prev, { id: Date.now() + 1, role: "assistant", text: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: "assistant", text: "Unable to query legal intelligence engine: " + err.message }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md h-full bg-white dark:bg-[#0c1c33] border-l border-slate-200 dark:border-zinc-800 flex flex-col animate-entrance shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-zinc-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-950">
              <Sparkles size={16} className="text-white" />
            </div>
            <div>
              <div className="text-sm font-royal font-bold text-slate-900 dark:text-white">JurisMatrix AI</div>
              <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono flex items-center gap-1 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
                Legal Intelligence Online
              </div>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-400 dark:hover:text-white flex items-center justify-center transition-all">
            <X size={16} />
          </button>
        </div>

        <div className="px-4 pt-4 pb-2 shrink-0 grid grid-cols-2 gap-2">
          {QUICK_PROMPTS.map((qp) => (
            <button key={qp.label} onClick={() => sendMessage(qp.prompt)} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-800 hover:border-blue-500/40 text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white text-[11px] font-semibold transition-all text-left">
              <qp.icon size={13} className="text-blue-600 dark:text-blue-400 shrink-0" />
              <span>{qp.label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role === "assistant" && (
                <div className="w-6 h-6 rounded-lg bg-blue-100 dark:bg-blue-600/20 border border-blue-200 dark:border-blue-500/30 flex items-center justify-center mr-2 mt-1 shrink-0">
                  <Sparkles size={11} className="text-blue-600 dark:text-blue-400" />
                </div>
              )}
              <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line font-medium ${msg.role === "user" ? "bg-blue-600 text-white rounded-br-sm shadow-md" : "bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-800 dark:text-zinc-200 rounded-bl-sm"}`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="w-6 h-6 rounded-lg bg-blue-100 dark:bg-blue-600/20 border border-blue-200 dark:border-blue-500/30 flex items-center justify-center mr-2 mt-1 shrink-0">
                <Sparkles size={11} className="text-blue-600 dark:text-blue-400" />
              </div>
              <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 flex items-center gap-2">
                <Loader2 size={14} className="text-blue-600 dark:text-blue-400 animate-spin" />
                <span className="text-xs text-slate-600 dark:text-zinc-400 font-mono font-semibold">Analyzing legal corpus...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSubmit} className="px-4 py-4 border-t border-slate-200 dark:border-zinc-800 shrink-0 flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about this document or case..."
            className="flex-1 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-zinc-200 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 transition-colors font-medium"
            disabled={isLoading}
          />
          <button type="submit" disabled={!input.trim() || isLoading} className="w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center transition-all shadow-md shadow-blue-950">
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AIAssistantDrawer;