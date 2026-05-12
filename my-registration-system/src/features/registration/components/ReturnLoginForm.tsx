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
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!referenceCode.trim() || !password.trim()) {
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
            className="mt-1 h-11 w-full rounded-md border border-slate-300 px-3 font-mono text-sm text-slate-950 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            name="referenceCode"
            required
            value={referenceCode}
            onChange={(event) => setReferenceCode(event.target.value)}
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-800">Password</span>
          <input
            className="mt-1 h-11 w-full rounded-md border border-slate-300 px-3 text-sm text-slate-950 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            name="password"
            required
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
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
