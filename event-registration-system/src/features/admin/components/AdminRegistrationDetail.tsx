"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ApiUnauthorizedError,
  AdminRegistrationDetail as AdminRegistrationDetailType,
  getAdminRegistration,
} from "@/shared/api/admin";
import { clearAdminToken, getAdminToken } from "@/shared/auth/admin-token";
import { NameTagDownloadButton } from "./NameTagDownloadButton";

const attendeeFields: Array<{
  key: keyof AdminRegistrationDetailType;
  label: string;
}> = [
  { key: "referenceCode", label: "Reference code" },
  { key: "fullName", label: "Full name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "organization", label: "Organization" },
  { key: "jobTitle", label: "Job title or role" },
  { key: "ticketType", label: "Event ticket type" },
  { key: "dietaryRequirement", label: "Dietary requirement" },
  { key: "emergencyContactName", label: "Emergency contact name" },
  { key: "emergencyContactPhone", label: "Emergency contact phone" },
];

export function AdminRegistrationDetail({
  registrationId,
}: {
  registrationId: string;
}) {
  const router = useRouter();
  const [registration, setRegistration] =
    useState<AdminRegistrationDetailType | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = getAdminToken();

    if (!token) {
      router.replace("/admin/login");
      return;
    }

    const adminToken = token;

    async function loadRegistration() {
      try {
        setIsLoading(true);
        setError("");
        setRegistration(await getAdminRegistration(registrationId, adminToken));
      } catch (caught) {
        if (caught instanceof ApiUnauthorizedError) {
          clearAdminToken();
          router.replace("/admin/login");
          return;
        }

        setError(
          caught instanceof Error
            ? caught.message
            : "Unable to load registration detail.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadRegistration();
  }, [registrationId, router]);

  const timestamps = useMemo(() => {
    if (!registration) {
      return [];
    }

    return [
      ["Created", registration.createdAt],
      ["Updated", registration.updatedAt],
    ];
  }, [registration]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-950 sm:px-6">
      <section className="mx-auto flex max-w-5xl flex-col gap-5">
        <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <Link
              className="text-sm font-medium text-slate-600 underline underline-offset-4 hover:text-slate-950"
              href="/admin/registrations"
            >
              Back to registrations
            </Link>
            <h1 className="mt-2 text-2xl font-semibold tracking-normal">
              Registration detail
            </h1>
          </div>

          {registration ? (
            <NameTagDownloadButton registrationId={registration.id} />
          ) : null}
        </header>

        {isLoading ? (
          <Panel>Loading registration detail</Panel>
        ) : error ? (
          <Panel tone="error">{error}</Panel>
        ) : registration ? (
          <>
            <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-semibold">Attendee fields</h2>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                {attendeeFields.map((field) => (
                  <InfoItem
                    key={field.key}
                    label={field.label}
                    value={registration[field.key]}
                  />
                ))}
              </dl>
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-semibold">Document metadata</h2>
              {registration.documents.length === 0 ? (
                <p className="mt-4 text-sm text-slate-600">
                  No documents uploaded.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="py-2 pr-4 font-semibold">
                          Original name
                        </th>
                        <th className="py-2 pr-4 font-semibold">MIME type</th>
                        <th className="py-2 pr-4 font-semibold">Size</th>
                        <th className="py-2 pr-4 font-semibold">Stored name</th>
                        <th className="py-2 pr-4 font-semibold">Created</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {registration.documents.map((document) => (
                        <tr key={document.id}>
                          <td className="py-3 pr-4">{document.originalName}</td>
                          <td className="py-3 pr-4">{document.mimeType}</td>
                          <td className="py-3 pr-4">
                            {formatFileSize(document.size)}
                          </td>
                          <td className="py-3 pr-4 font-mono text-xs">
                            {document.storedName}
                          </td>
                          <td className="py-3 pr-4">
                            {formatDate(document.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-semibold">Timestamps</h2>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                {timestamps.map(([label, value]) => (
                  <InfoItem key={label} label={label} value={formatDate(value)} />
                ))}
              </dl>
            </section>
          </>
        ) : (
          <Panel>Registration not found.</Panel>
        )}
      </section>
    </main>
  );
}

function InfoItem({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm text-slate-900">
        {String(value || "-")}
      </dd>
    </div>
  );
}

function Panel({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "error";
}) {
  return (
    <div
      className={`rounded-lg border border-slate-200 bg-white p-5 text-sm shadow-sm ${
        tone === "error" ? "text-red-700" : "text-slate-600"
      }`}
    >
      {children}
    </div>
  );
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value || "-";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatFileSize(size: number) {
  if (!Number.isFinite(size)) {
    return "-";
  }

  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}
