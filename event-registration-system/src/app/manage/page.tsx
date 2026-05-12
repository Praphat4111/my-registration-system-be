"use client";

import Link from "next/link";
import { useState } from "react";
import { EditRegistrationForm } from "@/features/registration/components/EditRegistrationForm";
import { ReturnLoginForm } from "@/features/registration/components/ReturnLoginForm";
import type { Registration } from "@/shared/api/registration";

export default function ManageRegistrationPage() {
  const [registration, setRegistration] = useState<Registration | null>(null);
  const [token, setToken] = useState("");

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 text-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto mb-6 flex w-full max-w-5xl justify-start">
        <Link className="text-sm font-semibold text-teal-700 hover:text-teal-900" href="/">
          New registration
        </Link>
      </div>

      {registration && token ? (
        <EditRegistrationForm
          initialRegistration={registration}
          token={token}
          onSignOut={() => {
            setRegistration(null);
            setToken("");
          }}
        />
      ) : (
        <ReturnLoginForm
          onLookupSuccess={(foundRegistration, accessToken) => {
            setRegistration(foundRegistration);
            setToken(accessToken);
          }}
        />
      )}
    </main>
  );
}
