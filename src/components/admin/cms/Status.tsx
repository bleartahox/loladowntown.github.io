import Link from "next/link";
import { Pill } from "@/components/admin/ui";
import type { SectionStatus } from "@/lib/cms/admin";

export function StatusPill({ status }: { status?: SectionStatus }) {
  if (!status) return null;
  if (status.hasDraft) return <Pill tone="yellow">draft</Pill>;
  if (status.publishedVersion) return <Pill tone="green">live v{status.publishedVersion}</Pill>;
  return <Pill>original</Pill>;
}

/** Home / Hero Section */
export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-[13px] font-semibold text-ink/60">
      <ol className="flex flex-wrap items-center gap-2">
        <li>
          <Link href="/admin" className="hover:text-ink hover:underline">
            Dashboard
          </Link>
        </li>
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-2">
            <span aria-hidden="true">/</span>
            {it.href ? (
              <Link href={it.href} className="hover:text-ink hover:underline">
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
