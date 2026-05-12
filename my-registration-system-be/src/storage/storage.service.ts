import { Injectable, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'fs/promises';
import { dirname, extname, join, resolve } from 'path';
import {
  Registration,
  UploadedFile,
} from '../registrations/registration.types';

@Injectable()
export class StorageService implements OnModuleInit {
  private readonly dataDir = resolve(process.env.DATA_DIR || './data');
  private readonly uploadDir = resolve(process.env.UPLOAD_DIR || './uploads');
  private readonly registrationsFile = join(this.dataDir, 'registrations.json');

  async onModuleInit() {
    await this.ensureReady();
  }

  async ensureReady() {
    await mkdir(this.dataDir, { recursive: true });
    await mkdir(this.uploadDir, { recursive: true });
    try {
      await readFile(this.registrationsFile, 'utf8');
    } catch {
      await this.writeRegistrations([]);
    }
  }

  async readRegistrations(): Promise<Registration[]> {
    await this.ensureReady();
    const raw = await readFile(this.registrationsFile, 'utf8');
    return JSON.parse(raw) as Registration[];
  }

  async writeRegistrations(registrations: Registration[]) {
    await mkdir(dirname(this.registrationsFile), { recursive: true });
    const tempFile = `${this.registrationsFile}.${process.pid}.${Date.now()}.tmp`;
    await writeFile(tempFile, JSON.stringify(registrations, null, 2));
    await rename(tempFile, this.registrationsFile);
  }

  async saveUploadedFile(file: UploadedFile) {
    await this.ensureReady();
    const extension = extname(file.originalname || '').toLowerCase();
    const storedName = `${randomUUID()}${extension}`;
    const path = join(this.uploadDir, storedName);
    await writeFile(path, file.buffer);
    return { storedName, path };
  }

  async deleteFile(path: string) {
    await rm(path, { force: true });
  }
}
