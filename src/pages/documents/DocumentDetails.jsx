import React, { useState, useEffect, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import { 
  ArrowLeft, 
  Download, 
  ShieldCheck, 
  Sparkles,
  FileText,
  AlertTriangle,
  CheckCircle2,
  RefreshCw
} from "lucide-react";
import { documentService } from "../../services/documentService";
import { securityService } from "../../services/securityService";
import { AppContext } from "../../context/AppContext";
import { formatDate, formatFileSize } from "../../utils/formatDate";
import Loader from "../../components/common/Loader";
import AIAssistantDrawer from "../../components/common/AIAssistantDrawer";
import BackButton from "../../components/common/BackButton";

export const DocumentDetails = () => {
  const { id } = useParams();
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const { showNotification } = useContext(AppContext);

  useEffect(() => {
    const fetchDoc = async () => {
      try {
        const data = await documentService.getDocumentById(id);
        if (data) setDocument(data);
      } catch (err) {
        showNotification("Failed to load document details", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchDoc();
  }, [id]);

  const handleVerifySeal = async () => {
    setVerifying(true);
    try {
      const res = await securityService.verifyDocumentIntegrity(id);
      setVerificationResult(res);
      if (res && res.verified) {
        showNotification("Cryptographic seal verified: SHA-256 matches physical vault store.", "success");
      } else {
        showNotification("CRITICAL ALERT: File hash diverges from registered seal!", "error");
      }
    } catch (err) {
      showNotification("Integrity verification check failed: " + (err.message || "Network Error"), "error");
    } finally {
      setVerifying(false);
    }
  };

  if (loading) return <Loader fullPage message="Querying verified record..." />;

  if (!document) {
    return (
      <div className="glass rounded-2xl p-12 text-center max-w-md mx-auto">
        <h3 className="text-base font-royal font-bold text-white mb-2">Record Not Found</h3>
        <p className="text-xs text-zinc-400 mb-5">The requested legal record does not exist in the active vault.</p>
        <Link to="/documents" className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl">
          Return to Vault
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-entrance">
      <div>
        <BackButton to="/documents" label="Back to Legal Vault" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-2">{document.title}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Vault Record: <span className="font-mono text-blue-600 dark:text-cyan-400 font-bold">{document.id}</span> • Associated Docket: {document.caseTitle}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setAiDrawerOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer"
            >
              <Sparkles size={15} className="text-amber-500" />
              <span>Ask AI Assistant</span>
            </button>

            <button
              onClick={() => alert("Downloading verified legal file...")}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-600/30 cursor-pointer"
            >
              <Download size={15} />
              <span>Download Encrypted File</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 dark:border-blue-900/40 text-xs">
        {[
          { id: "overview", label: "Overview" },
          { id: "preview", label: "Document Preview" },
          { id: "ocr", label: "OCR Text" },
          { id: "ai", label: "AI Summary" },
          { id: "risk", label: "Risk Analysis" },
          { id: "activity", label: "Activity History" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-xl font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-3xl p-6 bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Document Abstract</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              {document.summary || "Comprehensive legal filing registered in sovereign zero-knowledge vault."}
            </p>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/50 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block font-bold">
                  SHA-256 VAULT FINGERPRINT SEAL
                </span>
                <button
                  onClick={handleVerifySeal}
                  disabled={verifying}
                  className="px-2.5 py-1 bg-blue-50 dark:bg-blue-900/40 hover:bg-blue-100 dark:hover:bg-blue-800/40 text-blue-700 dark:text-cyan-300 rounded-lg text-[11px] font-bold border border-blue-200 dark:border-blue-800 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw size={12} className={verifying ? "animate-spin" : ""} />
                  <span>{verifying ? "Verifying..." : "Verify Hash on Disk"}</span>
                </button>
              </div>

              <div className="font-mono text-blue-600 dark:text-cyan-400 text-xs break-all font-semibold bg-white dark:bg-slate-900/60 p-2 rounded-xl border border-slate-200 dark:border-zinc-800">
                {document.hash || "9f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069"}
              </div>

              {verificationResult ? (
                <div className={`flex items-center gap-1.5 text-[11px] font-bold pt-1 ${verificationResult.verified ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                  {verificationResult.verified ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                  <span>{verificationResult.message}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold pt-1">
                  <ShieldCheck size={14} />
                  <span>Integrity Ledger Sealed • Click above to re-verify physical storage</span>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-3xl p-6 bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 shadow-sm space-y-4 text-xs font-medium">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-blue-900/40">
              Filing Specifications
            </h3>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Status:</span>
              <span className="font-bold text-slate-900 dark:text-white">{document.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">File Type:</span>
              <span className="font-mono font-bold text-slate-700 dark:text-slate-200">{document.fileType || "PDF"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">File Size:</span>
              <span className="font-mono font-bold text-slate-700 dark:text-slate-200">{formatFileSize(document.fileSize)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Uploaded Date:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">{formatDate(document.uploadedAt)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Uploaded By:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">{document.author}</span>
            </div>
          </div>
        </div>
      )}

      {activeTab === "preview" && (
        <div className="rounded-3xl p-6 bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 shadow-sm text-center py-16">
          <FileText size={48} className="mx-auto mb-3 text-blue-600 dark:text-cyan-400" />
          <h4 className="text-base font-bold text-slate-900 dark:text-white">{document.title}</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto my-3">
            Client-side watermarked preview rendered under privileged counsel review.
          </p>
        </div>
      )}

      {activeTab === "ocr" && (
        <div className="rounded-3xl p-6 bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Extracted Optical OCR Text</h3>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-[10px] font-mono font-bold border border-emerald-200 dark:border-emerald-800">
              99.8% Confidence
            </span>
          </div>
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/40 font-mono text-sm leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-line max-h-96 overflow-y-auto">
            {document.contentPreview || "IN THE UNITED STATES DISTRICT COURT FOR THE DISTRICT OF DELAWARE\n\nCIVIL ACTION DOCKET NO. 2026-CV-001\n\nPLAINTIFF HEREBY MOVES FOR AN ORDER OF PRELIMINARY INJUNCTION:\n1. Requiring defendant to preserve all digital server backups.\n2. Enforcing trade secret non-disclosure covenants under Section 8.\n3. Directing immediate evidentiary compliance within 10 court days."}
          </div>
        </div>
      )}

      {activeTab === "ai" && (
        <div className="rounded-3xl p-6 bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles size={16} className="text-amber-500" />
              <span>AI Synthesized Brief & Key Provisions</span>
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">JurisMatrix Legal AI v4.2</span>
          </div>
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/40 space-y-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
            <p><strong>1. Summary of Obligations:</strong> The respondent must deposit all cryptographic private keys into an escrow vault managed by the Special Master.</p>
            <p><strong>2. Key Parties:</strong> TechCorp Global Solutions LLC (Plaintiff) and Apex Financial Holdings Group (Defendant).</p>
            <p><strong>3. Financial Thresholds:</strong> Capped statutory damages stipulated at $2,500,000 in liquidated escrow reserves.</p>
          </div>
        </div>
      )}

      {activeTab === "risk" && (
        <div className="rounded-3xl p-6 bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Automated Clause Risk Assessment</h3>
            <span className="px-3 py-1 rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800/80 text-xs font-bold">
              Risk Level: MEDIUM
            </span>
          </div>
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/60">
              <strong className="text-rose-700 dark:text-rose-400 text-xs block mb-1">Section 14.2 — Uncapped Indemnification</strong>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">Liability clause lacks standard limitation cap, exposing client to third-party consequential damages.</p>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60">
              <strong className="text-amber-800 dark:text-amber-400 text-xs block mb-1">Section 9.1 — Short Cure Period</strong>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">Notice to cure default is restricted to 48 hours. Standard practice requires 15 to 30 calendar days.</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === "activity" && (
        <div className="rounded-3xl p-6 bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Document Custody History</h3>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/30">
              <div>
                <strong className="text-slate-900 dark:text-white block">Uploaded & SHA-256 Sealed</strong>
                <span className="text-slate-500 dark:text-slate-400 text-[11px]">By: {document.author}</span>
              </div>
              <span className="text-slate-600 dark:text-slate-300 font-mono font-medium">{formatDate(document.uploadedAt)}</span>
            </div>
          </div>
        </div>
      )}

      <AIAssistantDrawer
        isOpen={aiDrawerOpen}
        onClose={() => setAiDrawerOpen(false)}
        activeDocument={document}
      />
    </div>
  );
};
export default DocumentDetails;