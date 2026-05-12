import { NextResponse } from "next/server";
import { readBearerToken, verifyToken } from "@/server/auth";
import {
  readFiles,
  readStore,
  removeStoredDocument,
  saveUploadedFiles,
  toPublicRegistration,
  writeStore,
} from "@/server/storage";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ documentId: string; id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  const { documentId, id } = await context.params;
  const token = verifyToken(readBearerToken(request), "registration");

  if (!token || token.registrationId !== id) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const formData = await request.formData();
  const [file] = readFiles(formData, "document");

  if (!file) {
    return NextResponse.json({ message: "A replacement document is required." }, { status: 400 });
  }

  const store = await readStore();
  const registration = store.registrations.find((item) => item.id === id);
  const documentIndex =
    registration?.documents.findIndex((document) => document.id === documentId) ?? -1;

  if (!registration || documentIndex < 0) {
    return NextResponse.json({ message: "Document not found." }, { status: 404 });
  }

  await removeStoredDocument(registration.documents[documentIndex]);
  const [replacement] = await saveUploadedFiles(id, [file]);
  registration.documents[documentIndex] = replacement;
  registration.updatedAt = new Date().toISOString();
  await writeStore(store);

  return NextResponse.json(toPublicRegistration(registration));
}

export async function DELETE(request: Request, context: RouteContext) {
  const { documentId, id } = await context.params;
  const token = verifyToken(readBearerToken(request), "registration");

  if (!token || token.registrationId !== id) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const store = await readStore();
  const registration = store.registrations.find((item) => item.id === id);
  const document =
    registration?.documents.find((candidate) => candidate.id === documentId) ?? null;

  if (!registration || !document) {
    return NextResponse.json({ message: "Document not found." }, { status: 404 });
  }

  await removeStoredDocument(document);
  registration.documents = registration.documents.filter((item) => item.id !== documentId);
  registration.updatedAt = new Date().toISOString();
  await writeStore(store);

  return NextResponse.json(toPublicRegistration(registration));
}

