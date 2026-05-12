# PDF Name Tag Requirement

## Purpose

Generate a simple PDF badge for an attendee.

## Content

The PDF should include:

- Event name
- Attendee full name
- Organization
- Job title or role
- Reference code

## Behavior

- Admin clicks download from registration detail.
- Backend generates PDF on demand.
- API returns `application/pdf`.
- Browser downloads or opens the PDF.

## Acceptance Criteria

- PDF downloads successfully for a real registration.
- PDF includes the correct registration data.
- PDF endpoint requires admin authentication.

## API Spec

### Download Name Tag PDF

- Method: `GET`
- Path: `/admin/registrations/:id/tag.pdf`
- Auth: `Authorization: Bearer <admin-access-token>`

Success response: `200 OK`

Headers:

```http
Content-Type: application/pdf
Content-Disposition: attachment; filename="REG-2026-AB12CD-tag.pdf"
```

Body: binary PDF file generated on demand from the stored registration.

PDF content:

- Event label
- Full name
- Organization
- Job title
- Reference code

Errors:

- `401 Unauthorized` for missing, invalid, or expired admin token.
- `404 Not Found` when the registration id does not exist.
