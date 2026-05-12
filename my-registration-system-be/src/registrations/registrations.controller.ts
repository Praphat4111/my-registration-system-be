import {
  Body,
  Controller,
  Delete,
  Headers,
  Param,
  Patch,
  Post,
  Put,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import {
  RegistrationInput,
  RegistrationUpdate,
  UploadedFile as UploadedDocument,
} from './registration.types';
import { RegistrationsService } from './registrations.service';

@Controller('registrations')
export class RegistrationsController {
  constructor(private readonly registrationsService: RegistrationsService) {}

  @Post()
  @UseInterceptors(
    FilesInterceptor('documents', 10, { storage: memoryStorage() }),
  )
  create(
    @Body() body: RegistrationInput,
    @UploadedFiles() files: UploadedDocument[] = [],
  ) {
    return this.registrationsService.create(body, files);
  }

  @Post('lookup')
  lookup(@Body() body: { referenceCode: string; password: string }) {
    return this.registrationsService.lookup(body.referenceCode, body.password);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Headers('authorization') authorization: string | undefined,
    @Body() body: RegistrationUpdate,
  ) {
    await this.registrationsService.assertRegistrationToken(authorization, id);
    return this.registrationsService.update(id, body);
  }

  @Post(':id/documents')
  @UseInterceptors(
    FilesInterceptor('documents', 10, { storage: memoryStorage() }),
  )
  async addDocuments(
    @Param('id') id: string,
    @Headers('authorization') authorization: string | undefined,
    @UploadedFiles() files: UploadedDocument[] = [],
  ) {
    await this.registrationsService.assertRegistrationToken(authorization, id);
    return this.registrationsService.addDocuments(id, files);
  }

  @Put(':id/documents/:documentId')
  @UseInterceptors(FileInterceptor('document', { storage: memoryStorage() }))
  async replaceDocument(
    @Param('id') id: string,
    @Param('documentId') documentId: string,
    @Headers('authorization') authorization: string | undefined,
    @UploadedFile() file: UploadedDocument | undefined,
  ) {
    await this.registrationsService.assertRegistrationToken(authorization, id);
    return this.registrationsService.replaceDocument(id, documentId, file);
  }

  @Delete(':id/documents/:documentId')
  async deleteDocument(
    @Param('id') id: string,
    @Param('documentId') documentId: string,
    @Headers('authorization') authorization: string | undefined,
  ) {
    await this.registrationsService.assertRegistrationToken(authorization, id);
    return this.registrationsService.deleteDocument(id, documentId);
  }
}
