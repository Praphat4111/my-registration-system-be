# Deployment Requirement

## Goal

Provide one public URL that the senior can open to test the full flow.

## Recommended Deployment

- App and API: Vercel project from `event-registration-system`
- Storage: local filesystem through Next.js API routes
- Production URL: `https://event-registration-system-lime.vercel.app`

## Environment Variables

Vercel production:

- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `JWT_SECRET`
- `DATA_DIR`
- `UPLOAD_DIR`

## URL Check Flow

1. Open frontend deployed URL.
2. Submit registration with files.
3. Copy reference code.
4. Return with reference code and password.
5. Edit at least one field and update documents.
6. Open admin login.
7. View registration list.
8. Open registration detail.
9. Download PDF name tag.

## Deployment Notes

For the exam version, keep the deployment simple. The app writes registrations to a JSON file and writes documents to an upload folder. On Vercel, `DATA_DIR` and `UPLOAD_DIR` should point to `/tmp/...` because the deployed filesystem is otherwise read-only.

Important limitation: Vercel `/tmp` storage is ephemeral. This is acceptable for a quick URL check but not for a real event. A production event should move registration data to a database and documents to object storage.
