# Document Upload Requirement

## Purpose

Support multiple supporting documents for each event registration.

## Data

Each document stores:

- Original file name
- MIME type
- File size
- Stored file name/path
- Registration owner
- Upload timestamp

## Behavior

- Uploads use `multipart/form-data`.
- Backend accepts multiple files under the `documents` field.
- Backend stores document metadata in `data/registrations.json`.
- Backend stores document files under `uploads/`.
- Admin can see the list of document names for a registration.
- Returning user can replace or remove their documents.

## Exam Scope Decision

For fastest implementation, documents will be stored on the backend local filesystem. Metadata stays in the JSON registration file. If the system becomes production-scale, documents should move to object storage and registration data should move to a database.

## Acceptance Criteria

- Multiple documents attach to a registration.
- Replacing a document removes the old file record and stores the new file.
- Deleting a document removes it from the registration.
- File metadata remains visible in admin detail.

## API Spec

All document mutation endpoints require the returning-user token from `POST /registrations/lookup`.

### Add Documents

- Method: `POST`
- Path: `/registrations/:id/documents`
- Auth: `Authorization: Bearer <registration-access-token>`
- Content type: `multipart/form-data`
- File field: `documents`

Success response: `201 Created`, returning the registration without `passwordHash`.

### Replace Document

- Method: `PUT`
- Path: `/registrations/:id/documents/:documentId`
- Auth: `Authorization: Bearer <registration-access-token>`
- Content type: `multipart/form-data`
- File field: `document`

Success response: `200 OK`, returning the registration with the replacement metadata.

### Delete Document

- Method: `DELETE`
- Path: `/registrations/:id/documents/:documentId`
- Auth: `Authorization: Bearer <registration-access-token>`

Success response: `200 OK`, returning the registration after removal.

### Document Metadata Shape

```json
{
  "id": "uuid",
  "registrationId": "registration-uuid",
  "originalName": "support.pdf",
  "mimeType": "application/pdf",
  "size": 12345,
  "storedName": "server-generated-name.pdf",
  "path": "/absolute-or-local/upload/path/server-generated-name.pdf",
  "createdAt": "2026-05-12T00:00:00.000Z"
}
```

Validation:

- Accepted MIME types: `application/pdf`, `image/jpeg`, `image/png`.
- Maximum file size: 5 MB each.
- Replacing or deleting an unknown document returns `404 Not Found`.
