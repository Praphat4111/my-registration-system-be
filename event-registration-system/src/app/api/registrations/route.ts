import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { createToken, hashPassword } from "@/server/auth";
import {
  generateReferenceCode,
  readFiles,
  readRegistrationFields,
  readStore,
  saveUploadedFiles,
  toPublicRegistration,
  validateRegistrationFields,
  writeStore,
} from "@/server/storage";
import type { Registration } from "@/server/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const formData = await request.formData();
  const fields = readRegistrationFields(formData);
  const password = formData.get("password");
  const missing = validateRegistrationFields(
    fields,
    typeof password === "string" ? password : "",
  );

  if (missing.length > 0 || typeof password !== "string") {
    return NextResponse.json(
      { message: `Missing or invalid fields: ${missing.join(", ")}` },
      { status: 400 },
    );
  }

  const store = await readStore();
  const now = new Date().toISOString();
  const id = randomUUID();
  const registration: Registration = {
    ...fields,
    id,
    referenceCode: generateReferenceCode(
      new Set(store.registrations.map((item) => item.referenceCode)),
    ),
    passwordHash: hashPassword(password),
    documents: [],
    createdAt: now,
    updatedAt: now,
  };

  registration.documents = await saveUploadedFiles(id, readFiles(formData, "documents"));
  store.registrations.push(registration);
  await writeStore(store);

  return NextResponse.json({
    id: registration.id,
    referenceCode: registration.referenceCode,
    registration: toPublicRegistration(registration),
    token: createToken({ scope: "registration", registrationId: id }, 60 * 60 * 4),
  });
}

