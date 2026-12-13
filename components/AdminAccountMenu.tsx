"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { signOutAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/client";
import SyncStudentAccountsButton from "@/components/SyncStudentAccountsButton";

export default function AdminAccountMenu() {
  const pathname = usePathname();
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const hide =
    pathname === "/login" ||
    pathname === "/student/login" ||
    pathname.startsWith("/student") ||
    /\/session\/[^/]+\/public\/?$/.test(pathname);

  useEffect(() => {
    if (hide) return;
    const supabase = createClient();
    let cancelled = false;
    supabase.auth.getUser().then(({ data }) => {
      if (!cancelled) setEmail(data.user?.email ?? null);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null);
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, [hide]);

  if (hide || !email) return null;

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    await signOutAdmin();
    router.replace("/");
    router.refresh();
  }

  return (
    <div className="flex max-w-full flex-wrap items-center justify-end gap-2">
      <p className="hidden truncate text-xs text-[var(--edu-gold-soft)] sm:block" title={email}>
        {email}
      </p>
      <Link
        href="/change-password"
        className="inline-flex min-h-11 items-center rounded-xl border border-white/25 bg-white/10 px-3 text-sm font-medium text-[var(--edu-on-navy)] hover:bg-white/15"
      >
        Change password
      </Link>
      <SyncStudentAccountsButton />
      <button
        type="button"
        onClick={handleSignOut}
        disabled={signingOut}
        className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-[var(--edu-on-navy)] hover:bg-white/10 disabled:text-white/40"
      >
        {signingOut ? "Signing out…" : "Log out"}
      </button>
    </div>
  );
}
