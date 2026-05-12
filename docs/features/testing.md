# Testing Requirement

## Purpose

Cover the flows that matter for a real event with real people.

## Backend Tests

- Reference code generation is unique and formatted correctly.
- Password hashing and verification works.
- Registration creation validates required fields.
- Returning user lookup rejects incorrect password.
- Admin login accepts `.env` credentials and rejects invalid credentials.
- PDF endpoint requires admin authentication.

## Frontend Tests

- Registration form requires key fields.
- Successful submission displays reference code.
- Returning user login form handles invalid credentials.
- Admin login page handles invalid credentials.

## Minimum Exam Target

At least one backend test suite and one frontend test suite should run from scripts. Prefer useful coverage over broad shallow snapshots.

