# LexiFlow - Legal Document Management System

A robust, enterprise-grade Legal Document & Case Management System built with React, Vite, and modern UI practices.

## Features

- **Document Management**: Upload, preview, categorize, tag, and search legal documents (Contracts, Briefs, Evidence, Affidavits, Court Orders).
- **Case Tracking**: Manage legal cases with status tracking, milestones, assigned attorneys, and associated case filings.
- **Investigation Workspace**: Detailed investigation notes, forensic artifacts, timeline records, and evidence linking.
- **Role-Based Access Control (RBAC)**: Manage users (Attorneys, Paralegals, Investigators, Admins) with role-guarded views.
- **Audit Logging**: Comprehensive activity and audit trail recording file access, downloads, status changes, and case modifications.
- **Modern Responsive UI**: Refined dark/light palette with legal tech typography, quick action filters, modals, and confirmation dialogues.

## Project Structure

```
legal-document-management/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/
│   │   ├── documents/
│   │   ├── cases/
│   │   └── users/
│   ├── pages/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── documents/
│   │   ├── cases/
│   │   ├── investigation/
│   │   ├── users/
│   │   ├── audit/
│   │   └── settings/
│   ├── layouts/
│   ├── services/
│   ├── context/
│   ├── hooks/
│   ├── routes/
│   ├── utils/
│   ├── styles/
│   ├── App.jsx
│   └── main.jsx
├── .env
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run the development server**:
   ```bash
   npm run dev
   ```

3. **Build for production**:
   ```bash
   npm run build
   ```
