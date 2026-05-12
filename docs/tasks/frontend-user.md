# Frontend User Tasks - Next.js

App folder: `my-registration-system`

## Goal

Build the attendee-facing pages for registration, reference code lookup, and self-service edits.

## Routes

### Registration Page

- Route: `/`
- Purpose: first-time attendee registration.
- Submit to `POST /registrations`.
- Request type: `multipart/form-data`.
- On success, show returned `referenceCode`.

Required form fields:

- full name
- email
- phone
- organization
- job title
- ticket type
- dietary requirement
- emergency contact name
- emergency contact phone
- password
- multiple supporting documents

### Manage Registration Page

- Route: `/manage`
- Purpose: returning attendee can view and edit their submission.
- First state: lookup form with reference code and password.
- Lookup API: `POST /registrations/lookup`.
- Success state: editable registration form.

Editable actions:

- update every registration field
- add new documents
- replace an existing document
- delete an existing document

## Suggested Files

- `src/app/page.tsx`
- `src/app/manage/page.tsx`
- `src/features/registration/components/RegistrationForm.tsx`
- `src/features/registration/components/RegistrationSuccess.tsx`
- `src/features/registration/components/ReturnLoginForm.tsx`
- `src/features/registration/components/EditRegistrationForm.tsx`
- `src/features/registration/components/DocumentList.tsx`
- `src/shared/api/registration.ts`

## UI Rules

- Keep design simple and clear.
- Make the reference code highly visible after submission.
- Show upload file names before submit.
- Show validation errors close to the field.
- Do not expose password after submission.

## Tests

Minimum useful tests:

- Registration form requires full name, email, phone, and password.
- Successful submission displays returned reference code.
- Lookup form displays error for invalid reference code/password.
- Edit form sends updated fields.
- Document list supports add, replace, and delete actions at UI level.

## Done Criteria

- User can submit a registration with multiple files.
- User sees a reference code after submit.
- User can return with reference code and password.
- User can edit profile data and documents.
- User pages work against local NestJS API.

