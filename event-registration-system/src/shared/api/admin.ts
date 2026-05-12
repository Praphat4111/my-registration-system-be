const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "";

export type AdminLoginRequest = {
  username: string;
  password: string;
};

export type AdminLoginResponse = {
  token: string;
};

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

export type AdminRegistrationSummary = Pick<
  Registration,
  | "id"
  | "referenceCode"
  | "fullName"
  | "email"
  | "phone"
  | "organization"
  | "createdAt"
>;

export type AdminRegistrationDetail = Registration;

export type PdfDownload = {
  blob: Blob;
  filename: string;
};

export class ApiUnauthorizedError extends Error {
  constructor(message = "Session expired. Please sign in again.") {
    super(message);
    this.name = "ApiUnauthorizedError";
  }
}

export async function adminLogin(
  credentials: AdminLoginRequest,
): Promise<AdminLoginResponse> {
  return apiJson<AdminLoginResponse>("/admin/login", {
    body: JSON.stringify(credentials),
    headers: {
      "Content-Type": "application/json",
    },
    method: "POST",
  });
}

export async function getAdminRegistrations(
  token: string,
): Promise<AdminRegistrationSummary[]> {
  const registrations = await apiJson<Registration[]>("/admin/registrations", {
    headers: bearerHeaders(token),
  });

  return registrations.map(toRegistrationSummary);
}

export async function getAdminRegistration(
  id: string,
  token: string,
): Promise<AdminRegistrationDetail> {
  const registration = await apiJson<Registration>(
    `/admin/registrations/${encodeURIComponent(id)}`,
    {
      headers: bearerHeaders(token),
    },
  );

  return normalizeRegistration(registration);
}

export async function downloadNameTagPdf(
  id: string,
  token: string,
): Promise<PdfDownload> {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/registrations/${encodeURIComponent(id)}/tag.pdf`,
    {
      headers: bearerHeaders(token),
    },
  );

  if (!response.ok) {
    await throwApiError(response);
  }

  return {
    blob: await response.blob(),
    filename:
      readContentDispositionFilename(response.headers) ||
      `registration-${id}-name-tag.pdf`,
  };
}

async function apiJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/api${path}`, init);

  if (!response.ok) {
    await throwApiError(response);
  }

  return response.json() as Promise<T>;
}

async function throwApiError(response: Response): Promise<never> {
  const message = await readApiErrorMessage(response);

  if (response.status === 401 || response.status === 403) {
    throw new ApiUnauthorizedError(message);
  }

  throw new Error(message);
}

async function readApiErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as {
      message?: string | string[];
      error?: string;
    };

    if (Array.isArray(data.message)) {
      return data.message.join(", ");
    }

    return data.message || data.error || `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}

function bearerHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
  };
}

function toRegistrationSummary(
  registration: Registration,
): AdminRegistrationSummary {
  return {
    id: registration.id,
    referenceCode: registration.referenceCode,
    fullName: registration.fullName,
    email: registration.email,
    phone: registration.phone,
    organization: registration.organization,
    createdAt: registration.createdAt,
  };
}

function normalizeRegistration(registration: Registration): Registration {
  return {
    ...registration,
    documents: Array.isArray(registration.documents)
      ? registration.documents
      : [],
  };
}

function readContentDispositionFilename(headers: Headers): string | null {
  const contentDisposition = headers.get("content-disposition");

  if (!contentDisposition) {
    return null;
  }

  const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    return decodeURIComponent(utf8Match[1].trim());
  }

  const quotedMatch = contentDisposition.match(/filename="([^"]+)"/i);
  if (quotedMatch?.[1]) {
    return quotedMatch[1].trim();
  }

  const plainMatch = contentDisposition.match(/filename=([^;]+)/i);
  return plainMatch?.[1]?.trim() || null;
}
