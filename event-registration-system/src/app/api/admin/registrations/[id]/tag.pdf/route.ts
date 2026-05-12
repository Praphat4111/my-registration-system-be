import { NextResponse } from "next/server";
import { readBearerToken, verifyToken } from "@/server/auth";
import { createNameTagPdf } from "@/server/pdf";
import { readStore, toPublicRegistration } from "@/server/storage";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!verifyToken(readBearerToken(request), "admin")) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const store = await readStore();
  const registration = store.registrations.find((item) => item.id === id);

  if (!registration) {
    return NextResponse.json({ message: "Registration not found." }, { status: 404 });
  }

  const safeRegistration = toPublicRegistration(registration);
  const pdf = createNameTagPdf(safeRegistration);
  const filename = `${safeRegistration.referenceCode}-name-tag.pdf`;

  return new NextResponse(pdf, {
    headers: {
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Type": "application/pdf",
    },
  });
}

