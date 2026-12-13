"use client";

import { useState } from "react";

import {
  formatStudentAccountSync,
  requestStudentAccountSync,
  type StudentAccountSyncResponse,
} from "@/lib/auth/syncStudentAccounts";

export default function SyncStudentAccountsButton() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<StudentAccountSyncResponse | null>(null);

  async function handleSync() {
    if (busy) return;
    setBusy(true);
    setResult(null);
    try {
      const next = await requestStudentAccountSync();
      setResult(next);
    } catch (err) {
      setResult({
        ok: false,
        error: err instanceof Error ? err.message : "Could not sync student accounts.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex max-w-full flex-col items-end gap-1">
      <button
        type="button"
        onClick={() => void handleSync()}
        disabled={busy}
        className="inline-flex min-h-11 items-center rounded-xl border border-white/25 bg-white/10 px-3 text-sm font-medium text-[var(--edu-on-navy)] hover:bg-white/15 disabled:text-white/40"
      >
        {busy ? "Syncing…" : "Sync student accounts"}
      </button>
      {result && (
        <p
          role={result.ok && result.failed.length === 0 ? undefined : "alert"}
          className={`max-w-xs text-right text-xs ${
            result.ok && result.failed.length === 0 ? "text-[var(--edu-gold-soft)]" : "text-red-200"
          }`}
        >
          {result.ok
            ? formatStudentAccountSync(result)
            : result.error}
        </p>
      )}
    </div>
  );
}
