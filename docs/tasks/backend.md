# Backend Tasks - NestJS

App folder: `my-registration-system-be`

## Goal

Build the API for registrations, document uploads, returning user access, admin access, and PDF name tags.

## Environment

Create `.env`:

```env
PORT=3001
ADMIN_USERNAME=admin
ADMIN_PASSWORD=change-me
JWT_SECRET=change-me
CORS_ORIGIN=http://localhost:3000
DATA_DIR=./data
UPLOAD_DIR=./uploads
```

## Recommended Packages

- Validation: `class-validator`, `class-transformer`
- Password hashing: `bcrypt`
- Upload handling: NestJS `FileInterceptor` / `FilesInterceptor` with memory storage
- Auth token: `@nestjs/jwt`
- PDF generation: `pdfkit`
- File utilities: Node `fs/promises`, `path`, and `crypto`

## Local Storage

- Registrations file: `data/registrations.json`
- Uploaded files folder: `uploads/`
- Store generated server file names, not user-provided names, as actual file paths.
- Keep original file names only as metadata.
- Ensure `data/` and `uploads/` are created on app startup.
- Write JSON atomically where practical by writing to a temp file then renaming it.

## Data Model

### Registration JSON Object

- `id`
- `referenceCode`
- `fullName`
- `email`
- `phone`
- `organization`
- `jobTitle`
- `ticketType`
- `dietaryRequirement`
- `emergencyContactName`
- `emergencyContactPhone`
- `passwordHash`
- `createdAt`
- `updatedAt`
- `documents`

### Document Metadata JSON Object

- `id`
- `registrationId`
- `originalName`
- `mimeType`
- `size`
- `storedName`
- `path`
- `createdAt`

## Modules

- `registrations`
- `documents`
- `admin`
- `auth`
- `pdf`
- `storage`

## API Endpoints

### Public Registration

- `POST /registrations`
  - multipart body with registration fields and `documents[]`
  - returns `{ id, referenceCode }`

### Returning User

- `POST /registrations/lookup`
  - body: `{ referenceCode, password }`
  - returns registration detail without password hash
- `PATCH /registrations/:id`
  - protected by reference code/password verification token or repeated credentials
  - updates editable fields
- `POST /registrations/:id/documents`
  - add documents
- `PUT /registrations/:id/documents/:documentId`
  - replace one document
- `DELETE /registrations/:id/documents/:documentId`
  - delete one document

### Admin

- `POST /admin/login`
  - body: `{ username, password }`
  - returns `{ token }`
- `GET /admin/registrations`
  - admin bearer token required
- `GET /admin/registrations/:id`
  - admin bearer token required
- `GET /admin/registrations/:id/tag.pdf`
  - admin bearer token required
  - returns PDF

## Security Rules

- Never return `passwordHash`.
- Hash passwords before saving.
- Validate uploaded file size and MIME type.
- Admin credentials must come from env.
- Admin-only endpoints require bearer token.
- Configure CORS with `CORS_ORIGIN`.

## Tests

Minimum useful tests:

- Creates a registration and returns a reference code.
- Writes registration data to local JSON storage.
- Stores uploaded document files under the upload folder.
- Password is hashed and lookup works with correct password.
- Lookup rejects wrong password.
- Admin login accepts env credentials and rejects invalid credentials.
- Admin list endpoint requires token.
- PDF endpoint requires token and returns `application/pdf`.

## Done Criteria

- Backend starts locally on port `3001`.
- Local JSON file persists registrations during local runs.
- Upload folder stores documents during local runs.
- API supports full senior URL check flow.
- Backend tests pass.
