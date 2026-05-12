# Admin Portal Requirement

## Purpose

Allow event staff to review registrations and download name tags.

## Authentication

- Admin username comes from `.env`.
- Admin password comes from `.env`.
- Backend returns a short-lived admin token after successful login.
- Frontend stores token for admin API calls.

## Pages

- `/admin/login`
- `/admin/registrations`
- `/admin/registrations/[id]`

## Behavior

- Admin logs in with username/password.
- Admin can view all registrations.
- Admin can open a registration detail page.
- Admin can see attendee details and document metadata.
- Admin can download a PDF name tag for any registration.

## Acceptance Criteria

- Admin credentials are configurable without code changes.
- Invalid login cannot access registration data.
- Registration list includes reference code, name, email, phone, and created date.
- Detail page includes all submitted fields and uploaded document names.

## API Spec

### Admin Login

- Method: `POST`
- Path: `/admin/login`
- Auth: none
- Content type: `application/json`

Request:

```json
{
  "username": "admin",
  "password": "change-me"
}
```

Success response: `201 Created`

```json
{
  "token": "admin-access-token"
}
```

### List Registrations

- Method: `GET`
- Path: `/admin/registrations`
- Auth: `Authorization: Bearer <admin-access-token>`

Success response: `200 OK`

```json
[
  {
    "id": "uuid",
    "referenceCode": "REG-2026-AB12CD",
    "fullName": "Jane Doe",
    "email": "jane@example.com",
    "phone": "0800000000",
    "organization": "Example Co",
    "jobTitle": "Manager",
    "ticketType": "Standard",
    "dietaryRequirement": "None",
    "emergencyContactName": "John Doe",
    "emergencyContactPhone": "0811111111",
    "documents": [],
    "createdAt": "2026-05-12T00:00:00.000Z",
    "updatedAt": "2026-05-12T00:00:00.000Z"
  }
]
```

### Registration Detail

- Method: `GET`
- Path: `/admin/registrations/:id`
- Auth: `Authorization: Bearer <admin-access-token>`

Success response: `200 OK`, returning one registration without `passwordHash`.

Errors:

- `401 Unauthorized` for missing, invalid, or expired admin token.
- `404 Not Found` when the registration id does not exist.
