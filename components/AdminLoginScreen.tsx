"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { isSafeNextPath, loadAdminProfile, signOutAdmin } from "@/lib/auth/admin";
import { logSupabaseError } from "@/lib/db/errors";
import { createClient } from "@/lib/supabase/client";
import ThemeToggle from "@/components/ThemeToggle";

const inputClass =
  "min-h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm text-zinc-900 outline-none ring-[var(--edu-navy)] focus:ring-2";

export default function AdminLoginScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(
    searchParams.get("error") === "not_admin" ? "This account is not an admin." : null,
  );

  useEffect(() => {
    if (searchParams.get("error") !== "not_admin") return;
    void signOutAdmin();
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);

    const supabase = createClient();
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      logSupabaseError("auth.signInWithPassword", signInError);
      setSubmitting(false);
      setError("Email or password is incorrect.");
      return;
    }

    const userId = data.user?.id;
    if (!userId) {
      setSubmitting(false);
      setError("Sign-in did not return a user. Try again.");
      return;
    }

    const profile = await loadAdminProfile(userId);
    if (!profile.ok) {
      await signOutAdmin();
      setSubmitting(false);
      setError(profile.error);
      return;
    }

    if (profile.profile.mustChangePassword) {
      router.replace("/change-password");
      router.refresh();
      return;
    }

    const next = searchParams.get("next");
    router.replace(isSafeNextPath(next) ? next : "/");
    router.refresh();
  }

  return (
    <div className="flex-1 text-zinc-900">
      <main className="mx-auto w-full max-w-md px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <p className="edu-kicker">Admin</p>
            <h1 className="mt-2 font-serif text-2xl tracking-tight sm:text-3xl">Sign in</h1>
            <p className="mt-1 text-sm text-zinc-600">Use your admin email and password to open the matching dashboard.</p>
          </div>
          <ThemeToggle />
        </div>

        <form onSubmit={handleSubmit} className="edu-card space-y-4 p-6">
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-zinc-700">Email</span>
            <input
              type="email"
              name="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-zinc-700">Password</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
            disabled={submitting}
            aria-busy={submitting}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-zinc-900 px-4 text-sm font-semibold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300"
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 w-full items-center justify-center text-sm font-medium text-zinc-700 underline-offset-2 hover:underline"
          >
            Back to sign-in choices
          </Link>
        </form>
      </main>
    </div>
  );
}
