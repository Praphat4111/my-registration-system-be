# Frontend Admin Tasks - Next.js

App folder: `my-registration-system`

## Goal

Build the admin-facing pages for event staff to login, review registrations, open details, and download PDF name tags.

## Routes

### Admin Login Page

- Route: `/admin/login`
- Purpose: authenticate admin using `.env` credentials through backend.
- Submit to `POST /admin/login`.
- Store returned token for admin API calls.
- Redirect to `/admin/registrations` on success.

Fields:

- username
- password

### Admin Registration List Page

- Route: `/admin/registrations`
- Purpose: show all registrations.
- API: `GET /admin/registrations`.
- Requires bearer token.

Table columns:

- reference code
- full name
- email
- phone
- organization
- created date
- action link to detail

### Admin Registration Detail Page

- Route: `/admin/registrations/[id]`
- Purpose: show one registration in detail.
- API: `GET /admin/registrations/:id`.
- Requires bearer token.

Detail content:

- all attendee fields
- document metadata list
- created and updated timestamps
- PDF name tag download button

### PDF Download

- Trigger from detail page.
- API: `GET /admin/registrations/:id/tag.pdf`.
- Requires bearer token.
- Open or download returned PDF.

## Suggested Files

- `src/app/admin/login/page.tsx`
- `src/app/admin/registrations/page.tsx`
- `src/app/admin/registrations/[id]/page.tsx`
- `src/features/admin/components/AdminLoginForm.tsx`
- `src/features/admin/components/AdminRegistrationTable.tsx`
- `src/features/admin/components/AdminRegistrationDetail.tsx`
- `src/features/admin/components/NameTagDownloadButton.tsx`
- `src/shared/api/admin.ts`
- `src/shared/auth/admin-token.ts`

## UI Rules

- Keep admin layout practical and compact.
- Make the list easy to scan.
- Show loading, empty, and error states.
- If token is missing or expired, redirect to `/admin/login`.

## Tests

Minimum useful tests:

- Admin login shows API error on invalid credentials.
- Admin login stores token on success.
- Registration list renders rows from API.
- Detail page renders document metadata.
- PDF button calls the tag endpoint with bearer token.

## Done Criteria

- Admin can login.
- Admin can see all registrations.
- Admin can open a registration detail page.
- Admin can download PDF name tag.
- Admin pages work against local NestJS API.

