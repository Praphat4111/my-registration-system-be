# CMD AI Adoption Exam 2026 - Problem 4

## Project Goal

Build and deploy a simple event registration system that supports user submission, document uploads, self-service edits, admin review, and PDF name tag download.

## Selected Stack

- Frontend: Next.js in `my-registration-system`
- Backend API: NestJS in `my-registration-system-be`
- Storage: local JSON file for registrations and local upload folder for documents
- File storage: store uploaded documents under backend `uploads/` and keep metadata in `data/registrations.json`
- PDF: generate name tag PDFs from backend API
- Tests: backend service/API tests and focused frontend form-flow tests

## Main Flows

1. User submits registration with profile fields, password, and supporting documents.
2. System returns a reference code.
3. User returns with reference code and password to view and edit the submission.
4. User can update fields, add documents, and replace/remove documents.
5. Admin logs in with `.env` username/password.
6. Admin views all registrations, opens details, and downloads a PDF name tag.

## Feature Requirement Files

- [Requirements Summary](requirements.md)
- [User Registration](features/user-registration.md)
- [Returning User Edit](features/returning-user-edit.md)
- [Document Uploads](features/document-uploads.md)
- [Admin Portal](features/admin-portal.md)
- [PDF Name Tag](features/pdf-name-tag.md)
- [Testing](features/testing.md)
- [Deployment](features/deployment.md)
- [Implementation Process](process.md)

## Implementation Task Files

- [Frontend Tasks](tasks/frontend.md)
- [Frontend User Tasks](tasks/frontend-user.md)
- [Frontend Admin Tasks](tasks/frontend-admin.md)
- [Backend Tasks](tasks/backend.md)
- [FE/BE Integration Contract](tasks/integration.md)
