export interface DocumentMetadata {
  id: string;
  registrationId: string;
  originalName: string;
  mimeType: string;
  size: number;
  storedName: string;
  path: string;
  createdAt: string;
}

export interface Registration {
  id: string;
  referenceCode: string;
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  jobTitle: string;
  ticketType: string;
  dietaryRequirement: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
  documents: DocumentMetadata[];
}

export type PublicRegistration = Omit<Registration, 'passwordHash'>;

export interface RegistrationInput {
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  jobTitle: string;
  ticketType: string;
  dietaryRequirement: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  password: string;
}

export type RegistrationUpdate = Partial<Omit<RegistrationInput, 'password'>>;

export interface UploadedFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}
