import { NextResponse } from "next/server";
import { readBearerToken, verifyToken } from "@/server/auth";
import { readStore, toPublicRegistration } from "@/server/storage";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!verifyToken(readBearerToken(request), "admin")) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const store = await readStore();
  return NextResponse.json(store.registrations.map(toPublicRegistration));
}

