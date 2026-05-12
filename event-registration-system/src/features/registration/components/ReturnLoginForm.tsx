"use client";

import { useState } from "react";
import {
  lookupRegistration,
  type Registration,
} from "@/shared/api/registration";

type ReturnLoginFormProps = {
  onLookupSuccess: (
    registration: Registration,
    token: string,
  ) => void;
};

export function ReturnLoginForm({ onLookupSuccess }: ReturnLoginFormProps) {
  const [referenceCode, setReferenceCode] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    password?: string;
    referenceCode?: string;
  }>({});
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const nextFieldErrors = {
      referenceCode: referenceCode.trim() ? undefined : "Reference code is required.",
      password: password.trim() ? undefined : "Password is required.",
    };
    setFieldErrors(nextFieldErrors);

    if (nextFieldErrors.referenceCode || nextFieldErrors.password) {
      setError("Reference code and password are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const credentials = {
        referenceCode: referenceCode.trim(),
        password,
      };
      const session = await lookupRegistration(credentials);
      onLookupSuccess(session.registration, session.token);
    } catch (lookupError) {
      setError(
        lookupError instanceof Error
          ? lookupError.message
          : "Invalid reference code or password.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      className="mx-auto w-full max-w-xl rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
      noValidate
      onSubmit={handleSubmit}
    >
      <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
        Returning attendee
      </p>
      <h1 className="mt-2 text-3xl font-semibold text-slate-950">
        Manage your registration
      </h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        Enter the reference code you received after registration and your
        password.
      </p>

      <div className="mt-6 space-y-5">
        <label className="block">
          <span className="text-sm font-medium text-slate-800">Reference code</span>
          <input
            aria-describedby={fieldErrors.referenceCode ? "reference-code-error" : undefined}
            aria-invalid={Boolean(fieldErrors.referenceCode)}
            className={`mt-1 h-11 w-full rounded-md border px-3 font-mono text-sm text-slate-950 outline-none transition focus:ring-2 ${
              fieldErrors.referenceCode
                ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                : "border-slate-300 focus:border-teal-600 focus:ring-teal-100"
            }`}
            name="referenceCode"
            required
            value={referenceCode}
            onChange={(event) => {
              setReferenceCode(event.target.value);
              setFieldErrors((current) => ({ ...current, referenceCode: undefined }));
            }}
          />
          {fieldErrors.referenceCode && (
            <span className="mt-1 block text-sm text-red-700" id="reference-code-error">
              {fieldErrors.referenceCode}
            </span>
          )}
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-800">Password</span>
          <input
            aria-describedby={fieldErrors.password ? "return-password-error" : undefined}
            aria-invalid={Boolean(fieldErrors.password)}
            className={`mt-1 h-11 w-full rounded-md border px-3 text-sm text-slate-950 outline-none transition focus:ring-2 ${
              fieldErrors.password
                ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                : "border-slate-300 focus:border-teal-600 focus:ring-teal-100"
            }`}
            name="password"
            required
            type="password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setFieldErrors((current) => ({ ...current, password: undefined }));
            }}
          />
          {fieldErrors.password && (
            <span className="mt-1 block text-sm text-red-700" id="return-password-error">
              {fieldErrors.password}
            </span>
          )}
        </label>
      </div>

      {error && (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-md bg-teal-700 px-5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? "Checking..." : "Find registration"}
      </button>
    </form>
  );
}
