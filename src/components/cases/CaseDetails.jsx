import React, { useState } from "react";
import { Link } from "react-router-dom";
import { 
  FileText, 
  FolderPlus,
  ArrowLeft,
  Calendar,
  Scale,
  UserCheck,
  UploadCloud,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Download,
  Eye,
  FileCheck,
  Trash2,
  Tag
} from "lucide-react";
import { formatDate, formatFileSize } from "../../utils/formatDate";
import BackButton from "../common/BackButton";
import { documentService } from "../../services/documentService";

export const CaseDetails = ({ caseData, documents = [], onPreviewDocument, onAddDocument }) => {
  const [activeTab, setActiveTab] = useState("documents"); // documents | evidence | timeline | notes
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [localDocs, setLocalDocs] = useState(documents);

  React.useEffect(() => {
    if (documents && documents.length > 0) {
      setLocalDocs(documents);
    }
  }, [documents]);

  const [notes, setNotes] = useState([
    { id: 1, author: "Officer A", date: "10-06-2026 10:45 AM", text: "Case dossier initialized. Physical evidence EV-001 secured in locker." },
    { id: 2, author: "Officer B", date: "11-06-2026 02:15 PM", text: "Forensic bitstream analysis completed. Fingerprint matched suspects device." },
  ]);
  const [newNote, setNewNote] = useState("");

  if (!caseData) return null;

  const handleUploadFile = async (file) => {
    if (!file) return;
    setUploadProgress(30);
    try {
      setUploadProgress(60);
      const created = await documentService.uploadDocument({
        file: file,
        title: file.name,
        category: "Evidence",
        caseId: caseData.id || caseData.caseNumber || "case-01"
      });

      setUploadProgress(100);
      setTimeout(() => {
        setUploadProgress(null);
        setLocalDocs((prev) => [created, ...prev]);
        if (onAddDocument) onAddDocument(created);
      }, 300);
    } catch (err) {
      console.error(err);
      setUploadProgress(null);
    }
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleUploadFile(e.target.files[0]);
    }
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setNotes([
      ...notes,
      {
        id: Date.now(),
        author: "Officer A",
        date: new Date().toLocaleString(),
        text: newNote.trim(),
      },
    ]);
    setNewNote("");
  };

  return (
    <div className="space-y-6">
      {/* ── Case Header (Step 5: Case: CASE-2026-001 [Active]) ── */}
      <div className="rounded-3xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 p-6 shadow-sm transition-colors duration-300">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-blue-900/40">
          <div className="flex items-center gap-3">
            <BackButton to="/cases" label="Back to Cases" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm sm:text-base font-bold text-blue-600 dark:text-cyan-400">
                  Case: {caseData.caseNumber || "CASE-2026-001"}
                </span>
                <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 uppercase">
                  {caseData.status || "Active"}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1.5">
                {caseData.title || "Financial Fraud Investigation"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/documents/preview"
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 dark:bg-[#071325] border border-slate-300 dark:border-blue-800/50 text-slate-800 dark:text-cyan-300 hover:bg-slate-200 flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <Eye size={16} />
              <span>Preview Forensic Report (Step 8)</span>
            </Link>
          </div>
        </div>

        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 mt-4 leading-relaxed max-w-3xl font-medium">
          {caseData.description || "Investigation related to financial fraud in a private company."}
        </p>

        {/* Metadata grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mt-5 p-4 rounded-2xl bg-slate-50 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/40 text-xs">
          <div>
            <span className="text-xs uppercase font-bold text-slate-500 dark:text-slate-400 block mb-1">Assigned Officer</span>
            <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">{caseData.assignedTo || caseData.leadAttorney || "Officer A"}</div>
          </div>
          <div>
            <span className="text-xs uppercase font-bold text-slate-500 dark:text-slate-400 block mb-1">Case Date</span>
            <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">{caseData.filingDate || "10-06-2026"}</div>
          </div>
          <div>
            <span className="text-xs uppercase font-bold text-slate-500 dark:text-slate-400 block mb-1">Evidence Locker</span>
            <div className="text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400">EV-001 (Secured)</div>
          </div>
          <div>
            <span className="text-xs uppercase font-bold text-slate-500 dark:text-slate-400 block mb-1">Integrity Status</span>
            <div className="text-sm sm:text-base font-bold text-blue-600 dark:text-cyan-400">SHA-256 Valid</div>
          </div>
        </div>

        {/* ── STEP 5 TABS: Documents, Evidence, Timeline, Notes ── */}
        <div className="flex border-b border-slate-200 dark:border-blue-900/40 mt-6 text-sm font-bold gap-6 sm:gap-8">
          {[
            { id: "documents", label: "Documents", count: localDocs.length },
            { id: "evidence", label: "Evidence", count: "EV-001" },
            { id: "timeline", label: "Timeline", count: "3 Events" },
            { id: "notes", label: "Notes", count: notes.length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 flex items-center gap-2 transition-all border-b-2 cursor-pointer ${
                activeTab === tab.id
                  ? "border-blue-600 dark:border-cyan-400 text-blue-600 dark:text-cyan-400 font-extrabold"
                  : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <span>{tab.label}</span>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-blue-950 text-slate-700 dark:text-cyan-300">
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ── TAB CONTENT: DOCUMENTS (Step 5 Drag & Drop) ── */}
      {activeTab === "documents" && (
        <div className="space-y-6">
          {/* Drag & Drop Upload Zone (Step 5) */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleFileDrop}
            className={`rounded-3xl p-8 border-2 border-dashed transition-all text-center flex flex-col items-center justify-center ${
              isDragging
                ? "border-blue-600 bg-blue-50 dark:bg-blue-950/40 scale-[1.01]"
                : "border-slate-300 dark:border-blue-800/60 bg-white dark:bg-[#0c1c33]"
            }`}
          >
            <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-cyan-400 flex items-center justify-center mb-3 shadow-sm">
              <UploadCloud size={28} />
            </div>

            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Drag & drop files here
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">or click below to browse legal documents</p>

            <label className="mt-3.5 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/30 transition-all cursor-pointer">
              <FolderPlus size={15} />
              <span>Browse Files</span>
              <input type="file" onChange={handleFileInput} className="hidden" />
            </label>

            <p className="text-[11px] font-mono text-slate-400 dark:text-slate-500 mt-3">
              Supported formats: PDF, DOC, DOCX, JPG, PNG (Max 50MB)
            </p>

            {/* Simulated Upload Progress Bar */}
            {uploadProgress !== null && (
              <div className="w-full max-w-xs mt-4">
                <div className="flex justify-between text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  <span>Uploading & computing SHA-256...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-200 rounded-full"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Associated Documents Table */}
          <div className="rounded-3xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-blue-900/40 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Case Documents ({localDocs.length})</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Indexed digital artifacts under this case</p>
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-blue-900/30">
              {localDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 hover:bg-slate-50 dark:hover:bg-blue-950/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                      <FileText size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">{doc.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {doc.category} • {formatFileSize(doc.fileSize)} • {formatDate(doc.uploadedAt)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                      Verified
                    </span>
                    <Link
                      to="/documents/preview"
                      className="p-2 rounded-lg bg-slate-100 dark:bg-[#071325] text-slate-700 dark:text-cyan-300 hover:bg-slate-200 transition-colors"
                      title="Preview Document (Step 8)"
                    >
                      <Eye size={15} />
                    </Link>
                    <button
                      onClick={() => alert(`Downloading ${doc.title}`)}
                      className="p-2 rounded-lg bg-slate-100 dark:bg-[#071325] text-slate-700 dark:text-cyan-300 hover:bg-slate-200 transition-colors"
                      title="Download"
                    >
                      <Download size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── TAB CONTENT: EVIDENCE (Step 10 Preview) ── */}
      {activeTab === "evidence" && (
        <div className="rounded-3xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Physical & Digital Evidence</h3>
            <Link to="/chain-of-custody" className="text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline">
              Open Step 10 Chain of Custody →
            </Link>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center font-mono font-bold text-sm">
                EV-001
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Digital Device (Mobile Phone)</h4>
                <p className="text-xs text-slate-500">Collected Date: 10-06-2026 • Officer A</p>
                <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                  Current Location: Evidence Locker
                </div>
              </div>
            </div>

            <Link
              to="/chain-of-custody"
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold shadow-md cursor-pointer"
            >
              Verify Custody Chain
            </Link>
          </div>
        </div>
      )}

      {/* ── TAB CONTENT: TIMELINE ── */}
      {activeTab === "timeline" && (
        <div className="rounded-3xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Case Procedural Timeline</h3>
          <div className="space-y-3 pl-4 border-l-2 border-blue-500 text-xs">
            <div>
              <span className="font-mono font-bold text-slate-500">10-06-2026 09:00 AM</span>
              <div className="font-bold text-slate-800 dark:text-white">Case Registered (Step 4)</div>
              <div className="text-slate-500">Officer A initialized Financial Fraud Investigation matter.</div>
            </div>
            <div>
              <span className="font-mono font-bold text-slate-500">10-06-2026 10:32 AM</span>
              <div className="font-bold text-slate-800 dark:text-white">Documents Uploaded (Step 5)</div>
              <div className="text-slate-500">Evidence_Report.pdf and Bank_Statement.pdf uploaded and hashed.</div>
            </div>
            <div>
              <span className="font-mono font-bold text-slate-500">11-06-2026 02:00 PM</span>
              <div className="font-bold text-slate-800 dark:text-white">Forensic Lab Analysis Completed (Step 8)</div>
              <div className="text-slate-500">Sample ID EV-001 analysis returned positive match.</div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB CONTENT: NOTES ── */}
      {activeTab === "notes" && (
        <div className="rounded-3xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Investigation Notes</h3>
          
          <form onSubmit={handleAddNote} className="flex gap-2">
            <input
              type="text"
              placeholder="Add an officer briefing note..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/50 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md cursor-pointer"
            >
              Add Note
            </button>
          </form>

          <div className="space-y-2.5">
            {notes.map((n) => (
              <div key={n.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-[#081528] border border-slate-200 dark:border-blue-900/30 text-xs">
                <div className="flex justify-between font-semibold text-slate-500 mb-1">
                  <span className="text-blue-600 dark:text-cyan-400 font-bold">{n.author}</span>
                  <span className="text-[10px] font-mono">{n.date}</span>
                </div>
                <p className="text-slate-800 dark:text-slate-200">{n.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CaseDetails;
