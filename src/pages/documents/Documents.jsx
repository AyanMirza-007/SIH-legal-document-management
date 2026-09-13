import React, { useState, useEffect, useContext } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  FolderPlus,
  FolderTree,
  Search,
  SlidersHorizontal,
  FileText,
  Eye,
  Download,
  UploadCloud,
  CheckCircle2,
  Calendar,
  User,
  Tag,
  ChevronRight,
  ChevronDown,
  Layers,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { documentService } from "../../services/documentService";
import { AppContext } from "../../context/AppContext";
import { formatFileSize, formatDate } from "../../utils/formatDate";
import ForensicDocumentViewer from "../../components/documents/ForensicDocumentViewer";

export const Documents = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") || "folders"; // 'folders' (Step 6) | 'search' (Step 7)
  const [activeTab, setActiveTab] = useState(initialTab);

  // Step 6: Folder State
  const [selectedFolder, setSelectedFolder] = useState("Evidence");

  // Step 7: Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCaseId, setSelectedCaseId] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedUser, setSelectedUser] = useState("All");
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Document Preview Modal (Step 8)
  const [previewDoc, setPreviewDoc] = useState(null);

  const { showNotification } = useContext(AppContext);

  // Live Database Documents
  const [dbDocs, setDbDocs] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);

  const loadDocuments = async () => {
    setLoadingDocs(true);
    try {
      const data = await documentService.getDocuments();
      setDbDocs(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDocs(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const getBadgeClass = (category = "") => {
    const cat = category.toLowerCase();
    if (cat.includes("fir")) return "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300";
    if (cat.includes("witness")) return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300";
    if (cat.includes("court")) return "bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300";
    return "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-cyan-300";
  };

  const filteredDocs = dbDocs.filter((doc) => {
    const title = doc.title || doc.name || "";
    const category = doc.category || "";
    const caseId = doc.caseNumber || doc.caseId || "";
    const author = doc.uploadedBy || doc.author || "";

    const matchesQuery =
      searchQuery === "" ||
      title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      caseId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCase = selectedCaseId === "All" || caseId === selectedCaseId;
    const matchesCategory = selectedCategory === "All" || category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesUser = selectedUser === "All" || author === selectedUser;

    return matchesQuery && matchesCase && matchesCategory && matchesUser;
  });

  const handleOpenUpload = () => {
    showNotification("Choose a case and upload the document from the secure upload page.", "info");
  };

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center">
              {activeTab === "folders" ? "6" : "7"}
            </span>
            <span className="text-xs font-bold text-blue-600 dark:text-cyan-400 uppercase tracking-wider">
              {activeTab === "folders" ? "Step 6: Organize & Categorize" : "Step 7: Search & Find"}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Document Repository & Search
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage files in structured legal folders, run multi-criteria filtering, and preview authenticated forensic reports.
          </p>
        </div>

        {/* Tab switchers */}
        <div className="flex items-center gap-2 bg-white dark:bg-[#0c1c33] p-1.5 rounded-2xl border border-slate-200 dark:border-blue-900/50 shadow-xs">
          <button
            onClick={() => setActiveTab("folders")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "folders"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#071325]"
            }`}
          >
            <FolderTree size={14} />
            <span>Step 6: Folders</span>
          </button>

          <button
            onClick={() => setActiveTab("search")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "search"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#071325]"
            }`}
          >
            <Search size={14} />
            <span>Step 7: Search & Find</span>
          </button>
        </div>
      </div>

      {/* ═════════════════════════════════════════════════════
          VIEW 1: STEP 6 - ORGANIZE & CATEGORIZE (FOLDERS)
          ═════════════════════════════════════════════════════ */}
      {activeTab === "folders" && (
        <div className="rounded-3xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Document Repository</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Choose a case first, then upload a secure legal document into that case.
              </p>
            </div>
            <Link
              to="/documents/upload"
              onClick={handleOpenUpload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition-all"
            >
              <UploadCloud size={16} />
              <span>Upload Document</span>
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-slate-50 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/50 p-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Categories</div>
              <div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{new Set(dbDocs.map((d) => d.category || "Evidence")).size}</div>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/50 p-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Indexed</div>
              <div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{dbDocs.length}</div>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/50 p-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Case Link</div>
              <div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">Required</div>
            </div>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════
          VIEW 2: STEP 7 - SEARCH & FIND (MULTI-FILTER)
          ═════════════════════════════════════════════════════ */}
      {activeTab === "search" && (
        <div className="space-y-5">
          {/* Main Search Bar */}
          <div className="p-5 rounded-3xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-2.5">
              <div className="relative flex-1 w-full">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by case ID, document name, keyword..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-200 dark:border-blue-900/50 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 font-medium"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => {}}
                  className="flex-1 sm:flex-none px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
                >
                  Search
                </button>

                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="px-3.5 py-2.5 bg-slate-100 dark:bg-[#071325] border border-slate-200 dark:border-blue-800/40 text-slate-700 dark:text-cyan-300 text-xs font-semibold rounded-xl hover:bg-slate-200 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <SlidersHorizontal size={14} />
                  <span>Advanced Filter</span>
                </button>
              </div>
            </div>

            {/* Dropdown Filters Row (Matching Infographic) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">Case ID</label>
                <select
                  value={selectedCaseId}
                  onChange={(e) => setSelectedCaseId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-sm text-slate-900 dark:text-white font-semibold"
                >
                  <option value="All">All Cases</option>
                  <option value="CASE-2026-001">CASE-2026-001</option>
                  <option value="CASE-2026-002">CASE-2026-002</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-sm text-slate-900 dark:text-white font-semibold"
                >
                  <option value="All">All Categories</option>
                  <option value="FIR">FIR</option>
                  <option value="Evidence">Evidence</option>
                  <option value="Witness">Witness</option>
                  <option value="Court Orders">Court Orders</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">Date Range</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  placeholder="Select Date"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-sm text-slate-900 dark:text-white font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">Uploaded By</label>
                <select
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#071120] border border-slate-300 dark:border-blue-900/50 text-sm text-slate-900 dark:text-white font-semibold"
                >
                  <option value="All">All Users</option>
                  <option value="Officer A">Officer A</option>
                  <option value="Officer B">Officer B</option>
                  <option value="Judge Davis">Judge Davis</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results Data Table (Matching Step 7) */}
          <div className="rounded-3xl bg-white dark:bg-[#0c1c33] border border-slate-200 dark:border-blue-900/40 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 dark:bg-[#081528] border-b border-slate-200 dark:border-blue-900/40 text-slate-800 dark:text-cyan-300 font-bold uppercase tracking-wider text-xs">
                  <tr>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Case ID</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Uploaded By</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-blue-900/30 font-medium text-slate-800 dark:text-slate-200">
                  {filteredDocs.map((doc) => {
                    const docTitle = doc.title || doc.name || "Untitled Document";
                    const docCat = doc.category || "Evidence";
                    const docCase = doc.caseNumber || doc.caseId || "CASE-2026-001";
                    const docDate = doc.uploadedAt ? new Date(doc.uploadedAt).toISOString().split("T")[0] : (doc.date || "10-06-2026");
                    const docAuthor = doc.uploadedBy || doc.author || "Officer A";
                    const badgeStyle = getBadgeClass(docCat);

                    return (
                      <tr key={doc.id} className="hover:bg-slate-50 dark:hover:bg-blue-950/30 transition-colors">
                        <td className="px-6 py-4 flex items-center gap-3">
                          <FileText size={18} className="text-blue-600 dark:text-cyan-400 shrink-0" />
                          <span className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{docTitle}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${badgeStyle}`}>
                            {docCat}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs sm:text-sm text-blue-600 dark:text-cyan-400 font-bold">
                          {docCase}
                        </td>
                        <td className="px-6 py-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium">
                          {docDate}
                        </td>
                        <td className="px-6 py-4 text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-semibold">
                          {docAuthor}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2.5">
                            <button
                              onClick={() => setPreviewDoc(doc)}
                              className="p-2 rounded-xl bg-slate-100 dark:bg-[#071325] text-slate-800 dark:text-cyan-300 hover:bg-slate-200 dark:hover:bg-blue-900/50 transition-colors cursor-pointer shadow-xs"
                              title="Preview Forensic Report (Step 8)"
                            >
                              <Eye size={17} />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await documentService.downloadDocument(doc.id, `${docTitle}.pdf`);
                                } catch (err) {
                                  showNotification(err.message || "Download failed.", "error");
                                }
                              }}
                              className="p-2 rounded-xl bg-slate-100 dark:bg-[#071325] text-slate-800 dark:text-cyan-300 hover:bg-slate-200 dark:hover:bg-blue-900/50 transition-colors cursor-pointer shadow-xs"
                              title="Download Verified File"
                            >
                              <Download size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── STEP 8 MODAL: Forensic Document Viewer ── */}
      {previewDoc && (
        <ForensicDocumentViewer
          document={previewDoc}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </div>
  );
};

export default Documents;
