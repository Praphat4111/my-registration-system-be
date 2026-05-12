import { Module } from '@nestjs/common';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { DocumentsModule } from './documents/documents.module';
import { PdfModule } from './pdf/pdf.module';
import { RegistrationsModule } from './registrations/registrations.module';
import { StorageModule } from './storage/storage.module';

@Module({
  imports: [
    AuthModule,
    StorageModule,
    RegistrationsModule,
    DocumentsModule,
    AdminModule,
    PdfModule,
  ],
})
export class AppModule {}
