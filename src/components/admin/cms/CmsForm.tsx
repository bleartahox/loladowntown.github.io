"use client";

import { createContext, useActionState, useContext, useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { CmsState } from "@/app/admin/cms-actions";

type Action = (prev: CmsState, fd: FormData) => Promise<CmsState>;

const ErrorsContext = createContext<Record<string, string>>({});
/** Field errors from the last save, keyed by field name (t:key:lang, l:id, i:id…). */
export const useFieldErrors = () => useContext(ErrorsContext);

/**
 * The section editor form. Submitting does not reset the fields, so a
 * rejected save keeps everything that was typed. Buttons send their
 * `intent` (draft / preview / publish).
 */
export function CmsForm({ action, sectionId, children, footer }: { action: Action; sectionId: string; children: ReactNode; footer: ReactNode }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, setState] = useState<CmsState>({});
  const [pending, start] = useTransition();
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const intent = submitter?.value ?? "draft";
    if (intent === "publish" && !window.confirm("Publish this section? It goes live on the website right away.")) return;
    const fd = new FormData(e.currentTarget);
    fd.set("intent", intent);
    fd.set("section", sectionId);
    // Open the tab now (user gesture) so pop-up blockers allow it
    const previewTab = intent === "preview" ? window.open("about:blank", "_blank") : null;
    start(async () => {
      const result = await action({}, fd);
      setState(result);
      if (result.ok) {
        setDirty(false);
        formRef.current?.querySelectorAll<HTMLInputElement>('input[type="file"]').forEach((i) => (i.value = ""));
        router.refresh();
        if (result.previewUrl && previewTab) previewTab.location.href = result.previewUrl;
      } else {
        previewTab?.close();
        requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
      }
    });
  }

  return (
    <ErrorsContext.Provider value={state.errors ?? {}}>
      <form ref={formRef} onSubmit={onSubmit} onChange={() => setDirty(true)} noValidate className="grid gap-0" aria-busy={pending}>
        <StatusLine state={state} pending={pending} />
        {children}
        <div className="sticky bottom-0 z-10 -mx-5 mt-8 flex flex-wrap items-center gap-3 border-t border-transparent bg-paper/95 px-5 py-4 backdrop-blur md:-mx-12 md:px-12">
          {footer}
          <span className="ml-auto text-[13px] text-ink/60" aria-live="polite">
            {pending ? "Saving…" : dirty ? "Unsaved changes" : ""}
          </span>
        </div>
      </form>
    </ErrorsContext.Provider>
  );
}

function StatusLine({ state, pending }: { state: CmsState; pending: boolean }) {
  if (pending || !state.message) return null;
  return (
    <div role={state.ok ? "status" : "alert"} className={`mb-6 border-l-4 px-4 py-3 text-[15px] font-semibold ${state.ok ? "border-lola bg-[#fff6d1]" : "border-[#b3261e] bg-[#fbe9e7] text-[#5c0f0b]"}`}>
      {state.message}
      {state.errors && Object.keys(state.errors).length > 0 && (
        <span className="mt-1 block text-[13px] font-normal">
          {Object.keys(state.errors).length} field{Object.keys(state.errors).length === 1 ? "" : "s"} to check below.
        </span>
      )}
    </div>
  );
}

/** Small form for one-off actions (discard draft, restore version). */
export function ActionButton({
  action,
  fields,
  label,
  confirm,
  variant = "ghost",
}: {
  action: Action;
  fields: Record<string, string>;
  label: string;
  confirm?: string;
  variant?: "ghost" | "danger" | "link";
}) {
  const router = useRouter();
  const [state, run, pending] = useActionState(action, {});
  useEffect(() => {
    if (state.ok) router.refresh();
  }, [state, router]);
  const cls =
    variant === "link"
      ? "text-[13px] font-semibold underline"
      : variant === "danger"
        ? "inline-flex min-h-10 items-center border border-[#8c1d18] px-4 py-2 text-[14px] font-bold text-[#8c1d18] hover:bg-[#8c1d18] hover:text-white"
        : "inline-flex min-h-10 items-center border border-ink px-4 py-2 text-[14px] font-bold hover:bg-ink hover:text-paper";
  return (
    <form
      action={run}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
      className="inline"
    >
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <button type="submit" disabled={pending} className={cls}>
        {pending ? "…" : label}
      </button>
      {state.message && (
        <span role={state.ok ? "status" : "alert"} className={`ml-3 text-[13px] ${state.ok ? "text-ink/70" : "text-[#8c1d18]"}`}>
          {state.message}
        </span>
      )}
    </form>
  );
}
