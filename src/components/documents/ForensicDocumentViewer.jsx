import React, { useEffect, useMemo, useState } from "react";
import { X, Download, Printer, ZoomIn, ZoomOut } from "lucide-react";
import { documentService } from "../../services/documentService";

export const ForensicDocumentViewer = ({ document, onClose }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const docTitle = document?.name || document?.title || "Evidence_Report.pdf";
  const caseNo = document?.caseId || document?.caseNumber || "CASE-2026-001";
  const docId = document?.id;

  useEffect(() => {
    if (!docId) return undefined;

    let objectUrl = null;
    setLoading(true);
    setError("");

    documentService.previewDocument(docId)
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      })
      .catch((err) => {
        setError(err.message || "Unable to preview the uploaded document.");
      })
      .finally(() => {
        setLoading(false);
      });

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [docId]);

  const handleZoom = (delta) => {
    setZoomLevel((prev) => Math.min(Math.max(prev + delta, 60), 160));
  };

  const handleDownload = async () => {
    if (!docId) return;
    try {
      await documentService.downloadDocument(docId, `${docTitle}.pdf`);
    } catch (err) {
      setError(err.message || "Download failed.");
    }
  };

  const title = useMemo(() => {
    return docTitle || "Evidence_Report.pdf";
  }, [docTitle]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-5xl h-[92vh] bg-slate-900 rounded-3xl border border-slate-700/80 shadow-2xl flex flex-col overflow-hidden text-slate-100">
        <div className="px-4 py-3 bg-[#0a1525] border-b border-slate-700/60 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">8</span>
            <div>
              <span className="font-bold text-white text-sm block">{title}</span>
              <span className="text-[10px] text-blue-300 font-mono">Step 8: View & Manage Documents</span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-800/90 px-3 py-1.5 rounded-xl border border-slate-700">
            <button onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage === 1} className="p-1 rounded text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer">
              <ZoomOut size={14} />
            </button>
            <span className="font-mono font-bold text-xs">{currentPage} / 1</span>
            <button onClick={() => setCurrentPage((p) => Math.min(p + 1, 1))} disabled={currentPage === 1} className="p-1 rounded text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer">
              <ZoomIn size={14} />
            </button>

            <div className="h-4 w-px bg-slate-600 mx-1" />

            <button onClick={() => handleZoom(-10)} className="p-1 text-slate-300 hover:text-white cursor-pointer" title="Zoom Out">
              <ZoomOut size={14} />
            </button>
            <span className="font-mono text-xs text-blue-400">{zoomLevel}%</span>
            <button onClick={() => handleZoom(10)} className="p-1 text-slate-300 hover:text-white cursor-pointer" title="Zoom In">
              <ZoomIn size={14} />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => window.print()} className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer" title="Print">
              <Printer size={15} />
            </button>
            <button onClick={handleDownload} className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm" title="Download PDF">
              <Download size={14} />
              <span>Download</span>
            </button>
            <button onClick={onClose} className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer ml-1" title="Close Preview">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden bg-[#070e1b]">
          <div className="flex-1 overflow-hidden p-4 sm:p-8 flex justify-center items-start">
            {error ? (
              <div className="bg-white rounded-2xl p-8 text-slate-900 max-w-2xl w-full">
                <h3 className="text-xl font-extrabold">Document preview unavailable</h3>
                <p className="text-sm text-slate-600 mt-2">{error}</p>
              </div>
            ) : (
              <div className="w-full h-full rounded-2xl overflow-hidden border border-slate-700 bg-white shadow-2xl">
                {loading ? (
                  <div className="w-full h-full flex items-center justify-center text-slate-900 font-bold">Loading PDF...</div>
                ) : blobUrl ? (
                  <iframe title={title} src={blobUrl} className="w-full h-full" style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: "top center" }} />
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForensicDocumentViewer;
