export const APP_NAME = "DocSecure SDMS";

export const USER_ROLES = {
  ADMIN: "Managing Partner",
  SENIOR_LAWYER: "Senior Lawyer",
  JUNIOR_LAWYER: "Associate Counsel",
  PARALEGAL: "Paralegal",
  INVESTIGATOR: "Forensic Examiner"
};

export const DOCUMENT_CATEGORIES = [
  "Contracts & Agreements",
  "Court Filings",
  "Evidence Artifacts",
  "Sworn Affidavits",
  "Legal Opinions",
  "Client Correspondence"
];

export const DOCUMENT_STATUSES = {
  DRAFT: "Draft",
  PENDING: "Pending Review",
  APPROVED: "Approved",
  CONFIDENTIAL: "Strictly Confidential"
};

export const CASE_STATUSES = {
  ACTIVE: "Active",
  IN_COURT: "In Court",
  DISCOVERY: "Investigation",
  CLOSED: "Closed"
};

export const CASE_PRIORITIES = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Critical Urgent"
};

export const AUDIT_ACTIONS = {
  LOGIN: "User Authenticated",
  LOGOUT: "Session Terminated",
  DOCUMENT_UPLOAD: "Document Ingested",
  DOCUMENT_VIEW: "Document Accessed",
  DOCUMENT_DOWNLOAD: "Document Exported",
  DOCUMENT_DELETE: "Document Expunged",
  CASE_CREATE: "Docket Initiated",
  CASE_STATUS_CHANGE: "Docket Status Shifted",
  USER_INVITE: "Staff Clearance Granted"
};
