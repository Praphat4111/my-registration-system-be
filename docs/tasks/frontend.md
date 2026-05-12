# Frontend Tasks - Next.js

App folder: `my-registration-system`

## Goal

Build the public attendee pages and admin pages that call the NestJS API. Split work into user-facing and admin-facing tasks so each flow can be implemented and tested independently.

## Split Task Files

- [User Frontend Tasks](frontend-user.md)
- [Admin Frontend Tasks](frontend-admin.md)

## Environment

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## API Client

- Create a small API helper around `fetch`.
- Read base URL from `NEXT_PUBLIC_API_URL`.
- Attach admin bearer token for admin endpoints.
- Handle API errors with readable messages.

## Tests

Minimum useful test split:

- User flow tests live with user-facing components/pages.
- Admin flow tests live with admin-facing components/pages.
- Shared API helper tests cover request and error handling.

## Done Criteria

- A user can complete registration with files.
- A user can return with reference code and password.
- A user can edit fields and documents.
- Admin can login, view list, view detail, and download PDF.
- Frontend build passes.
