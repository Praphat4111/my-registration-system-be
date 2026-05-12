# User Registration Requirement

## Purpose

Allow a real event attendee to submit their registration and receive a reference code.

## Required Fields

- Full name
- Email
- Phone
- Organization or company
- Job title or role
- Event ticket type
- Dietary requirement
- Emergency contact name
- Emergency contact phone
- Password
- Supporting documents

## Behavior

- User fills a registration form on the public frontend.
- User can upload multiple supporting documents during submission.
- Backend validates required fields, email format, phone presence, and password length.
- Backend hashes the password before saving.
- Backend generates a unique reference code such as `REG-2026-AB12CD`.
- Frontend shows the reference code after successful submission.
- User should be told to keep the reference code for later edits.

## Acceptance Criteria

- A valid user can submit all required fields and at least zero documents.
- Multiple files can be uploaded in one submission.
- Password is never returned by the API.
- Duplicate reference codes cannot be created.
- The success page displays the generated reference code.

## API Spec

### Create Registration

- Method: `POST`
- Path: `/registrations`
- Auth: none
- Content type: `multipart/form-data`

Fields:

- `fullName`, `email`, `phone`, `organization`, `jobTitle`, `ticketType`
- `dietaryRequirement`, `emergencyContactName`, `emergencyContactPhone`
- `password`
- `documents`: optional repeated file field, e.g. `documents[]` from UI mapped to `documents`

Success response: `201 Created`

```json
{
  "id": "uuid",
  "referenceCode": "REG-2026-AB12CD"
}
```

Validation:

- Required string fields must be present and non-empty.
- `email` must be valid.
- `password` must be at least 8 characters.
- Accepted document MIME types: `application/pdf`, `image/jpeg`, `image/png`.
- Maximum document size: 5 MB each.

Errors use the NestJS default error body with `statusCode`, `message`, and `error`.
