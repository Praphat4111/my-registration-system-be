import { Injectable } from '@nestjs/common';
import { PublicRegistration } from '../registrations/registration.types';

@Injectable()
export class PdfService {
  createNameTag(registration: PublicRegistration) {
    const lines = [
      'Event Registration',
      registration.fullName,
      registration.organization,
      registration.jobTitle,
      registration.referenceCode,
    ];
    const content = [
      'BT',
      '/F1 18 Tf',
      '72 720 Td',
      ...lines.flatMap((line, index) => [
        index === 1 ? '/F1 32 Tf' : index === 2 ? '/F1 20 Tf' : '/F1 18 Tf',
        `(${this.escape(line)}) Tj`,
        '0 -42 Td',
      ]),
      'ET',
    ].join('\n');
    return this.buildPdf(content);
  }

  private buildPdf(content: string) {
    const objects = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`,
    ];
    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objects.forEach((object, index) => {
      offsets.push(Buffer.byteLength(pdf));
      pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
    });
    const xrefOffset = Buffer.byteLength(pdf);
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (const offset of offsets.slice(1)) {
      pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\n`;
    pdf += `startxref\n${xrefOffset}\n%%EOF`;
    return Buffer.from(pdf);
  }

  private escape(value: string) {
    return value
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }
}
