import { NextResponse } from "next/server";
import { createToken, verifyPassword } from "@/server/auth";
import { readStore, toPublicRegistration } from "@/server/storage";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    password?: string;
    referenceCode?: string;
  } | null;
  const referenceCode = body?.referenceCode?.trim();
  const password = body?.password || "";

  if (!referenceCode || !password) {
    return NextResponse.json(
      { message: "Reference code and password are required." },
      { status: 400 },
    );
  }

  const store = await readStore();
  const registration = store.registrations.find(
    (item) => item.referenceCode.toUpperCase() === referenceCode.toUpperCase(),
  );

  if (!registration || !verifyPassword(password, registration.passwordHash)) {
    return NextResponse.json(
      { message: "Invalid reference code or password." },
      { status: 401 },
    );
  }

  return NextResponse.json({
    registration: toPublicRegistration(registration),
    token: createToken(
      { scope: "registration", registrationId: registration.id },
      60 * 60 * 4,
    ),
  });
}

