"use client";

import { useRef, useState } from "react";
import {
  addRegistrationDocuments,
  deleteRegistrationDocument,
  replaceRegistrationDocument,
  type Registration,
  type RegistrationDocument,
} from "@/shared/api/registration";
import { formatFileSize } from "./formFields";

type DocumentListProps = {
  registration: Registration;
  token: string;
  onRegistrationChange: (registration: Registration) => void;
};

export function DocumentList({
  registration,
  token,
  onRegistrationChange,
}: DocumentListProps) {
  const addInputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pendingAction, setPendingAction] = useState("");

  async function addDocuments(files: FileList | null) {
    const documents = Array.from(files ?? []);
    if (documents.length === 0) {
      return;
    }

    setPendingAction("add");
    setError("");
    setMessage("");
    try {
      const updated = await addRegistrationDocuments(
        registration.id,
        documents,
        token,
      );
      onRegistrationChange(updated);
      setMessage("Documents added.");
      if (addInputRef.current) {
        addInputRef.current.value = "";
      }
    } catch (addError) {
      setError(addError instanceof Error ? addError.message : "Unable to add documents.");
    } finally {
      setPendingAction("");
    }
  }

  async function replaceDocument(document: RegistrationDocument, file: File | undefined) {
    if (!file) {
      return;
    }

    setPendingAction(`replace-${document.id}`);
    setError("");
    setMessage("");
    try {
      const updated = await replaceRegistrationDocument(
        registration.id,
        document.id,
        file,
        token,
      );
      onRegistrationChange(updated);
      setMessage(`${document.originalName} replaced.`);
    } catch (replaceError) {
      setError(
        replaceError instanceof Error
          ? replaceError.message
          : "Unable to replace document.",
      );
    } finally {
      setPendingAction("");
    }
  }

  async function deleteDocument(document: RegistrationDocument) {
    setPendingAction(`delete-${document.id}`);
    setError("");
    setMessage("");
    try {
      const updated = await deleteRegistrationDocument(
        registration.id,
        document.id,
        token,
      );
      onRegistrationChange(updated);
      setMessage(`${document.originalName} deleted.`);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Unable to delete document.");
    } finally {
      setPendingAction("");
    }
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Supporting documents</h2>
          <p className="text-sm text-slate-600">
            Add documents, replace an existing file, or remove files no longer needed.
          </p>
        </div>
        <label className="inline-flex h-10 cursor-pointer items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800">
          Add files
          <input
            ref={addInputRef}
            className="sr-only"
            multiple
            type="file"
            onChange={(event) => addDocuments(event.target.files)}
          />
        </label>
      </div>

      <div className="mt-4 space-y-3">
        {registration.documents.length === 0 ? (
          <p className="rounded-md border border-dashed border-slate-300 bg-white px-3 py-4 text-sm text-slate-600">
            No documents uploaded.
          </p>
        ) : (
          registration.documents.map((document) => (
            <div
              className="grid gap-3 rounded-md border border-slate-200 bg-white p-3 md:grid-cols-[1fr_auto_auto]"
              key={document.id}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-950">
                  {document.originalName}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {document.mimeType || "File"} - {formatFileSize(document.size)}
                </p>
              </div>
              <label className="inline-flex h-9 cursor-pointer items-center justify-center rounded-md border border-slate-300 px-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50">
                {pendingAction === `replace-${document.id}` ? "Replacing..." : "Replace"}
                <input
                  className="sr-only"
                  disabled={Boolean(pendingAction)}
                  type="file"
                  onChange={(event) => replaceDocument(document, event.target.files?.[0])}
                />
              </label>
              <button
                className="inline-flex h-9 items-center justify-center rounded-md border border-red-200 px-3 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:text-slate-400"
                disabled={Boolean(pendingAction)}
                type="button"
                onClick={() => deleteDocument(document)}
              >
                {pendingAction === `delete-${document.id}` ? "Deleting..." : "Delete"}
              </button>
            </div>
          ))
        )}
      </div>

      {pendingAction === "add" && (
        <p className="mt-3 text-sm text-slate-600">Uploading selected documents...</p>
      )}
      {message && <p className="mt-3 text-sm text-emerald-700">{message}</p>}
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
    </section>
  );
}
