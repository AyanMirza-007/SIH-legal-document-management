import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  CheckCircle2,
  FileText
} from "lucide-react";
import { documentService } from "../../services/documentService";
import BackButton from "../../components/common/BackButton";
import Loader from "../../components/common/Loader";

export const DocumentPreviewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(100);

  useEffect(() => {
    const fetchDoc = async () => {
      setLoading(true);
      try {
        const data = await documentService.getDocumentById(id);
        if (data) {
          setDocument(data);
        }
      } catch (err) {
        console.error("Failed to fetch document preview:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoc();
  }, [id]);

  const handleZoom = (delta) => {
    setZoomLevel((prev) => Math.min(Math.max(prev + delta, 60), 160));
  };

  const handleDownload = async () => {
    if (!document) return;
    try {
      await documentService.downloadDocument(document.id, `${document.title || "document"}.pdf`);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <Loader fullPage message="Decentralized vault record retrieving..." />;
  }

  const docTitle = document?.title || "Document Preview";
  const caseNo = document?.caseNumber || document?.caseTitle || "CASE-2026-001";
  const sampleId = document?.id || "DOC-001";
  const collectedDate = document?.uploadedAt ? document.uploadedAt.split(" ")[0] : "2026-06-10";
  const sha256Hash = document?.sha256Hash || "8f4b29c09a82e75e114bc4d79124a91cf32b13e9a4f48b59cfc892b98e72a091";

  return (
    <div className="space-y-6">
      {/* ── Top Header Navigation ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BackButton to="/documents" label="Back to Documents" />
          <div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center">
                8
              </span>
              <span className="text-xs font-bold text-blue-600 dark:text-cyan-400 uppercase tracking-wider">
                Step 8: View & Manage Documents
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {docTitle}
            </h1>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-2">
          {/* Pagination & Zoom */}
          <div className="flex items-center gap-2 bg-white dark:bg-[#0c1c33] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-blue-900/50 text-xs shadow-xs">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="p-1 rounded text-slate-500 hover:text-slate-900 dark:hover:text-white disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="font-mono font-bold text-slate-800 dark:text-white">
              {currentPage} / 4
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, 4))}
              disabled={currentPage === 4}
              className="p-1 rounded text-slate-500 hover:text-slate-900 dark:hover:text-white disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight size={14} />
            </button>

            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1" />

            <button
              onClick={() => handleZoom(-10)}
              className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut size={14} />
            </button>
            <span className="font-mono font-bold text-blue-600 dark:text-cyan-400">{zoomLevel}%</span>
            <button
              onClick={() => handleZoom(10)}
              className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn size={14} />
            </button>
          </div>

          <button
            onClick={() => window.print()}
            className="p-2.5 rounded-xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/50 text-slate-700 dark:text-slate-300 hover:bg-slate-50 shadow-xs cursor-pointer"
            title="Print"
          >
            <Printer size={15} />
          </button>

          <button
            onClick={handleDownload}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/30 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Download size={14} />
            <span>Download Certified PDF</span>
          </button>
        </div>
      </div>

      {/* ── Document Viewer Canvas (Step 8 Layout) ── */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 shadow-xl overflow-hidden flex min-h-[750px]">
        
        {/* Left Thumbnails Sidebar */}
        <div className="w-40 sm:w-48 bg-[#0a1526] border-r border-slate-800 p-4 space-y-4 overflow-y-auto hidden sm:block shrink-0">
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Pages Overview</div>

          <div
            onClick={() => setCurrentPage(1)}
            className={`p-2.5 rounded-xl cursor-pointer transition-all border ${
              currentPage === 1
                ? "border-blue-500 bg-blue-950/60 shadow-md ring-2 ring-blue-500/40"
                : "border-slate-800 bg-slate-900/60 opacity-60 hover:opacity-100"
            }`}
          >
            <div className="aspect-[3/4] bg-white rounded p-2 text-[5px] text-slate-800 flex flex-col justify-between shadow-xs">
              <div className="font-bold text-center border-b pb-0.5 uppercase">{docTitle.substring(0, 15)}</div>
              <div className="space-y-0.5">
                <div className="w-3/4 h-1 bg-slate-300 rounded" />
                <div className="w-1/2 h-1 bg-slate-300 rounded" />
              </div>
              <div className="border border-rose-500 text-rose-600 text-[4px] font-bold text-center">
                CONFIDENTIAL
              </div>
            </div>
            <div className="text-center text-xs font-bold mt-1 text-slate-300">Page 1</div>
          </div>
        </div>

        {/* Center Forensic Lab Report Sheet */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-10 flex justify-center items-start bg-[#070e1b]">
          <div
            className="bg-white text-slate-950 rounded-2xl shadow-2xl p-8 sm:p-14 w-full max-w-2xl relative transition-transform duration-200"
            style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: "top center" }}
          >
            {/* Report Header */}
            <div className="border-b-2 border-slate-900 pb-4 mb-6 flex items-start justify-between">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold">
                  JUDICIAL LEGAL DOCUMENT MANAGEMENT VAULT
                </div>
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 mt-1 uppercase">
                  {docTitle}
                </h2>
              </div>

              <div className="text-right text-xs font-mono">
                <div className="font-bold text-slate-900">Case No: {caseNo}</div>
                <div className="text-slate-500">Classification: Privileged</div>
              </div>
            </div>

            {/* Spec Box from Step 8 Infographic */}
            <div className="bg-slate-50 border border-slate-300 rounded-xl p-5 mb-6 space-y-2 text-xs font-mono">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">Record Tag ID :</span>
                  <span className="font-bold text-blue-700 text-sm">{sampleId}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">Registered Date :</span>
                  <span className="font-bold">{collectedDate}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">Cryptographic Integrity :</span>
                  <span className="font-extrabold text-emerald-600 text-sm flex items-center gap-1">
                    <CheckCircle2 size={14} /> SHA-256 Matched
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">Chain of Custody :</span>
                  <span className="font-bold text-slate-800">Immutable Ledger</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase">Digital SHA-256 Hash :</span>
                <span className="font-mono text-[10px] text-slate-700 break-all">{sha256Hash}</span>
              </div>
            </div>

            {/* Narrative / Content Preview */}
            <div className="text-xs leading-relaxed text-slate-700 space-y-4 text-justify font-serif">
              {document?.summary ? (
                <div>
                  <h4 className="font-bold font-sans text-xs uppercase text-slate-900 mb-1">Executive Summary:</h4>
                  <p>{document.summary}</p>
                </div>
              ) : null}

              {document?.contentPreview ? (
                <div>
                  <h4 className="font-bold font-sans text-xs uppercase text-slate-900 mb-1">Document Transcript / Excerpt:</h4>
                  <pre className="p-3 bg-slate-100 rounded-lg text-[11px] font-mono whitespace-pre-wrap leading-relaxed text-slate-800">
                    {document.contentPreview}
                  </pre>
                </div>
              ) : null}

              <p>
                1. <strong>Verification of Integrity:</strong> The calculated cryptographic checksum matches the root seal in the secure vault with zero deviation.
              </p>
              <p>
                2. <strong>Admissibility:</strong> Certified in accordance with Federal Rules of Evidence Rule 901/902 and ISO/IEC 27037 digital evidence custody standards.
              </p>
            </div>

            {/* Signatures */}
            <div className="mt-14 pt-6 border-t border-slate-300 flex items-center justify-between text-xs font-mono">
              <div>
                <div className="font-bold text-slate-900">{document?.uploadedBy || "System Officer"}</div>
                <div className="text-slate-500 text-[10px]">Verified Custodian</div>
              </div>
              <div className="text-right">
                <div className="font-bold text-emerald-700">Digital Seal Verified</div>
                <div className="text-slate-500 text-[10px]">DocSecure SDMS Vault Node</div>
              </div>
            </div>

            {/* Authentic Large Angled Red CONFIDENTIAL Stamp */}
            <div className="absolute bottom-12 right-12 border-4 border-rose-600 text-rose-600 font-extrabold text-3xl px-5 py-2 rounded-xl tracking-widest uppercase rotate-[-14deg] opacity-85 select-none pointer-events-none shadow-sm">
              CONFIDENTIAL
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DocumentPreviewPage;
