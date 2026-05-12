import { NextResponse } from "next/server";
import { createToken } from "@/server/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    password?: string;
    username?: string;
  } | null;

  const expectedUsername = process.env.ADMIN_USERNAME || "admin";
  const expectedPassword = process.env.ADMIN_PASSWORD || "admin12345";

  if (body?.username !== expectedUsername || body?.password !== expectedPassword) {
    return NextResponse.json({ message: "Invalid admin credentials." }, { status: 401 });
  }

  return NextResponse.json({
    token: createToken({ scope: "admin" }, 60 * 60 * 8),
  });
}

