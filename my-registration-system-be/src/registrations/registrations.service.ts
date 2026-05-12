import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { randomBytes, randomUUID } from 'crypto';
import { AuthService } from '../auth/auth.service';
import { StorageService } from '../storage/storage.service';
import {
  DocumentMetadata,
  PublicRegistration,
  Registration,
  RegistrationInput,
  RegistrationUpdate,
  UploadedFile,
} from './registration.types';

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
]);
const MAX_FILE_SIZE = 5 * 1024 * 1024;

@Injectable()
export class RegistrationsService {
  constructor(
    private readonly authService: AuthService,
    private readonly storageService: StorageService,
  ) {}

  async create(input: RegistrationInput, files: UploadedFile[] = []) {
    this.validateInput(input);
    this.validateFiles(files);
    const registrations = await this.storageService.readRegistrations();
    const now = new Date().toISOString();
    const registration: Registration = {
      id: randomUUID(),
      referenceCode: this.generateReferenceCode(registrations),
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      organization: input.organization.trim(),
      jobTitle: input.jobTitle.trim(),
      ticketType: input.ticketType.trim(),
      dietaryRequirement: input.dietaryRequirement.trim(),
      emergencyContactName: input.emergencyContactName.trim(),
      emergencyContactPhone: input.emergencyContactPhone.trim(),
      passwordHash: this.authService.hashPassword(input.password),
      createdAt: now,
      updatedAt: now,
      documents: [],
    };
    registration.documents = await this.storeDocuments(registration.id, files);
    registrations.push(registration);
    await this.storageService.writeRegistrations(registrations);
    return {
      id: registration.id,
      referenceCode: registration.referenceCode,
    };
  }

  async lookup(referenceCode: string, password: string) {
    const registration = await this.findByReferenceCode(referenceCode);
    if (
      !this.authService.verifyPassword(
        password || '',
        registration.passwordHash,
      )
    ) {
      throw new UnauthorizedException('Invalid reference code or password');
    }
    return {
      registration: this.toPublic(registration),
      token: this.authService.signToken(registration.id, 'registration', 3600),
    };
  }

  async list() {
    const registrations = await this.storageService.readRegistrations();
    return registrations.map((registration) => this.toPublic(registration));
  }

  async getPublicById(id: string) {
    return this.toPublic(await this.findById(id));
  }

  async update(id: string, update: RegistrationUpdate) {
    const registrations = await this.storageService.readRegistrations();
    const index = registrations.findIndex(
      (registration) => registration.id === id,
    );
    if (index === -1) {
      throw new NotFoundException('Registration not found');
    }
    const editableFields: (keyof RegistrationUpdate)[] = [
      'fullName',
      'email',
      'phone',
      'organization',
      'jobTitle',
      'ticketType',
      'dietaryRequirement',
      'emergencyContactName',
      'emergencyContactPhone',
    ];
    for (const field of editableFields) {
      if (update[field] !== undefined) {
        const value = String(update[field]).trim();
        if (!value) {
          throw new BadRequestException(`${field} is required`);
        }
        registrations[index][field] =
          field === 'email' ? value.toLowerCase() : value;
      }
    }
    registrations[index].updatedAt = new Date().toISOString();
    await this.storageService.writeRegistrations(registrations);
    return this.toPublic(registrations[index]);
  }

  async addDocuments(id: string, files: UploadedFile[] = []) {
    this.validateFiles(files);
    if (files.length === 0) {
      throw new BadRequestException('At least one document is required');
    }
    const registrations = await this.storageService.readRegistrations();
    const registration = this.getFromList(registrations, id);
    registration.documents.push(...(await this.storeDocuments(id, files)));
    registration.updatedAt = new Date().toISOString();
    await this.storageService.writeRegistrations(registrations);
    return this.toPublic(registration);
  }

