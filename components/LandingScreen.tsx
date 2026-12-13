import type { ReactNode } from "react";
import Link from "next/link";

import ThemeToggle from "@/components/ThemeToggle";

export default function LandingScreen() {
  return (
    <div className="flex-1 text-zinc-900">
      <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
        <div className="mb-10 flex items-start justify-between gap-3">
          <div className="max-w-xl">
            <p className="edu-kicker">SmartQA Sort</p>
            <h1 className="mt-2 font-serif text-3xl tracking-tight text-zinc-900 sm:text-4xl">
              Fair matching for lectures, vivas, and oral exams
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base">
              Lecturers run verified random selection. Students sign in with a student number to check their own
              progression.
            </p>
          </div>
          <ThemeToggle />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <RoleCard
            href="/login"
            kicker="Staff"
            title="Admin Login"
            description="Open the matching dashboard, load a roster, and run a session."
            icon={<StaffIcon />}
          />
          <RoleCard
            href="/student/login"
            kicker="Learner"
            title="Student Login"
            description="Sign in with your Student Number and password to view scores."
            icon={<LearnerIcon />}
          />
        </div>
      </main>
    </div>
  );
}

function RoleCard({
  href,
  kicker,
  title,
  description,
  icon,
}: {
  href: string;
  kicker: string;
  title: string;
  description: string;
  icon: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group edu-card flex min-h-44 flex-col p-6 transition hover:-translate-y-0.5 hover:border-[var(--edu-gold)]"
    >
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--edu-navy)] text-[var(--edu-gold-soft)]">
        {icon}
      </span>
      <p className="edu-kicker mt-4">{kicker}</p>
      <span className="mt-1 font-serif text-xl text-zinc-900">{title}</span>
      <span className="mt-2 text-sm leading-relaxed text-zinc-600">{description}</span>
      <span className="mt-auto pt-4 text-sm font-semibold text-[var(--edu-navy-mid)] group-hover:text-zinc-900">
        Continue →
      </span>
    </Link>
  );
}

function StaffIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M4 19V7l8-3 8 3v12" />
      <path d="M4 19h16M8 19V11h8v8" />
    </svg>
  );
}

function LearnerIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M12 3 3 8l9 5 9-5-9-5Z" />
      <path d="M7 10.5V16c0 .8 2.2 3 5 3s5-2.2 5-3v-5.5" />
    </svg>
  );
}
