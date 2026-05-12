const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:3001";

export type AdminLoginRequest = {
  username: string;
  password: string;
};

export type AdminLoginResponse = {
  token: string;
};

export type AdminRegistrationSummary = {
  id: string;
  referenceCode: string;
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  createdAt: string;
};

export type AdminDocumentMetadata = {
  id: string;
  registrationId: string;
  originalName: string;
  mimeType: string;
  size: number;
  storedName: string;
  path: string;
  createdAt: string;
};

export type AdminRegistrationDetail = AdminRegistrationSummary & {
  jobTitle: string;
  ticketType: string;
  dietaryRequirement?: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  updatedAt: string;
  documents: AdminDocumentMetadata[];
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
  return apiJson<AdminRegistrationSummary[]>("/admin/registrations", {
    headers: bearerHeaders(token),
  });
}

export async function getAdminRegistration(
  id: string,
  token: string,
): Promise<AdminRegistrationDetail> {
  return apiJson<AdminRegistrationDetail>(
    `/admin/registrations/${encodeURIComponent(id)}`,
    {
      headers: bearerHeaders(token),
    },
  );
}

export async function downloadNameTagPdf(
  id: string,
  token: string,
): Promise<Blob> {
  const response = await fetch(
    `${API_BASE_URL}/admin/registrations/${encodeURIComponent(id)}/tag.pdf`,
    {
      headers: bearerHeaders(token),
    },
  );

  if (!response.ok) {
    await throwApiError(response);
  }

  return response.blob();
}

async function apiJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, init);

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
