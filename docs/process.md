# Implementation Process

## Phase 1 - Planning and Scaffold

- Create requirement docs under `docs/`.
- Use existing Next.js frontend in `my-registration-system`.
- Initialize NestJS backend in `my-registration-system-be`.
- Keep one repo with separate frontend and backend apps.

## Phase 2 - Backend API

- Add registration data model in TypeScript.
- Add document metadata model in TypeScript.
- Add local JSON storage service.
- Add local upload file storage service.
- Add registration create API with multipart upload.
- Add returning user verify API.
- Add registration update API.
- Add document add/replace/delete APIs.
- Add admin login API.
- Add admin registration list/detail APIs.
- Add PDF name tag API.

## Phase 3 - Frontend

- Replace template page with registration form.
- Add success view with reference code.
- Add returning user login and edit page.
- Add admin login page.
- Add admin list and detail pages.
- Add PDF download action.

## Phase 4 - Tests

- Backend tests for registration, auth, and PDF access control.
- Frontend tests for key forms and success/error states.
- Run tests before deployment.

## Phase 5 - Deployment

- Deploy backend on a host that can write local files, preferably with a persistent disk.
- Deploy backend and configure env variables.
- Deploy frontend and configure `NEXT_PUBLIC_API_URL`.
- Smoke test full URL check flow.

## Storage Decision

No database will be used for the exam implementation. The backend stores registrations in `data/registrations.json` and stores uploaded files in `uploads/`. This keeps implementation fast and easy to inspect.

Important deployment limitation: local filesystem data can be lost on restart/redeploy unless the hosting platform provides a persistent disk or volume. For a real production event, this should move to PostgreSQL plus object storage.

## Simplicity Rules

- Avoid complex design.
- Keep forms direct and readable.
- Use simple admin authentication from `.env`.
- Store registrations in JSON and documents in local uploads for exam speed.
- Build the actual working flow before visual polish.
