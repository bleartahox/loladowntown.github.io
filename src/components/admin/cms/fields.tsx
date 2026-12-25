"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { inputCls } from "@/components/admin/ui";
import { useFieldErrors } from "./CmsForm";

type Lang = "sq" | "en";
type PerLang<T> = Record<Lang, T>;
const LANG_LABEL: PerLang<string> = { sq: "Shqip", en: "English" };

/* ── shared pieces ─────────────────────────────────────────── */

function FieldShell({ label, hint, children, changed }: { label: string; hint?: string; children: ReactNode; changed?: boolean }) {
  return (
    <div className="grid gap-2 border-b border-transparent py-6">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <span className="text-[13px] font-bold uppercase tracking-[0.12em]">{label}</span>
        {changed && <span className="bg-lola px-1.5 text-[11px] font-bold uppercase tracking-[0.08em]">edited</span>}
      </div>
      {hint && <p className="max-w-[70ch] text-[13px] text-ink/60">{hint}</p>}
      {children}
    </div>
  );
}

/** Shqip | English tabs. Both panels stay in the form so both are saved. */
function LangTabs({ label, render, errorFor }: { label: string; render: (lang: Lang, id: string) => ReactNode; errorFor: (lang: Lang) => string | undefined }) {
  const [lang, setLang] = useState<Lang>("sq");
  const base = useId();
  return (
    <div>
      <div role="tablist" aria-label={`${label}: language`} className="flex gap-0 border-b border-transparent">
        {(["sq", "en"] as Lang[]).map((l) => (
          <button
            key={l}
            type="button"
            role="tab"
            id={`${base}-tab-${l}`}
            aria-selected={lang === l}
            aria-controls={`${base}-panel-${l}`}
            onClick={() => setLang(l)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                const next = l === "sq" ? "en" : "sq";
                setLang(next);
                document.getElementById(`${base}-tab-${next}`)?.focus();
              }
            }}
            tabIndex={lang === l ? 0 : -1}
            className={`-mb-px border-b-2 px-4 py-2 text-[13px] font-bold tracking-[0.04em] ${lang === l ? "border-transparent text-ink" : "border-transparent text-ink/55 hover:text-ink"}`}
          >
            {LANG_LABEL[l]}
            {errorFor(l) && <span aria-label="has an error" className="ml-1.5 inline-block h-2 w-2 rounded-full bg-[#b3261e]" />}
          </button>
        ))}
      </div>
      {(["sq", "en"] as Lang[]).map((l) => (
        <div key={l} role="tabpanel" id={`${base}-panel-${l}`} aria-labelledby={`${base}-tab-${l}`} hidden={lang !== l} className="pt-3">
          {render(l, `${base}-${l}`)}
          {errorFor(l) && (
            <p role="alert" className="mt-2 text-[13px] font-semibold text-[#8c1d18]">
              {errorFor(l)}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

function LiveNote({ live, current }: { live: string | undefined; current: string }) {
  if (live === undefined || live === current) return null;
  return (
    <p className="mt-2 border-l-2 border-ink/20 pl-3 text-[13px] text-ink/60">
      <span className="font-semibold">On the website now:</span> {live}
    </p>
  );
}

/* ── text ──────────────────────────────────────────────────── */

export function TextField({
  name,
  label,
  hint,
  values,
  defaults,
  live,
}: {
  name: string;
  label: string;
  hint?: string;
  /** What the editor starts with (draft, else published, else original) */
  values: PerLang<string>;
  /** Original text from messages/*.json */
  defaults: PerLang<string>;
  /** Published text, shown when different from the draft */
  live: PerLang<string>;
}) {
  const errors = useFieldErrors();
  const [val, setVal] = useState(values);
  const long = Math.max(defaults.sq.length, defaults.en.length, values.sq.length, values.en.length) > 70;
  const changed = val.sq !== defaults.sq || val.en !== defaults.en;
  return (
    <FieldShell label={label} hint={hint} changed={changed}>
      <LangTabs
        label={label}
        errorFor={(l) => errors[`t:${name}:${l}`]}
        render={(l, id) => (
          <>
            <label htmlFor={id} className="sr-only">
              {label} ({LANG_LABEL[l]})
            </label>
            {long ? (
              <textarea
                id={id}
                name={`t:${name}:${l}`}
                rows={Math.min(8, Math.max(2, Math.ceil(val[l].length / 80)))}
                value={val[l]}
                onChange={(e) => setVal({ ...val, [l]: e.target.value })}
                aria-invalid={errors[`t:${name}:${l}`] ? true : undefined}
                lang={l}
                className={inputCls}
              />
            ) : (
              <input
                id={id}
                name={`t:${name}:${l}`}
                value={val[l]}
                onChange={(e) => setVal({ ...val, [l]: e.target.value })}
                aria-invalid={errors[`t:${name}:${l}`] ? true : undefined}
                lang={l}
                className={inputCls}
              />
            )}
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink/60">
              {val[l] !== defaults[l] && (
                <>
                  <span>
                    <span className="font-semibold">Original:</span> {defaults[l]}
                  </span>
                  <button type="button" className="font-semibold text-ink underline" onClick={() => setVal({ ...val, [l]: defaults[l] })}>
                    Use original
                  </button>
                </>
              )}
            </div>
            <LiveNote live={live[l]} current={val[l]} />
          </>
        )}
      />
    </FieldShell>
  );
}

/* ── list of lines ─────────────────────────────────────────── */

export function ListField({ name, label, hint, values, defaults }: { name: string; label: string; hint?: string; values: PerLang<string[]>; defaults: PerLang<string[]> }) {
  const errors = useFieldErrors();
  const [val, setVal] = useState(values);
  const changed = JSON.stringify(val) !== JSON.stringify(defaults);
  const update = (l: Lang, next: string[]) => setVal({ ...val, [l]: next });
  return (
    <FieldShell label={label} hint={hint} changed={changed}>
      <LangTabs
        label={label}
        errorFor={(l) => errors[`t:${name}:${l}`]}
        render={(l) => (
          <div className="grid gap-2">
            <ol className="grid gap-2">
              {val[l].map((line, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="w-6 text-right font-mono text-[13px] text-ink/50">{i + 1}</span>
                  <input
                    name={`t:${name}:${l}[]`}
                    value={line}
                    lang={l}
                    aria-label={`${label} ${i + 1} (${LANG_LABEL[l]})`}
                    onChange={(e) => update(l, val[l].map((x, j) => (j === i ? e.target.value : x)))}
                    className={inputCls}
                  />
                  <RowTools<string> index={i} count={val[l].length} onChange={(next) => update(l, next(val[l]))} label={`${label} ${i + 1}`} />
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-4 text-[13px]">
              <button type="button" className="font-semibold underline" onClick={() => update(l, [...val[l], ""])}>
                + Add a line
              </button>
              {JSON.stringify(val[l]) !== JSON.stringify(defaults[l]) && (
                <button type="button" className="font-semibold underline" onClick={() => update(l, defaults[l])}>
                  Use original list
                </button>
              )}
            </div>
          </div>
        )}
      />
    </FieldShell>
  );
}

function RowTools<T>({ index, count, onChange, label }: { index: number; count: number; onChange: (fn: (arr: T[]) => T[]) => void; label: string }) {
  const move = (dir: -1 | 1) =>
    onChange((arr) => {
      const next = [...arr];
      [next[index], next[index + dir]] = [next[index + dir], next[index]];
      return next;
    });
  const btn = "grid h-9 w-9 shrink-0 place-items-center border border-ink/25 text-[14px] hover:border-ink disabled:opacity-30";
  return (
    <span className="flex gap-1">
      <button type="button" className={btn} disabled={index === 0} onClick={() => move(-1)} aria-label={`Move ${label} up`}>
        ↑
      </button>
      <button type="button" className={btn} disabled={index === count - 1} onClick={() => move(1)} aria-label={`Move ${label} down`}>
        ↓
      </button>
      <button type="button" className={btn} onClick={() => onChange((arr) => arr.filter((_, j) => j !== index))} aria-label={`Remove ${label}`}>
        ×
      </button>
    </span>
  );
}

/* ── titled sections (privacy policy) ──────────────────────── */

type Sec = { title: string; body: string };

export function SectionsField({ name, label, hint, values, defaults }: { name: string; label: string; hint?: string; values: PerLang<Sec[]>; defaults: PerLang<Sec[]> }) {
  const errors = useFieldErrors();
  const [val, setVal] = useState(values);
  const changed = JSON.stringify(val) !== JSON.stringify(defaults);
  const update = (l: Lang, next: Sec[]) => setVal({ ...val, [l]: next });
  return (
    <FieldShell label={label} hint={hint} changed={changed}>
      <LangTabs
        label={label}
        errorFor={(l) => errors[`t:${name}:${l}`]}
        render={(l) => (
          <div className="grid gap-4">
            {val[l].map((s, i) => (
              <fieldset key={i} className="grid gap-2 border border-ink/20 p-4">
                <legend className="px-1 text-[12px] font-bold uppercase tracking-[0.12em]">Section {i + 1}</legend>
                <div className="flex items-center gap-2">
                  <input
                    name={`t:${name}:${l}:title[]`}
                    value={s.title}
                    lang={l}
                    aria-label={`Section ${i + 1} heading (${LANG_LABEL[l]})`}
                    placeholder="Heading"
                    onChange={(e) => update(l, val[l].map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))}
                    className={`${inputCls} font-serif`}
                  />
                  <RowTools<Sec> index={i} count={val[l].length} onChange={(fn) => update(l, fn(val[l]))} label={`section ${i + 1}`} />
                </div>
                <textarea
                  name={`t:${name}:${l}:body[]`}
                  value={s.body}
                  lang={l}
                  rows={Math.min(14, Math.max(3, Math.ceil(s.body.length / 90) + s.body.split("\n").length))}
                  aria-label={`Section ${i + 1} text (${LANG_LABEL[l]})`}
                  placeholder="Text"
                  onChange={(e) => update(l, val[l].map((x, j) => (j === i ? { ...x, body: e.target.value } : x)))}
                  className={inputCls}
                />
              </fieldset>
            ))}
            <div className="flex flex-wrap gap-4 text-[13px]">
              <button type="button" className="font-semibold underline" onClick={() => update(l, [...val[l], { title: "", body: "" }])}>
                + Add a section
              </button>
              {JSON.stringify(val[l]) !== JSON.stringify(defaults[l]) && (
                <button type="button" className="font-semibold underline" onClick={() => update(l, defaults[l])}>
                  Use original text
                </button>
              )}
            </div>
          </div>
        )}
      />
    </FieldShell>
  );
}

/* ── link ──────────────────────────────────────────────────── */

export function LinkField({ id, label, hint, value, def, live }: { id: string; label: string; hint?: string; value: string; def: string; live: string }) {
  const errors = useFieldErrors();
  const [val, setVal] = useState(value);
  const inputId = useId();
  const err = errors[`l:${id}`];
  return (
    <FieldShell label={label} hint={hint} changed={val !== def}>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <input id={inputId} name={`l:${id}`} value={val} onChange={(e) => setVal(e.target.value)} aria-invalid={err ? true : undefined} className={`${inputCls} font-mono text-[15px]`} inputMode="url" />
      {err && (
        <p role="alert" className="text-[13px] font-semibold text-[#8c1d18]">
          {err}
        </p>
      )}
      {val !== def && (
        <p className="text-[13px] text-ink/60">
          <span className="font-semibold">Original:</span> <code>{def}</code>{" "}
          <button type="button" className="ml-2 font-semibold text-ink underline" onClick={() => setVal(def)}>
            Use original
          </button>
        </p>
      )}
      <LiveNote live={live} current={val} />
    </FieldShell>
  );
}

/* ── image ─────────────────────────────────────────────────── */

export interface LibraryImage {
  url: string;
  width: number | null;
  height: number | null;
  label: string | null;
}

export function ImageField({
  id,
  label,
  hint,
  current,
  defaultSrc,
  defaultAlt,
  decorative,
  liveSrc,
  library,
}: {
  id: string;
  label: string;
  hint?: string;
  current: { src: string | null; width: number | null; height: number | null; alt: PerLang<string> };
  /** Image shipped with the site (null = drawn artwork / generated card) */
  defaultSrc: string | null;
  defaultAlt: PerLang<string>;
  decorative?: boolean;
  liveSrc: string | null;
  library: LibraryImage[];
}) {
  const errors = useFieldErrors();
  const p = `i:${id}`;
  const [file, setFile] = useState<{ url: string; w: number; h: number } | null>(null);
  const [picked, setPicked] = useState<LibraryImage | null>(null);
  const [useOriginal, setUseOriginal] = useState(false);
  const [alt, setAlt] = useState(current.alt);
  const fileId = useId();
  const fileRef = useRef<HTMLInputElement>(null);

  const shown = useOriginal ? defaultSrc : (file?.url ?? picked?.url ?? current.src ?? defaultSrc);
  const custom = !useOriginal && Boolean(file || picked || current.src);
  const status = useOriginal ? "Original (after saving)" : file ? "New upload (after saving)" : picked ? "From the library (after saving)" : current.src ? "Uploaded image" : "Original";
  const small = file ? file.w : picked?.width ?? (current.src ? current.width : null);

  return (
    <FieldShell label={label} hint={hint} changed={custom || Boolean(alt.sq || alt.en)}>
      <div className="grid gap-5 md:grid-cols-[220px_1fr]">
        <div>
          <div className="grid aspect-[4/5] place-items-center overflow-hidden border border-ink/20 bg-[#eee8dc]">
            {shown ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shown} alt="" className="h-full w-full object-contain" />
            ) : (
              <span className="px-4 text-center text-[13px] text-ink/60">{id.startsWith("seo.") || id === "global.brand.share" ? "Designed Lola card" : "Drawn artwork"}</span>
            )}
          </div>
          <p className="mt-2 text-[12px] font-bold uppercase tracking-[0.1em] text-ink/70">{status}</p>
          {liveSrc !== (current.src ?? null) && <p className="mt-1 text-[12px] text-ink/60">Unpublished change: the website still shows the previous image.</p>}
          {shown && (
            <a href={shown} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-[13px] underline">
              Open full size
            </a>
          )}
        </div>

        <div className="grid content-start gap-4">
          <input type="hidden" name={`${p}:src`} value={current.src ?? ""} />
          <input type="hidden" name={`${p}:width`} value={file ? file.w : (current.width ?? "")} />
          <input type="hidden" name={`${p}:height`} value={file ? file.h : (current.height ?? "")} />
          <input type="hidden" name={`${p}:library`} value={picked?.url ?? ""} />
          <input type="hidden" name={`${p}:libraryWidth`} value={picked?.width ?? ""} />
          <input type="hidden" name={`${p}:libraryHeight`} value={picked?.height ?? ""} />

          <div>
            <label htmlFor={fileId} className="text-[12px] font-bold uppercase tracking-[0.12em]">
              {current.src || defaultSrc ? "Replace with a new photo" : "Upload a photo"}
            </label>
            <input
              ref={fileRef}
              id={fileId}
              type="file"
              name={`${p}:file`}
              accept="image/jpeg,image/png,image/webp,image/avif"
              aria-invalid={errors[p] ? true : undefined}
              className="mt-1 block w-full text-[14px] file:mr-3 file:border file:border-ink file:bg-paper file:px-3 file:py-2 file:font-bold"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return setFile(null);
                const url = URL.createObjectURL(f);
                const im = new Image();
                im.onload = () => setFile({ url, w: im.naturalWidth, h: im.naturalHeight });
                im.src = url;
                setPicked(null);
                setUseOriginal(false);
              }}
            />
            <p className="mt-1 text-[12px] text-ink/60">JPG, PNG, WebP or AVIF, up to 8 MB. The frame, crop and animations stay as designed.</p>
            {small !== null && small !== undefined && small > 0 && small < 1200 && (
              <p className="mt-1 text-[13px] font-semibold text-[#8c1d18]">This photo is small ({small}px wide). 1600px or more looks best.</p>
            )}
            {errors[p] && (
              <p role="alert" className="mt-1 text-[13px] font-semibold text-[#8c1d18]">
                {errors[p]}
              </p>
            )}
          </div>

          {library.length > 0 && (
            <details className="border border-ink/20 p-3">
              <summary className="cursor-pointer text-[13px] font-bold">Choose from earlier uploads ({library.length})</summary>
              <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
                {library.map((m) => (
                  <li key={m.url}>
                    <button
                      type="button"
                      onClick={() => {
                        setPicked(m);
                        setFile(null);
                        setUseOriginal(false);
                      }}
                      aria-pressed={picked?.url === m.url}
                      aria-label={`Use ${m.label ?? "image"}${m.width ? `, ${m.width}×${m.height}` : ""}`}
                      className={`block aspect-square w-full overflow-hidden border-2 ${picked?.url === m.url ? "border-ink" : "border-transparent hover:border-ink/40"}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={m.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          )}

          {(current.src || file || picked) && (
            <label className="flex items-center gap-3 text-[14px]">
              <input
                type="checkbox"
                name={`${p}:remove`}
                checked={useOriginal}
                onChange={(e) => {
                  setUseOriginal(e.target.checked);
                  if (e.target.checked) {
                    setPicked(null);
                    setFile(null);
                    if (fileRef.current) fileRef.current.value = "";
                  }
                }}
                className="h-5 w-5 accent-[#151513]"
              />
              {defaultSrc ? "Go back to the original image" : "Remove the photo (show the original artwork)"}
              <span className="text-[12px] text-ink/55">(uploads stay in the library)</span>
            </label>
          )}

          <LangTabs
            label={`${label}: description`}
            errorFor={(l) => errors[`${p}:alt:${l}`]}
            render={(l, inputId) => (
              <>
                <label htmlFor={inputId} className="text-[12px] font-bold uppercase tracking-[0.12em]">
                  Description for screen readers (alt text)
                </label>
                <input
                  id={inputId}
                  name={`${p}:alt:${l}`}
                  value={alt[l]}
                  onChange={(e) => setAlt({ ...alt, [l]: e.target.value })}
                  placeholder={defaultAlt[l] || (decorative ? "Decorative: can stay empty" : "Describe the photo")}
                  lang={l}
                  className={`${inputCls} mt-1`}
                />
                <p className="mt-1 text-[12px] text-ink/60">
                  {alt[l] ? "" : defaultAlt[l] ? `Empty = “${defaultAlt[l]}”` : decorative ? "Empty = treated as decoration." : ""}
                </p>
              </>
            )}
          />
        </div>
      </div>
    </FieldShell>
  );
}

export function FieldHeading({ label, hint }: { label: string; hint?: string }) {
  return (
    <div className="mt-10 border-b border-transparent pb-2 first:mt-0">
      <h3 className="font-serif text-[26px] leading-tight">{label}</h3>
      {hint && <p className="mt-1 max-w-[70ch] text-[13px] text-ink/65">{hint}</p>}
    </div>
  );
}
