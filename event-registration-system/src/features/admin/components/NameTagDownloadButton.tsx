"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiUnauthorizedError, downloadNameTagPdf } from "@/shared/api/admin";
import { clearAdminToken, getAdminToken } from "@/shared/auth/admin-token";

export function NameTagDownloadButton({
  registrationId,
}: {
  registrationId: string;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);

  async function handleDownload() {
    const token = getAdminToken();

    if (!token) {
      router.replace("/admin/login");
      return;
    }

    try {
      setError("");
      setIsDownloading(true);
      const { blob, filename } = await downloadNameTagPdf(
        registrationId,
        token,
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.rel = "noopener";
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (caught) {
      if (caught instanceof ApiUnauthorizedError) {
        clearAdminToken();
        router.replace("/admin/login");
        return;
      }

      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to download name tag.",
      );
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <button
        className="inline-flex min-h-10 items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        disabled={isDownloading}
        onClick={handleDownload}
        type="button"
      >
        {isDownloading ? "Downloading..." : "Download PDF name tag"}
      </button>
      {error ? <p className="max-w-xs text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
