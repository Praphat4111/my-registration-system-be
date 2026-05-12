import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10 text-slate-950">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
            Event registration admin
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-normal">
            Registration staff console
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
            Review attendee submissions, inspect uploaded document metadata, and
            download PDF name tags.
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            className="inline-flex min-h-10 items-center rounded-md bg-slate-950 px-4 text-sm font-medium text-white hover:bg-slate-800"
            href="/admin/login"
          >
            Admin login
          </Link>
          <Link
            className="inline-flex min-h-10 items-center rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-800 hover:bg-white"
            href="/admin/registrations"
          >
            Registrations
          </Link>
        </div>
      </div>
    </main>
  );
}
