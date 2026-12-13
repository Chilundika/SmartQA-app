"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import ThemeToggle from "@/components/ThemeToggle";
import { clearStudentMustChangePassword, loadStudentProfile } from "@/lib/auth/student";
import { signOutSession } from "@/lib/auth/session";
import { logSupabaseError } from "@/lib/db/errors";
import { createClient } from "@/lib/supabase/client";

const inputClass =
  "min-h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm text-zinc-900 outline-none ring-[var(--edu-navy)] focus:ring-2";

const MIN_PASSWORD_LENGTH = 8;

export default function StudentChangePasswordScreen() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;
    supabase.auth.getUser().then(async ({ data, error: userError }) => {
      if (cancelled) return;
      if (userError) {
        logSupabaseError("student.changePassword getUser", userError);
        setError("Could not load your session. Sign in again.");
        return;
      }
      const userId = data.user?.id;
      if (!userId) {
        setError("Could not load your session. Sign in again.");
        return;
      }
      const profile = await loadStudentProfile(userId);
      if (cancelled) return;
      if (!profile.ok) {
        setError(profile.error);
        return;
      }
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const supabase = createClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      if (userError) logSupabaseError("student.changePassword getUser", userError);
      setSubmitting(false);
      setError("Your session expired. Sign in again.");
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      logSupabaseError("student.auth.updateUser", updateError);
      setSubmitting(false);
      setError(updateError.message || "Could not update password.");
      return;
    }

    const cleared = await clearStudentMustChangePassword();
    if (!cleared.ok) {
      setSubmitting(false);
      setError(cleared.error);
      return;
    }

    router.replace("/student");
    router.refresh();
  }

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    await signOutSession();
    router.replace("/");
    router.refresh();
  }

  return (
    <div className="flex-1 text-zinc-900">
      <main className="mx-auto w-full max-w-md px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <p className="edu-kicker">Student</p>
            <h1 className="mt-2 font-serif text-2xl tracking-tight sm:text-3xl">Create your new password</h1>
            <p className="mt-1 text-sm text-zinc-600">
              You must set a new password before opening your dashboard. This step cannot be skipped.
            </p>
          </div>
          <ThemeToggle />
        </div>

        <form onSubmit={handleSubmit} className="edu-card space-y-4 p-6">
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-zinc-700">New password</span>
            <input
              type="password"
              name="new-password"
              autoComplete="new-password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-zinc-700">Confirm password</span>
            <input
              type="password"
              name="confirm-password"
              autoComplete="new-password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={inputClass}
            />
          </label>
          {error && (
            <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting || !ready}
            aria-busy={submitting}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-zinc-900 px-4 text-sm font-semibold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300"
          >
            {submitting ? "Saving…" : "Save password"}
          </button>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            disabled={signingOut}
            className="inline-flex min-h-11 w-full items-center justify-center text-sm font-medium text-zinc-700 hover:underline disabled:text-zinc-400"
          >
            {signingOut ? "Signing out…" : "Log out"}
          </button>
        </form>
      </main>
    </div>
  );
}
