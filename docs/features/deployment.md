# Deployment Requirement

## Goal

Provide one public URL that the senior can open to test the full flow.

## Recommended Deployment

- Frontend: Vercel
- Backend: Render, Railway, Fly, or another Node-friendly host
- Storage: backend local filesystem; use persistent disk/volume when available

## Environment Variables

Frontend:

- `NEXT_PUBLIC_API_URL`

Backend:

- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `JWT_SECRET`
- `CORS_ORIGIN`
- `PORT`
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

For the exam version, keep the deployment simple. The backend writes registrations to a JSON file and writes documents to an upload folder. If the deploy host does not provide persistent disk, data may reset after restart or redeploy. The frontend should point to the deployed backend via `NEXT_PUBLIC_API_URL`.
