import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PdfModule } from '../pdf/pdf.module';
import { RegistrationsModule } from '../registrations/registrations.module';
import { AdminController } from './admin.controller';

@Module({
  imports: [AuthModule, RegistrationsModule, PdfModule],
  controllers: [AdminController],
})
export class AdminModule {}
