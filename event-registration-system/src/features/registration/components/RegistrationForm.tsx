"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  createRegistration,
  type RegistrationFields,
} from "@/shared/api/registration";
import {
  formatFileSize,
  initialRegistrationFields,
  ticketTypes,
  validateRegistrationFields,
  validationSummary,
  type FieldErrors,
} from "./formFields";
import { RegistrationSuccess } from "./RegistrationSuccess";

export function RegistrationForm() {
  const [fields, setFields] = useState<RegistrationFields>(initialRegistrationFields);
  const [password, setPassword] = useState("");
  const [documents, setDocuments] = useState<File[]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [validationMessage, setValidationMessage] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [referenceCode, setReferenceCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedFileNames = useMemo(
    () => documents.map((document) => `${document.name} (${formatFileSize(document.size)})`),
    [documents],
  );

  if (referenceCode) {
    return (
      <RegistrationSuccess
        referenceCode={referenceCode}
        onRegisterAnother={() => {
          setFields(initialRegistrationFields);
          setPassword("");
          setDocuments([]);
          setReferenceCode("");
          setSubmitError("");
          setErrors({});
          setValidationMessage("");
        }}
      />
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateRegistrationFields(fields, password);
    setErrors(validationErrors);
    setValidationMessage(validationSummary(validationErrors));
    setSubmitError("");

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createRegistration({ ...fields, password, documents });
      setReferenceCode(result.referenceCode);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Registration failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      className="mx-auto w-full max-w-5xl rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
      noValidate
      onSubmit={handleSubmit}
    >
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
            Attendee registration
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-950">
            Register for the event
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Complete your attendee details and attach any supporting documents.
          </p>
        </div>
        <Link className="text-sm font-semibold text-teal-700 hover:text-teal-900" href="/manage">
          Already registered?
        </Link>
      </div>

      {validationMessage && (
        <div
          className="mt-5 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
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

      <div className="mt-6 grid gap-5 md:grid-cols-2">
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
          error={errors.password}
          label="Password"
          name="password"
          required
          type="password"
          value={password}
          onChange={(_, value) => setPassword(value)}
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

      <div className="mt-6 rounded-lg border border-dashed border-slate-300 p-4">
        <label className="block">
          <span className="text-sm font-medium text-slate-800">Supporting documents</span>
          <input
            className="mt-2 block w-full text-sm text-slate-700 file:mr-4 file:rounded-md file:border-0 file:bg-slate-950 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-slate-800"
            multiple
            name="documents"
            type="file"
            onChange={(event) => setDocuments(Array.from(event.target.files ?? []))}
          />
        </label>
        {selectedFileNames.length > 0 && (
          <ul className="mt-3 space-y-1 text-sm text-slate-700">
            {selectedFileNames.map((fileName) => (
              <li key={fileName}>{fileName}</li>
            ))}
          </ul>
        )}
      </div>

      {submitError && (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {submitError}
        </p>
      )}

      <div className="mt-7 flex justify-end">
        <button
          className="inline-flex h-11 min-w-40 items-center justify-center rounded-md bg-teal-700 px-5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Submitting..." : "Submit registration"}
        </button>
      </div>
    </form>
  );

  function setField(name: keyof RegistrationFields, value: string) {
    setFields((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setValidationMessage("");
  }
}

type TextFieldProps<Name extends keyof RegistrationFields | "password"> = {
  error?: string;
  label: string;
  name: Name;
  required?: boolean;
  type?: string;
  value: string;
  onChange: (name: Name, value: string) => void;
};

function TextField<Name extends keyof RegistrationFields | "password">({
  error,
  label,
  name,
  required,
  type = "text",
  value,
  onChange,
}: TextFieldProps<Name>) {
  const inputId = `registration-${name}`;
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
