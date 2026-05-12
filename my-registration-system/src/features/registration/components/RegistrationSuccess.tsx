import Link from "next/link";

type RegistrationSuccessProps = {
  referenceCode: string;
  onRegisterAnother: () => void;
};

export function RegistrationSuccess({
  referenceCode,
  onRegisterAnother,
}: RegistrationSuccessProps) {
  return (
    <section className="mx-auto w-full max-w-2xl rounded-lg border border-emerald-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
        Registration submitted
      </p>
      <h1 className="mt-3 text-3xl font-semibold text-slate-950">
        Keep this reference code
      </h1>
      <div className="mt-5 rounded-lg border border-emerald-300 bg-emerald-50 px-5 py-4">
        <p className="text-sm text-emerald-900">Reference code</p>
        <p className="mt-1 break-all font-mono text-3xl font-bold text-emerald-950">
          {referenceCode}
        </p>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600">
        Use this code with your password to view or update your registration.
        Your password is not shown after submission.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          className="inline-flex h-11 items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
          href="/manage"
        >
          Manage registration
        </Link>
        <button
          className="inline-flex h-11 items-center justify-center rounded-md border border-slate-300 px-4 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
          type="button"
          onClick={onRegisterAnother}
        >
          Register another attendee
        </button>
      </div>
    </section>
  );
}
