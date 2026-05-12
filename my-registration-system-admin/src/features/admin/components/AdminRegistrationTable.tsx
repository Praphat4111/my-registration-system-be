"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ApiUnauthorizedError,
  AdminRegistrationSummary,
  getAdminRegistrations,
} from "@/shared/api/admin";
import { clearAdminToken, getAdminToken } from "@/shared/auth/admin-token";

export function AdminRegistrationTable() {
  const router = useRouter();
  const [registrations, setRegistrations] = useState<
    AdminRegistrationSummary[]
  >([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = getAdminToken();

    if (!token) {
      router.replace("/admin/login");
      return;
    }

    const adminToken = token;

    async function loadRegistrations() {
      try {
        setIsLoading(true);
        setError("");
        setRegistrations(await getAdminRegistrations(adminToken));
      } catch (caught) {
        if (caught instanceof ApiUnauthorizedError) {
          clearAdminToken();
          router.replace("/admin/login");
          return;
        }

        setError(
          caught instanceof Error
            ? caught.message
            : "Unable to load registrations.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadRegistrations();
  }, [router]);

  function handleLogout() {
    clearAdminToken();
    router.replace("/admin/login");
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-950 sm:px-6">
      <section className="mx-auto flex max-w-7xl flex-col gap-5">
        <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
              Admin portal
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-normal">
              Registrations
            </h1>
          </div>
          <button
            className="inline-flex min-h-10 items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-100"
            onClick={handleLogout}
            type="button"
          >
            Sign out
          </button>
        </header>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          {isLoading ? (
            <StateMessage title="Loading registrations" />
          ) : error ? (
            <StateMessage tone="error" title={error} />
          ) : registrations.length === 0 ? (
            <StateMessage title="No registrations found" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] border-collapse text-left text-sm">
                <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600">
                  <tr>
                    <Th>Reference</Th>
                    <Th>Full name</Th>
                    <Th>Email</Th>
                    <Th>Phone</Th>
                    <Th>Organization</Th>
                    <Th>Created</Th>
                    <Th>Action</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {registrations.map((registration) => (
                    <tr className="hover:bg-slate-50" key={registration.id}>
                      <Td mono>{registration.referenceCode}</Td>
                      <Td>{registration.fullName}</Td>
                      <Td>{registration.email}</Td>
                      <Td>{registration.phone}</Td>
                      <Td>{registration.organization}</Td>
                      <Td>{formatDate(registration.createdAt)}</Td>
                      <Td>
                        <Link
                          className="font-medium text-slate-950 underline underline-offset-4 hover:text-slate-600"
                          href={`/admin/registrations/${registration.id}`}
                        >
                          View detail
                        </Link>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function StateMessage({
  title,
  tone = "neutral",
}: {
  title: string;
  tone?: "neutral" | "error";
}) {
  return (
    <div
      className={`px-5 py-8 text-sm ${
        tone === "error" ? "text-red-700" : "text-slate-600"
      }`}
    >
      {title}
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-4 py-3 font-semibold">{children}</th>;
}

function Td({
  children,
  mono = false,
}: {
  children: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <td
      className={`px-4 py-3 align-top text-slate-800 ${
        mono ? "font-mono text-xs" : ""
      }`}
    >
      {children || "-"}
    </td>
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
