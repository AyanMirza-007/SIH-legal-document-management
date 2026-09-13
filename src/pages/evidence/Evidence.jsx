import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { 
  ShieldAlert, 
  Plus, 
  Search, 
  ShieldCheck, 
  AlertTriangle, 
  Eye, 
  ArrowRight, 
  CheckCircle2, 
  RotateCcw,
  HardDrive,
  UploadCloud,
  Download
} from "lucide-react";
import { evidenceService } from "../../services/evidenceService";
import { documentService } from "../../services/documentService";
import { caseService } from "../../services/caseService";
import { AppContext } from "../../context/AppContext";
import Modal from "../../components/common/Modal";

export const Evidence = () => {
  const [evidenceList, setEvidenceList] = useState([]);
  const [uploadedEvidenceFiles, setUploadedEvidenceFiles] = useState([]);
  const [cases, setCases] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [newEvidence, setNewEvidence] = useState({
    name: "",
    caseId: "",
    caseNumber: "2026-CV-001",
    type: "Digital File",
    collectedBy: "Lead Forensics Analyst",
    notes: "",
    file: null
  });

  const { showNotification, addAuditLog } = useContext(AppContext);

  const loadData = async () => {
    try {
      const list = await evidenceService.getEvidenceList();
      setEvidenceList(list || []);
      setUploadedEvidenceFiles(list || []);
    } catch (e) {
      console.error(e);
    }
  };

  const loadEvidenceFiles = async () => {
    try {
      const allDocs = await documentService.getDocuments();
      setUploadedEvidenceFiles((allDocs || []).filter((d) => d.category && /document|evidence|file|pdf|image|audio|video/i.test(d.category)));
    } catch (e) {
      console.error(e);
    }
  };

  const loadCases = async () => {
    try {
      const list = await caseService.getCases();
      setCases(list || []);
      if (!newEvidence.caseId && list.length > 0) {
        const first = list[0];
        setNewEvidence((prev) => ({
          ...prev,
          caseId: first.id,
          caseNumber: first.caseNumber || first.case_number || "2026-CV-001"
        }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
    loadEvidenceFiles();
    loadCases();
  }, []);

  const handleSimulateTamper = async (id) => {
    const item = evidenceList.find((e) => e.id === id);
    try {
      const updated = await evidenceService.verifyEvidenceIntegrity(id);
      await loadData();
      if (updated?.tampered || updated?.status === 'Compromised') {
        showNotification("CRITICAL SECURITY ALERT: Hash Mismatch on " + (item?.name || id), "error");
        addAuditLog("SECURITY_ALERT_HASH_MISMATCH", item?.name || id, "Forensics Node", "SHA-256 integrity checksum mismatch detected!");
      } else {
        showNotification("Evidence integrity restored & verified.", "success");
      }
    } catch (err) {
      showNotification(err.message || "Unable to verify evidence integrity.", "error");
    }
  };

  const handleAddEvidence = async (e) => {
    e.preventDefault();
    if (!newEvidence.name) return;

    setUploading(true);
    try {
      if (newEvidence.file) {
        const selectedCase = cases.find((item) => item.id === newEvidence.caseId) || cases[0] || {};
        const fileForm = new FormData();
        fileForm.append("file", newEvidence.file);
        fileForm.append("title", newEvidence.name);
        fileForm.append("case_id", selectedCase.id || newEvidence.caseId || selectedCase.caseId || "case-01");
        fileForm.append("caseId", selectedCase.id || newEvidence.caseId || selectedCase.caseId || "case-01");
        fileForm.append("category", newEvidence.type);
        fileForm.append("summary", newEvidence.notes || `Evidence file uploaded for ${newEvidence.name}`);
        fileForm.append("contentPreview", `Evidence uploaded from ${newEvidence.type}.`);

        const uploadedDoc = await documentService.uploadDocument(fileForm);

        await evidenceService.addEvidence({
          name: newEvidence.name,
          case_id: selectedCase.id || newEvidence.caseId || selectedCase.caseId || "case-01",
          caseId: selectedCase.id || newEvidence.caseId || selectedCase.caseId || "case-01",
          caseNumber: selectedCase.caseNumber || selectedCase.case_number || newEvidence.caseNumber,
          type: newEvidence.type,
          collectedBy: newEvidence.collectedBy,
          collected_by: newEvidence.collectedBy,
          notes: newEvidence.notes,
          fileSize: `${Math.max(1, Math.round(newEvidence.file.size / 1024))} KB`,
          status: "Verified",
          document_id: uploadedDoc?.id || uploadedDoc?.documentId || null,
          documentId: uploadedDoc?.id || uploadedDoc?.documentId || null,
          file_path: uploadedDoc?.filePath || uploadedDoc?.encryptedPath || null,
          file_type: uploadedDoc?.fileType || uploadedDoc?.file_type || newEvidence.file.name.split('.').pop(),
          mime_type: newEvidence.file.type || "application/octet-stream"
        });

        showNotification("Evidence file uploaded and evidence record registered.", "success");
      } else {
        await evidenceService.addEvidence({
          name: newEvidence.name,
          case_id: newEvidence.caseId,
          caseId: newEvidence.caseId,
          caseNumber: newEvidence.caseNumber,
          type: newEvidence.type,
          collectedBy: newEvidence.collectedBy,
          collected_by: newEvidence.collectedBy,
          notes: newEvidence.notes,
          fileSize: "0 KB",
          status: "Verified"
        });

        showNotification("New evidence registered in digital vault.", "success");
      }

      setModalOpen(false);
      setNewEvidence({
        name: "",
        caseId: cases[0]?.id || "",
        caseNumber: cases[0]?.caseNumber || cases[0]?.case_number || "2026-CV-001",
        type: "Digital File",
        collectedBy: "Lead Forensics Analyst",
        notes: "",
        file: null
      });
      await loadData();
      await loadEvidenceFiles();
    } catch (err) {
      showNotification(err.message || "Unable to upload evidence file.", "error");
    } finally {
      setUploading(false);
    }
  };

  const previewEvidenceFile = async (docId, name = "evidence") => {
    try {
      if (docId) {
        await evidenceService.previewEvidenceFile(docId, name);
        return;
      }

      const blob = await documentService.previewDocument(docId);
      const objectUrl = URL.createObjectURL(blob);
      window.open(objectUrl, "_blank", "noopener,noreferrer");
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1200);
    } catch (err) {
      showNotification(err.message || `Unable to preview ${name}.`, "error");
    }
  };

  const downloadEvidenceFile = async (docId, name = "evidence") => {
    try {
      if (docId) {
        await evidenceService.downloadEvidenceFile(docId, name);
        return;
      }

      await documentService.downloadDocument(docId, name);
    } catch (err) {
      showNotification(err.message || `Unable to download ${name}.`, "error");
    }
  };

  const filtered = evidenceList.filter((e) => {
    const matchesFilter = filter === "All" || e.status === filter;
    const matchesSearch = e.name.toLowerCase().includes(search.toLowerCase()) || e.id.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-entrance">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 text-blue-700 dark:text-cyan-300 text-xs font-bold mb-1">
            <ShieldCheck size={13} />
            <span>Digital Chain of Custody Protocol</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Digital Evidence Room
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage forensic disk images, wire transcripts, surveillance extractions, and cryptographic custody verification.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/chain-of-custody"
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition-all hover:bg-slate-200 dark:hover:bg-slate-750 cursor-pointer"
          >
            View Chain Timeline
          </Link>
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-600/30 cursor-pointer"
          >
            <Plus size={15} />
            <span>Add Evidence</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-2xl p-4 bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search evidence by ID, name, or case docket..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-semibold">Status Filter:</span>
          {["All", "Verified", "Under Review", "Hash Mismatch"].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-xl transition-all font-bold cursor-pointer ${
                filter === st
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Evidence Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-2xl glass-card-interactive border transition-all border-slate-200 dark:border-blue-900/40 shadow-md"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <span className="font-mono text-xs text-blue-600 dark:text-cyan-400 font-bold block">
                  {item.id}
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                  {item.name}
                </h4>
              </div>

              <span
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 border ${
                  item.tampered
                    ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:border-rose-800/60 dark:text-rose-400"
                    : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:border-emerald-800/60 dark:text-emerald-400"
                }`}
              >
                {item.tampered ? <AlertTriangle size={11} /> : <CheckCircle2 size={11} />}
                <span>{item.status}</span>
              </span>
            </div>

            {/* Matter & Filer Details */}
            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 mb-4 font-medium">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Case Docket:</span>
                <span className="text-slate-800 dark:text-white font-semibold">{item.caseNumber} - {item.caseTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Evidence Type:</span>
                <span className="text-slate-800 dark:text-slate-200">{item.type} ({item.fileSize})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Collected By:</span>
                <span className="text-slate-800 dark:text-slate-200">{item.collectedBy}</span>
              </div>
            </div>

            {/* SHA-256 Hash Display */}
            <div className="p-3 rounded-xl border text-[11px] font-mono break-all mb-4 bg-slate-50 dark:bg-[#071120] border-slate-200 dark:border-blue-900/50 text-slate-700 dark:text-slate-300">
              <div className="text-[9px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-0.5">
                {item.tampered ? "CORRUPTED CHECKSUM (MISMATCH)" : "SHA-256 VERIFIED CHECKSUM"}
              </div>
              <span className={item.tampered ? "text-rose-600 dark:text-rose-400 font-bold" : "text-emerald-700 dark:text-emerald-400 font-semibold"}>
                {item.tampered ? item.currentHash : item.hash}
              </span>
            </div>

            {/* Action Bar */}
            <div className="pt-3 border-t border-slate-200 dark:border-blue-900/40 flex items-center justify-between">
              <Link
                to={`/chain-of-custody/${item.id}`}
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline transition-colors"
              >
                <span>Chain of Custody</span>
                <ArrowRight size={13} />
              </Link>

              {/* Hackathon Demo Tamper Trigger Button */}
              <button
                onClick={() => handleSimulateTamper(item.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  item.tampered
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800"
                    : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-800"
                }`}
                title="Hackathon Demo: Simulate Hash Mismatch Tampering"
              >
                {item.tampered ? "Restore Original Hash" : "Simulate Tampering"}
              </button>
              <div className="flex items-center gap-2">
                {item.documentId && (
                  <>
                    <button
                      type="button"
                      onClick={() => previewEvidenceFile(item.id, item.name)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-900/50 cursor-pointer"
                      title="Preview uploaded file"
                    >
                      <Eye size={11} /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadEvidenceFile(item.id, item.name)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-900/40 cursor-pointer"
                      title="Download uploaded file"
                    >
                      <Download size={11} /> Download
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {uploadedEvidenceFiles.length > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-blue-900/40 bg-white dark:bg-[#0c1c33] p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-[10px] uppercase font-black tracking-wide text-slate-500 dark:text-slate-400">Uploaded Evidence Files</span>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Evidence Artifact Locker</h3>
            </div>
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">{uploadedEvidenceFiles.length} file(s)</span>
          </div>
          <div className="space-y-2">
            {uploadedEvidenceFiles.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between border border-slate-100 dark:border-slate-800 rounded-xl px-3 py-2">
                <div className="min-w-0">
                  <div className="text-xs font-black text-slate-800 dark:text-slate-200 truncate">{doc.title || doc.name || doc.id}</div>
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">{doc.category || doc.type || "Evidence File"} • {doc.fileType || doc.file_type || "file"}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => previewEvidenceFile(doc.id, doc.title || doc.name || doc.id)} className="text-[10px] font-bold text-blue-600 dark:text-cyan-300 hover:underline">Preview</button>
                  <button type="button" onClick={() => downloadEvidenceFile(doc.id, doc.title || doc.name || doc.id)} className="text-[10px] font-bold text-emerald-600 dark:text-emerald-300 hover:underline">Download</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modal to Register Evidence */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Register Forensic Evidence">
        <form onSubmit={handleAddEvidence} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Evidence Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Defendant Hard Drive Bit-Image #01"
              value={newEvidence.name}
              onChange={(e) => setNewEvidence({ ...newEvidence, name: e.target.value })}
              className="w-full bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Evidence Type</label>
              <select
                value={newEvidence.type}
                onChange={(e) => setNewEvidence({ ...newEvidence, type: e.target.value })}
                className="w-full bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Digital File">Digital File / PDF / Document</option>
                <option value="Hard Drive Image">Hard Drive Image</option>
                <option value="Audio / Wiretap">Audio / Wiretap</option>
                <option value="Video Surveillance">Video Surveillance</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Associated Case</label>
              <select
                value={newEvidence.caseId}
                onChange={(e) => {
                  const selected = cases.find((c) => c.id === e.target.value) || cases[0] || {};
                  setNewEvidence({
                    ...newEvidence,
                    caseId: selected.id || e.target.value,
                    caseNumber: selected.caseNumber || selected.case_number || "2026-CV-001"
                  });
                }}
                className="w-full bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              >
                {cases.map((caseItem) => (
                  <option key={caseItem.id} value={caseItem.id}>{caseItem.caseNumber || caseItem.case_number || caseItem.id}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Upload Evidence File</label>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.tiff,.wav,.mp3,.mp4,.webm,.mov,.avi,.bin,.img,.dd"
                  onChange={(e) => setNewEvidence({ ...newEvidence, file: e.target.files?.[0] || null })}
                  className="w-full bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
                Supported: PDF / Document, Hard Drive Image, Audio, Video
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Notes & Acquisition Source</label>
            <textarea
              rows={3}
              placeholder="Details on physical acquisition and chain of custody..."
              value={newEvidence.notes}
              onChange={(e) => setNewEvidence({ ...newEvidence, notes: e.target.value })}
              className="w-full bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/30 cursor-pointer"
            >
              Deposit Evidence
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default Evidence;