  async replaceDocument(id: string, documentId: string, file?: UploadedFile) {
    if (!file) {
      throw new BadRequestException('Document file is required');
    }
    this.validateFiles([file]);
    const registrations = await this.storageService.readRegistrations();
    const registration = this.getFromList(registrations, id);
    const documentIndex = registration.documents.findIndex(
      (document) => document.id === documentId,
    );
    if (documentIndex === -1) {
      throw new NotFoundException('Document not found');
    }
    const [replacement] = await this.storeDocuments(id, [file]);
    const previous = registration.documents[documentIndex];
    registration.documents[documentIndex] = replacement;
    registration.updatedAt = new Date().toISOString();
    await this.storageService.writeRegistrations(registrations);
    await this.storageService.deleteFile(previous.path);
    return this.toPublic(registration);
  }

  async deleteDocument(id: string, documentId: string) {
    const registrations = await this.storageService.readRegistrations();
    const registration = this.getFromList(registrations, id);
    const documentIndex = registration.documents.findIndex(
      (document) => document.id === documentId,
    );
    if (documentIndex === -1) {
      throw new NotFoundException('Document not found');
    }
    const [removed] = registration.documents.splice(documentIndex, 1);
    registration.updatedAt = new Date().toISOString();
    await this.storageService.writeRegistrations(registrations);
    await this.storageService.deleteFile(removed.path);
    return this.toPublic(registration);
  }

  async assertRegistrationToken(authorization: string | undefined, id: string) {
    const token = this.authService.extractBearer(authorization);
    const payload = this.authService.verifyToken(token, 'registration');
    if (payload.sub !== id) {
      throw new UnauthorizedException('Token does not match registration');
    }
  }

  private async findByReferenceCode(referenceCode: string) {
    const registrations = await this.storageService.readRegistrations();
    const registration = registrations.find(
      (item) => item.referenceCode === String(referenceCode || '').trim(),
    );
    if (!registration) {
      throw new UnauthorizedException('Invalid reference code or password');
    }
    return registration;
  }

  private async findById(id: string) {
    const registrations = await this.storageService.readRegistrations();
    return this.getFromList(registrations, id);
  }

  private getFromList(registrations: Registration[], id: string) {
    const registration = registrations.find((item) => item.id === id);
    if (!registration) {
      throw new NotFoundException('Registration not found');
    }
    return registration;
  }

  private validateInput(input: RegistrationInput) {
    const requiredFields: (keyof RegistrationInput)[] = [
      'fullName',
      'email',
      'phone',
      'organization',
      'jobTitle',
      'ticketType',
      'dietaryRequirement',
      'emergencyContactName',
      'emergencyContactPhone',
      'password',
    ];
    for (const field of requiredFields) {
      if (!String(input[field] || '').trim()) {
        throw new BadRequestException(`${field} is required`);
      }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
      throw new BadRequestException('email must be valid');
    }
    if (input.password.length < 8) {
      throw new BadRequestException('password must be at least 8 characters');
    }
  }

  private validateFiles(files: UploadedFile[]) {
    for (const file of files) {
      if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
        throw new BadRequestException(
          `Unsupported file type: ${file.mimetype}`,
        );
      }
      if (file.size > MAX_FILE_SIZE) {
        throw new BadRequestException('File size must not exceed 5MB');
      }
    }
  }

  private async storeDocuments(registrationId: string, files: UploadedFile[]) {
    const now = new Date().toISOString();
    const documents: DocumentMetadata[] = [];
    for (const file of files) {
      const saved = await this.storageService.saveUploadedFile(file);
      documents.push({
        id: randomUUID(),
        registrationId,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        storedName: saved.storedName,
        path: saved.path,
        createdAt: now,
      });
    }
    return documents;
  }

  private generateReferenceCode(registrations: Registration[]) {
    let code = '';
    do {
      code = `REG-${new Date().getFullYear()}-${randomBytes(3)
        .toString('hex')
        .toUpperCase()}`;
    } while (registrations.some((item) => item.referenceCode === code));
    return code;
  }

  private toPublic(registration: Registration): PublicRegistration {
    const publicRegistration: Partial<Registration> = { ...registration };
    delete publicRegistration.passwordHash;
    return publicRegistration as PublicRegistration;
  }
}
