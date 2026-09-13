/**
 * Utility functions for form validation
 */

export const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const isValidPassword = (password) => {
  // At least 6 characters
  return typeof password === "string" && password.length >= 6;
};

export const validateDocumentUpload = (file, metadata) => {
  const errors = {};

  if (!file) {
    errors.file = "Please select a document file to upload";
  } else {
    const maxSizeBytes = 25 * 1024 * 1024; // 25MB
    if (file.size > maxSizeBytes) {
      errors.file = "File size cannot exceed 25MB";
    }
  }

  if (!metadata.title || !metadata.title.trim()) {
    errors.title = "Document title is required";
  }

  if (!metadata.category) {
    errors.category = "Please select a document category";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validateCase = (caseData) => {
  const errors = {};

  if (!caseData.caseNumber || !caseData.caseNumber.trim()) {
    errors.caseNumber = "Case number / docket is required";
  }

  if (!caseData.title || !caseData.title.trim()) {
    errors.title = "Case title is required";
  }

  if (!caseData.clientName || !caseData.clientName.trim()) {
    errors.clientName = "Client name is required";
  }

  if (!caseData.leadAttorney || !caseData.leadAttorney.trim()) {
    errors.leadAttorney = "Lead Attorney assignment is required";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};
