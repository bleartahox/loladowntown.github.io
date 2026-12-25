import type { ReactNode } from "react";

/* Small, server-rendered building blocks for the staff dashboard.
 * Plain forms + server actions: works on any phone, no client JS needed. */

export function PageTitle({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-transparent pb-5">
      <div>
        <h1 className="font-serif text-[40px] leading-none md:text-[52px]">{title}</h1>
        {children && <p className="mt-3 max-w-[70ch] text-[15px] text-ink/70">{children}</p>}
      </div>
      {action}
    </div>
  );
}

export function Flash({ ok, error }: { ok?: string; error?: string }) {
  if (!ok && !error) return null;
  return (
    <p role={error ? "alert" : "status"} className={`mb-6 border-l-4 px-4 py-3 text-[15px] font-semibold ${error ? "border-[#b3261e] bg-[#fbe9e7] text-[#5c0f0b]" : "border-lola bg-[#fff6d1] text-ink"}`}>
      {error ?? ok}
    </p>
  );
}

export function Section({ id, title, description, children }: { id?: string; title: string; description?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-b border-transparent py-10 first:pt-0">
      <h2 className="text-[13px] font-bold uppercase tracking-[0.16em]">{title}</h2>
      {description && <p className="mt-2 max-w-[70ch] text-[14px] text-ink/65">{description}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function AField({ label, hint, children, wide }: { label: string; hint?: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`grid content-start gap-1.5 ${wide ? "md:col-span-2" : ""}`}>
      <span className="text-[12px] font-bold uppercase tracking-[0.12em]">{label}</span>
      {children}
      {hint && <span className="text-[13px] text-ink/60">{hint}</span>}
    </label>
  );
}

export const inputCls = "w-full min-h-11 border border-ink/35 bg-white px-3 py-2 text-[16px] focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-lola";

export function Check({ name, label, defaultChecked, hint }: { name: string; label: string; defaultChecked?: boolean; hint?: string }) {
  return (
    <label className="flex items-start gap-3 py-1 text-[15px]">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 h-5 w-5 shrink-0 accent-[#151513]" />
      <span>
        {label}
        {hint && <span className="block text-[13px] text-ink/60">{hint}</span>}
      </span>
    </label>
  );
}

export function Btn({ children, variant = "primary", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" }) {
  const v =
    variant === "primary"
      ? "bg-lola text-ink border-lola hover:bg-ink hover:text-lola hover:border-ink"
      : variant === "danger"
        ? "bg-transparent text-[#8c1d18] border-[#8c1d18] hover:bg-[#8c1d18] hover:text-white"
        : "bg-transparent text-ink border-ink hover:bg-ink hover:text-paper";
  return (
    <button {...rest} className={`inline-flex min-h-10 items-center gap-2 border px-4 py-2 text-[14px] font-bold transition-colors duration-200 ${v} ${rest.className ?? ""}`}>
      {children}
    </button>
  );
}

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "yellow" | "green" | "red" | "blue" }) {
  const t = {
    neutral: "bg-ink/8 text-ink",
    yellow: "bg-lola text-ink",
    green: "bg-[#dfe8d2] text-[#2f3d1c]",
    red: "bg-[#fbe0dc] text-[#7a1a12]",
    blue: "bg-[#dde4ff] text-[#1a2f99]",
  }[tone];
  return <span className={`inline-block px-2 py-0.5 text-[12px] font-bold uppercase tracking-[0.08em] ${t}`}>{children}</span>;
}

export const statusTone = (s: string) =>
  (({ pending: "yellow", confirmed: "green", declined: "red", cancelled: "red", completed: "blue", no_show: "neutral" }) as const)[s as "pending"] ?? "neutral";

export function Empty({ children }: { children: ReactNode }) {
  return <p className="border border-dashed border-ink/30 px-6 py-10 text-center text-ink/65">{children}</p>;
}
