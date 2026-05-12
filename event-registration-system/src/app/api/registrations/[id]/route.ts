import { NextResponse } from "next/server";
import { readBearerToken, verifyToken } from "@/server/auth";
import {
  readJsonRegistrationFields,
  readStore,
  toPublicRegistration,
  validateRegistrationFields,
  writeStore,
} from "@/server/storage";

export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const token = verifyToken(readBearerToken(request), "registration");

  if (!token || token.registrationId !== id) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const fields = readJsonRegistrationFields(await request.json().catch(() => null));
  const missing = validateRegistrationFields(fields);

  if (missing.length > 0) {
    return NextResponse.json(
      { message: `Missing or invalid fields: ${missing.join(", ")}` },
      { status: 400 },
    );
  }

  const store = await readStore();
  const registration = store.registrations.find((item) => item.id === id);

  if (!registration) {
    return NextResponse.json({ message: "Registration not found." }, { status: 404 });
  }

  Object.assign(registration, fields, { updatedAt: new Date().toISOString() });
  await writeStore(store);

  return NextResponse.json(toPublicRegistration(registration));
}

