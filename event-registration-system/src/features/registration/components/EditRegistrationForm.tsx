"use client";

import { useState } from "react";
import {
  updateRegistration,
  type Registration,
  type RegistrationFields,
} from "@/shared/api/registration";
import {
  initialRegistrationFields,
  ticketTypes,
  validateRegistrationFields,
  validationSummary,
  type FieldErrors,
} from "./formFields";
import { DocumentList } from "./DocumentList";

type EditRegistrationFormProps = {
  initialRegistration: Registration;
  onSignOut: () => void;
  token: string;
};

export function EditRegistrationForm({
  initialRegistration,
  onSignOut,
  token,
}: EditRegistrationFormProps) {
  const [registration, setRegistration] = useState(initialRegistration);
  const [fields, setFields] = useState<RegistrationFields>(
    toRegistrationFields(initialRegistration),
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [validationMessage, setValidationMessage] = useState("");
  const [message, setMessage] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateRegistrationFields(fields);
    setErrors(validationErrors);
    setValidationMessage(validationSummary(validationErrors));
    setSubmitError("");
    setMessage("");

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await updateRegistration(registration.id, fields, token);
      const nextRegistration = normalizeUpdateResponse(updated, registration);
      setRegistration(nextRegistration);
      setFields(toRegistrationFields(nextRegistration));
      setMessage("Registration updated.");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to update registration.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
              Reference code
            </p>
            <h1 className="mt-1 break-all font-mono text-3xl font-bold text-slate-950">
              {registration.referenceCode}
            </h1>
          </div>
          <button
            className="inline-flex h-10 items-center justify-center rounded-md border border-slate-300 px-4 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            type="button"
            onClick={onSignOut}
          >
            Sign out
          </button>
        </div>

        <form className="mt-6" noValidate onSubmit={handleSubmit}>
          {validationMessage && (
            <div
              className="mb-5 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              role="alert"
            >
              <p className="font-semibold">{validationMessage}</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {Object.entries(errors).map(([field, error]) =>
                  error ? <li key={field}>{error}</li> : null,
                )}
              </ul>
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            <TextField
              error={errors.fullName}
              label="Full name"
              name="fullName"
              required
              value={fields.fullName}
              onChange={setField}
            />
            <TextField
              error={errors.email}
              label="Email"
              name="email"
              required
              type="email"
              value={fields.email}
              onChange={setField}
            />
            <TextField
              error={errors.phone}
              label="Phone"
              name="phone"
              required
              value={fields.phone}
              onChange={setField}
            />
            <TextField
              error={errors.organization}
              label="Organization"
              name="organization"
              required
              value={fields.organization}
              onChange={setField}
            />
            <TextField
              error={errors.jobTitle}
              label="Job title"
              name="jobTitle"
              required
              value={fields.jobTitle}
              onChange={setField}
            />
            <label className="block">
              <span className="text-sm font-medium text-slate-800">Ticket type</span>
              <select
                className="mt-1 h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                name="ticketType"
                value={fields.ticketType}
                onChange={(event) => setField("ticketType", event.target.value)}
              >
                {ticketTypes.map((ticketType) => (
                  <option key={ticketType} value={ticketType}>
                    {ticketType}
                  </option>
                ))}
              </select>
            </label>
            <TextField
              label="Dietary requirement"
              name="dietaryRequirement"
              value={fields.dietaryRequirement}
              onChange={setField}
            />
            <TextField
              error={errors.emergencyContactName}
              label="Emergency contact name"
              name="emergencyContactName"
              required
              value={fields.emergencyContactName}
              onChange={setField}
            />
            <TextField
              error={errors.emergencyContactPhone}
              label="Emergency contact phone"
              name="emergencyContactPhone"
              required
              value={fields.emergencyContactPhone}
              onChange={setField}
            />
          </div>

          {message && <p className="mt-4 text-sm text-emerald-700">{message}</p>}
          {submitError && <p className="mt-4 text-sm text-red-700">{submitError}</p>}

          <div className="mt-7 flex justify-end">
            <button
              className="inline-flex h-11 min-w-36 items-center justify-center rounded-md bg-teal-700 px-5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-400"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>

      <DocumentList
        registration={registration}
        token={token}
        onRegistrationChange={(updated) => {
          const nextRegistration = normalizeUpdateResponse(updated, registration);
          setRegistration(nextRegistration);
          setFields(toRegistrationFields(nextRegistration));
        }}
      />
    </div>
  );

  function setField(name: keyof RegistrationFields, value: string) {
    setFields((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setValidationMessage("");
  }
}

function toRegistrationFields(registration: Registration): RegistrationFields {
  return {
    ...initialRegistrationFields,
    fullName: registration.fullName ?? "",
    email: registration.email ?? "",
    phone: registration.phone ?? "",
    organization: registration.organization ?? "",
    jobTitle: registration.jobTitle ?? "",
    ticketType: registration.ticketType || initialRegistrationFields.ticketType,
    dietaryRequirement: registration.dietaryRequirement ?? "",
    emergencyContactName: registration.emergencyContactName ?? "",
    emergencyContactPhone: registration.emergencyContactPhone ?? "",
  };
}

function normalizeUpdateResponse(updated: Registration, current: Registration): Registration {
  return {
    ...current,
    ...updated,
    documents: updated.documents ?? current.documents,
  };
}

type TextFieldProps = {
  error?: string;
  label: string;
  name: keyof RegistrationFields;
  required?: boolean;
  type?: string;
  value: string;
  onChange: (name: keyof RegistrationFields, value: string) => void;
};

function TextField({
  error,
  label,
  name,
  required,
  type = "text",
  value,
  onChange,
}: TextFieldProps) {
  const inputId = `edit-registration-${name}`;
  const errorId = `${inputId}-error`;

  return (
    <div className="block">
      <label className="text-sm font-medium text-slate-800" htmlFor={inputId}>
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      <input
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        className={`mt-1 h-11 w-full rounded-md border px-3 text-sm text-slate-950 outline-none transition focus:ring-2 ${
          error
            ? "border-red-400 focus:border-red-500 focus:ring-red-100"
            : "border-slate-300 focus:border-teal-600 focus:ring-teal-100"
        }`}
        id={inputId}
        name={name}
        required={required}
        type={type}
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
      />
      {error && (
        <span className="mt-1 block text-sm text-red-700" id={errorId}>
          {error}
        </span>
      )}
    </div>
  );
}
