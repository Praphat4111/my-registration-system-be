import { mkdir, readFile, rename, unlink, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import type {
  PublicRegistration,
  Registration,
  RegistrationDocument,
  RegistrationFields,
  StoreData,
} from "./types";

const DEFAULT_DATA_DIR = "data";
const DEFAULT_UPLOAD_DIR = "uploads";

function dataDir() {
  return process.env.DATA_DIR
    ? path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.DATA_DIR)
    : path.join(process.cwd(), DEFAULT_DATA_DIR);
}

function uploadDir() {
  return process.env.UPLOAD_DIR
    ? path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.UPLOAD_DIR)
    : path.join(process.cwd(), DEFAULT_UPLOAD_DIR);
}

function dataFile() {
  return path.join(dataDir(), "registrations.json");
}

export async function ensureStorage() {
  await mkdir(dataDir(), { recursive: true });
  await mkdir(uploadDir(), { recursive: true });

  try {
    await readFile(dataFile(), "utf8");
  } catch {
    await writeStore({ registrations: [] });
  }
}

export async function readStore(): Promise<StoreData> {
  await ensureStorage();
  const content = await readFile(dataFile(), "utf8");
  const parsed = JSON.parse(content) as Partial<StoreData>;

  return {
    registrations: Array.isArray(parsed.registrations) ? parsed.registrations : [],
  };
}

export async function writeStore(data: StoreData) {
  await mkdir(dataDir(), { recursive: true });
  const target = dataFile();
  const temp = `${target}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temp, JSON.stringify(data, null, 2));
  await rename(temp, target);
}

export function toPublicRegistration(registration: Registration): PublicRegistration {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...safeRegistration } = registration;
  return safeRegistration;
}

export function validateRegistrationFields(fields: RegistrationFields, password?: string) {
  const missing: string[] = requiredFieldNames.filter((field) => !fields[field]?.trim());

  if (password !== undefined && password.length < 8) {
    missing.push("password");
  }

  return missing;
}

export async function saveUploadedFiles(
  registrationId: string,
  files: File[],
): Promise<RegistrationDocument[]> {
  await mkdir(uploadDir(), { recursive: true });

  return Promise.all(
    files.map(async (file) => {
      const id = randomUUID();
      const extension = path.extname(file.name).slice(0, 16);
      const storedName = `${registrationId}-${id}${extension}`;
      const absolutePath = path.join(uploadDir(), storedName);
      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(absolutePath, buffer);

      return {
        id,
        registrationId,
        originalName: file.name,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
        storedName,
        path: path.relative(process.cwd(), absolutePath),
        createdAt: new Date().toISOString(),
      };
    }),
  );
}

export async function removeStoredDocument(document: RegistrationDocument) {
  try {
    await unlink(path.resolve(process.cwd(), document.path));
  } catch {
    // Missing files should not block metadata cleanup.
  }
}

export function readRegistrationFields(formData: FormData): RegistrationFields {
  return {
    fullName: stringValue(formData, "fullName"),
    email: stringValue(formData, "email"),
    phone: stringValue(formData, "phone"),
    organization: stringValue(formData, "organization"),
    jobTitle: stringValue(formData, "jobTitle"),
    ticketType: stringValue(formData, "ticketType"),
    dietaryRequirement: stringValue(formData, "dietaryRequirement"),
    emergencyContactName: stringValue(formData, "emergencyContactName"),
    emergencyContactPhone: stringValue(formData, "emergencyContactPhone"),
  };
}

export function readJsonRegistrationFields(body: unknown): RegistrationFields {
  const source = (body ?? {}) as Partial<Record<keyof RegistrationFields, string>>;
  return {
    fullName: source.fullName || "",
    email: source.email || "",
    phone: source.phone || "",
    organization: source.organization || "",
    jobTitle: source.jobTitle || "",
    ticketType: source.ticketType || "",
    dietaryRequirement: source.dietaryRequirement || "",
    emergencyContactName: source.emergencyContactName || "",
    emergencyContactPhone: source.emergencyContactPhone || "",
  };
}

export function readFiles(formData: FormData, key: string) {
  return formData.getAll(key).filter((value): value is File => value instanceof File);
}

export function generateReferenceCode(existingCodes: Set<string>) {
  let code = "";
  do {
    code = `REG-2026-${randomUUID().replaceAll("-", "").slice(0, 6).toUpperCase()}`;
  } while (existingCodes.has(code));

  return code;
}

function stringValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

const requiredFieldNames: (keyof RegistrationFields)[] = [
  "fullName",
  "email",
  "phone",
  "organization",
  "jobTitle",
  "ticketType",
  "emergencyContactName",
  "emergencyContactPhone",
];
