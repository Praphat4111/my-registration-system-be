# Returning User Edit Requirement

## Purpose

Allow attendees to return using their reference code and password to view or update their registration.

## Behavior

- User enters reference code and password.
- Backend verifies the password against the stored hash.
- Frontend displays the current submission details after successful verification.
- User can update any editable registration field.
- User can add new documents.
- User can replace or remove existing documents.
- The reference code remains stable after edits.

## Acceptance Criteria

- Correct reference code and password returns the registration.
- Incorrect credentials return a safe authentication error.
- User can update profile fields and see the updated values after reload.
- User can add, replace, and delete documents.
- Password hash is not exposed to the frontend.

## API Spec

### Lookup Registration

- Method: `POST`
- Path: `/registrations/lookup`
- Auth: none
- Content type: `application/json`

Request:

```json
{
  "referenceCode": "REG-2026-AB12CD",
  "password": "password123"
}
```

Success response: `201 Created`

```json
{
  "registration": {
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
  },
  "token": "registration-access-token"
}
```

### Update Registration

- Method: `PATCH`
- Path: `/registrations/:id`
- Auth: `Authorization: Bearer <registration-access-token>`
- Content type: `application/json`

Request may include any editable profile field except `id`, `referenceCode`, `password`, `createdAt`, `updatedAt`, and `documents`.

Success response: `200 OK`, returning the updated registration without `passwordHash`.

Errors:

- `401 Unauthorized` for wrong lookup credentials, missing token, expired token, or token for another registration.
- `404 Not Found` when the registration id does not exist.
