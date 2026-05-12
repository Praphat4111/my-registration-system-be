import type { RegistrationFields } from "@/shared/api/registration";

export const initialRegistrationFields: RegistrationFields = {
  fullName: "",
  email: "",
  phone: "",
  organization: "",
  jobTitle: "",
  ticketType: "General admission",
  dietaryRequirement: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
};

export const ticketTypes = [
  "General admission",
  "Workshop pass",
  "VIP pass",
  "Student pass",
];

export type FieldErrors = Partial<Record<keyof RegistrationFields | "password", string>>;

export function validateRegistrationFields(
  fields: RegistrationFields,
  password?: string,
): FieldErrors {
  const errors: FieldErrors = {};

  if (!fields.fullName.trim()) {
    errors.fullName = "Full name is required.";
  }

  if (!fields.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!fields.phone.trim()) {
    errors.phone = "Phone is required.";
  } else if (!/^[0-9+\-\s()]{8,20}$/.test(fields.phone)) {
    errors.phone = "Enter a valid phone number.";
  }

  if (!fields.organization.trim()) {
    errors.organization = "Organization is required.";
  }

  if (!fields.jobTitle.trim()) {
    errors.jobTitle = "Job title is required.";
  }

  if (!fields.emergencyContactName.trim()) {
    errors.emergencyContactName = "Emergency contact name is required.";
  }

  if (!fields.emergencyContactPhone.trim()) {
    errors.emergencyContactPhone = "Emergency contact phone is required.";
  } else if (!/^[0-9+\-\s()]{8,20}$/.test(fields.emergencyContactPhone)) {
    errors.emergencyContactPhone = "Enter a valid emergency contact phone.";
  }

  if (password !== undefined && !password.trim()) {
    errors.password = "Password is required.";
  } else if (password !== undefined && password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }

  return errors;
}

export function validationSummary(errors: FieldErrors) {
  const count = Object.values(errors).filter(Boolean).length;

  if (count === 0) {
    return "";
  }

  return count === 1
    ? "Please fix the highlighted field before submitting."
    : `Please fix the ${count} highlighted fields before submitting.`;
}

export function formatFileSize(size: number) {
  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}
