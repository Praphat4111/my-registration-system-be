# FE/BE Integration Contract

## Local Ports

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:3001`

## Frontend Env

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Backend Env

```env
PORT=3001
ADMIN_USERNAME=admin
ADMIN_PASSWORD=change-me
JWT_SECRET=change-me
CORS_ORIGIN=http://localhost:3000
DATA_DIR=./data
UPLOAD_DIR=./uploads
```

## Shared Registration Shape

```ts
type Registration = {
  id: string;
  referenceCode: string;
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  jobTitle: string;
  ticketType: string;
  dietaryRequirement?: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  documents: RegistrationDocument[];
  createdAt: string;
  updatedAt: string;
};

type RegistrationDocument = {
  id: string;
  registrationId: string;
  originalName: string;
  mimeType: string;
  size: number;
  storedName: string;
  path: string;
  createdAt: string;
};
```

## Registration Create Request

`POST /registrations`

Content type: `multipart/form-data`

Fields:

- `fullName`
- `email`
- `phone`
- `organization`
- `jobTitle`
- `ticketType`
- `dietaryRequirement`
- `emergencyContactName`
- `emergencyContactPhone`
- `password`
- `documents`

Response:

```json
{
  "id": "uuid",
  "referenceCode": "REG-2026-AB12CD"
}
```

## Returning User Lookup

`POST /registrations/lookup`

Request:

```json
{
  "referenceCode": "REG-2026-AB12CD",
  "password": "secret"
}
```

Response:

```json
{
  "registration": {
    "id": "uuid",
    "referenceCode": "REG-2026-AB12CD"
  },
  "token": "registration-access-token"
}
```

Returning user edit and document mutation requests use:

```http
Authorization: Bearer <registration-access-token>
```

## Returning User Edit

`PATCH /registrations/:id`

Request:

```json
{
  "fullName": "Jane Doe",
  "email": "jane@example.com",
  "phone": "0800000000",
  "organization": "Example Co",
  "jobTitle": "Manager",
  "ticketType": "Standard",
  "dietaryRequirement": "None",
  "emergencyContactName": "John Doe",
  "emergencyContactPhone": "0811111111"
}
```

Response: updated `Registration` without `passwordHash`.

## Document Mutation

- `POST /registrations/:id/documents`: multipart `documents` files, returns updated `Registration`.
- `PUT /registrations/:id/documents/:documentId`: multipart `document` file, returns updated `Registration`.
- `DELETE /registrations/:id/documents/:documentId`: returns updated `Registration`.

## Admin Auth

`POST /admin/login`

Request:

```json
{
  "username": "admin",
  "password": "change-me"
}
```

Response:

```json
{
  "token": "jwt"
}
```

Admin requests use:

```http
Authorization: Bearer <token>
```

## Admin Registration APIs

- `GET /admin/registrations`: returns `Registration[]`.
- `GET /admin/registrations/:id`: returns one `Registration`.
- `GET /admin/registrations/:id/tag.pdf`: returns binary PDF with `Content-Type: application/pdf`.

## Error Shape

Use the NestJS default error shape where possible:

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}
```

Frontend should display `message` when available.
