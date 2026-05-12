const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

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
  dietaryRequirement?: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  documents: RegistrationDocument[];
  createdAt: string;
  updatedAt: string;
};

export type RegistrationFields = {
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  jobTitle: string;
  ticketType: string;
  dietaryRequirement: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
};

export type CreateRegistrationInput = RegistrationFields & {
  password: string;
  documents: File[];
};

export type RegistrationCredentials = {
  referenceCode: string;
  password: string;
};

export type RegistrationSession = {
  registration: Registration;
  token: string;
};

type ApiErrorBody = {
  message?: string | string[];
  error?: string;
};

async function parseApiError(response: Response): Promise<Error> {
  let body: ApiErrorBody | undefined;

  try {
    body = (await response.json()) as ApiErrorBody;
  } catch {
    return new Error(`Request failed with status ${response.status}`);
  }

  const message = Array.isArray(body.message)
    ? body.message.join(", ")
    : body.message;

  return new Error(message || body.error || `Request failed with status ${response.status}`);
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}/api${path}`, init);

  if (!response.ok) {
    throw await parseApiError(response);
  }

  return (await response.json()) as T;
}

function appendRegistrationFields(formData: FormData, fields: RegistrationFields) {
  Object.entries(fields).forEach(([key, value]) => {
    formData.append(key, value);
  });
}

export async function createRegistration(input: CreateRegistrationInput) {
  const formData = new FormData();
  appendRegistrationFields(formData, input);
  formData.append("password", input.password);
  input.documents.forEach((document) => {
    formData.append("documents", document);
  });

  return request<{ id: string; referenceCode: string }>("/registrations", {
    method: "POST",
    body: formData,
  });
}

export async function lookupRegistration(credentials: RegistrationCredentials) {
  return request<RegistrationSession>("/registrations/lookup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
}

export async function updateRegistration(
  registrationId: string,
  fields: RegistrationFields,
  token: string,
) {
  return request<Registration>(`/registrations/${registrationId}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(fields),
  });
}

export async function addRegistrationDocuments(
  registrationId: string,
  documents: File[],
  token: string,
) {
  const formData = new FormData();
  documents.forEach((document) => {
    formData.append("documents", document);
  });

  return request<Registration>(`/registrations/${registrationId}/documents`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
}

export async function replaceRegistrationDocument(
  registrationId: string,
  documentId: string,
  document: File,
  token: string,
) {
  const formData = new FormData();
  formData.append("document", document);

  return request<Registration>(`/registrations/${registrationId}/documents/${documentId}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
}

export async function deleteRegistrationDocument(
  registrationId: string,
  documentId: string,
  token: string,
) {
  return request<Registration>(`/registrations/${registrationId}/documents/${documentId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
}
