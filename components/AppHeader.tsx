import Image from "next/image";
import Link from "next/link";
import AdminAccountMenu from "@/components/AdminAccountMenu";
import StudentAccountMenu from "@/components/StudentAccountMenu";
import logo from "@/images/logo.jpeg";

export default function AppHeader() {
  return (
    <header className="app-chrome print:hidden relative bg-[var(--edu-navy)] text-[var(--edu-on-navy)]">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-2.5 sm:px-6 sm:py-3">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 sm:gap-3" aria-label="SmartQA Sort home">
          <span className="inline-flex rounded-xl bg-[#fffdf8] p-1 shadow-sm">
            <Image
              src={logo}
              alt="SmartQA Sort"
              width={80}
              height={83}
              sizes="(max-width: 640px) 40px, 72px"
              className="h-9 w-auto rounded-lg sm:h-14"
              priority
            />
          </span>
          <span className="leading-tight">
            <span className="block font-serif text-lg tracking-tight text-[var(--edu-on-navy)] sm:text-xl">
              SmartQA Sort
            </span>
            <span className="block text-[11px] text-[var(--edu-gold-soft)] sm:text-xs">Campus matching for oral exams</span>
          </span>
        </Link>
        <div className="ml-auto">
          <AdminAccountMenu />
          <StudentAccountMenu />
        </div>
      </div>
      <div className="h-1 bg-gradient-to-r from-[var(--edu-gold)] via-[var(--edu-gold-soft)] to-[var(--edu-gold)]" />
    </header>
  );
}
