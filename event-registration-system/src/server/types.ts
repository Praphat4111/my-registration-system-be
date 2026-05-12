export type RegistrationDocument = {
  id: string;
  registrationId: string;
  originalName: string;
  mimeType: string;
  size: number;
  storedName: string;
  path: string;
  createdAt: string;
};

export type Registration = {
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
  documents: RegistrationDocument[];
  createdAt: string;
  updatedAt: string;
};

export type PublicRegistration = Omit<Registration, "passwordHash">;

export type RegistrationFields = Pick<
  Registration,
  | "fullName"
  | "email"
  | "phone"
  | "organization"
  | "jobTitle"
  | "ticketType"
  | "dietaryRequirement"
  | "emergencyContactName"
  | "emergencyContactPhone"
>;

export type StoreData = {
  registrations: Registration[];
};

