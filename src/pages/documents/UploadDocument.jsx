import React, { useState, useEffect, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, AlertTriangle, CheckCircle, ShieldAlert, FileText, ChevronRight } from "lucide-react";
import BackButton from "../../components/common/BackButton";
import { caseService } from "../../services/caseService";
import { documentService } from "../../services/documentService";
import { AppContext } from "../../context/AppContext";
import { AUDIT_ACTIONS } from "../../utils/constants";
import DocumentUpload from "../../components/documents/DocumentUpload";

export const UploadDocument = () => {
  const [cases, setCases] = useState([]);
  const [ragResult, setRagResult] = useState(null);
  const navigate = useNavigate();
  const { addAuditLog, showNotification } = useContext(AppContext);

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const data = await caseService.getCases();
        setCases(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setCases([]);
      }
    };
    fetchCases();
  }, []);

  const handleUploadSuccess = async (formPayload) => {
    try {
      const created = await documentService.uploadDocument(formPayload);
      const docTitle = created?.title || formPayload.get("title");
      
      addAuditLog(
        AUDIT_ACTIONS.DOCUMENT_UPLOAD,
        docTitle,
        "Current User",
        `Uploaded ${formPayload.get("file_type") || "document"} file`
      );

      if (created.rag || created.ragError) {
        setRagResult({ ...created.rag, error: created.ragError });
      } else {
        showNotification("Document uploaded successfully!", "success");
        navigate("/documents");
      }
    } catch (err) {
      showNotification(err.message || "Failed to upload file", "error");
      throw err;
    }
  };

  const handleFinish = () => {
    navigate("/documents");
  };

  return (
    <div className="space-y-6">
      <div>
        <BackButton to="/documents" label="Back to Documents" />
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-3">
          Upload Secure Document
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Add contracts, affidavits, or court documents to your encrypted vault.
        </p>
      </div>

      {!ragResult ? (
        <DocumentUpload cases={cases} onUploadSuccess={handleUploadSuccess} />
      ) : (
        <div className="max-w-2xl mx-auto overflow-hidden shadow-xl bg-white dark:bg-[#0c1c33] rounded-3xl border border-slate-200 dark:border-blue-900/40 animate-fade-in">
          <div className="p-6 border-b border-slate-200 dark:border-blue-900/40 bg-slate-50/70 dark:bg-[#091527] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${ragResult.error || ragResult.classification === 'NO' ? 'bg-rose-100 text-rose-600 dark:bg-rose-900/50 dark:text-rose-400' : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400'}`}>
                {ragResult.error || ragResult.classification === 'NO' ? <ShieldAlert size={24} /> : <CheckCircle size={24} />}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">AI Verification Report</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">RAG Document Authenticity Analysis</p>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {ragResult.error ? (
              <div className="p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/50 rounded-xl">
                <p className="text-sm font-semibold text-rose-800 dark:text-rose-300">Verification Error</p>
                <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{ragResult.error}</p>
              </div>
            ) : (
              <>
                <div className={`p-4 border rounded-xl flex items-start gap-4 ${ragResult.classification === 'YES' ? 'bg-emerald-50/50 border-emerald-200 dark:bg-emerald-900/10 dark:border-emerald-800/30' : 'bg-amber-50/50 border-amber-200 dark:bg-amber-900/10 dark:border-amber-800/30'}`}>
                  <div className="flex-1 space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className={`text-sm font-bold ${ragResult.classification === 'YES' ? 'text-emerald-800 dark:text-emerald-400' : 'text-amber-800 dark:text-amber-400'}`}>
                        {ragResult.classification === 'YES' ? 'Authentic Government Document' : 'Flagged: Non-Government or Insufficient Evidence'}
                      </h4>
                      <span className="text-xs font-mono font-bold bg-white dark:bg-black/30 px-2 py-1 rounded shadow-sm border border-slate-200 dark:border-slate-700">
                        Confidence: {(ragResult.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {ragResult.reason}
                    </p>
                  </div>
                </div>

                {ragResult.warnings && ragResult.warnings.length > 0 && (
                  <div className="space-y-2">
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Warnings & Alerts</h5>
                    <ul className="space-y-2">
                      {ragResult.warnings.map((warning, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 p-2.5 rounded-lg border border-amber-100 dark:border-amber-900/50">
                          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                          <span>{warning}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Detected Type</p>
                    <p className="text-xs font-medium text-slate-900 dark:text-slate-200">{ragResult.document_type || "Unknown"}</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Issuing Authority</p>
                    <p className="text-xs font-medium text-slate-900 dark:text-slate-200">{ragResult.issuing_authority || "Unknown"}</p>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="p-6 border-t border-slate-200 dark:border-blue-900/40 bg-slate-50/70 dark:bg-[#091527] flex justify-end">
            <button
              onClick={handleFinish}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              Continue to Documents
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadDocument;
