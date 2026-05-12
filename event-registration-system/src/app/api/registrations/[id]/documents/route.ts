import { NextResponse } from "next/server";
import { readBearerToken, verifyToken } from "@/server/auth";
import {
  readFiles,
  readStore,
  saveUploadedFiles,
  toPublicRegistration,
  writeStore,
} from "@/server/storage";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const token = verifyToken(readBearerToken(request), "registration");

  if (!token || token.registrationId !== id) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const formData = await request.formData();
  const files = readFiles(formData, "documents");

  if (files.length === 0) {
    return NextResponse.json({ message: "At least one document is required." }, { status: 400 });
  }

  const store = await readStore();
  const registration = store.registrations.find((item) => item.id === id);

  if (!registration) {
    return NextResponse.json({ message: "Registration not found." }, { status: 404 });
  }

  registration.documents.push(...(await saveUploadedFiles(id, files)));
  registration.updatedAt = new Date().toISOString();
  await writeStore(store);

  return NextResponse.json(toPublicRegistration(registration));
}

