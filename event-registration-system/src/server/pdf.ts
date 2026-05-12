import type { PublicRegistration } from "./types";

export function createNameTagPdf(registration: PublicRegistration) {
  const lines = [
    "CMD AI Adoption Exam 2026",
    "EVENT NAME TAG",
    registration.fullName,
    registration.organization,
    registration.jobTitle,
    registration.referenceCode,
  ];

  const content = [
    "BT",
    "/F1 18 Tf",
    "72 740 Td",
    pdfText(lines[0]),
    "Tj",
    "0 -42 Td",
    "/F1 28 Tf",
    pdfText(lines[1]),
    "Tj",
    "0 -70 Td",
    "/F1 36 Tf",
    pdfText(lines[2]),
    "Tj",
    "0 -48 Td",
    "/F1 22 Tf",
    pdfText(lines[3]),
    "Tj",
    "0 -34 Td",
    pdfText(lines[4]),
    "Tj",
    "0 -48 Td",
    "/F1 18 Tf",
    pdfText(lines[5]),
    "Tj",
    "ET",
  ].join("\n");

  return buildPdf(content);
}

function buildPdf(content: string) {
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  offsets.slice(1).forEach((offset) => {
    pdf += `${offset.toString().padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\n`;
  pdf += `startxref\n${xrefOffset}\n%%EOF`;

  return Buffer.from(pdf);
}

function pdfText(value: string) {
  return `(${value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)")})`;
}

