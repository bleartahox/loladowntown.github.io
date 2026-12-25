import { z } from "zod";
import { IntlMessageFormat } from "intl-messageformat";
import type { FieldDef, SectionDef } from "./registry";

/**
 * Pure CMS logic shared by the admin (validation, form parsing) and the
 * public site (merging, applying overrides). No database access here.
 */

export type Lang = "sq" | "en";
export const LANGS: Lang[] = ["sq", "en"];

export type PrivacySection = { title: string; body: string };
export type TextValue = string | string[] | PrivacySection[];

export interface ImageValue {
  src?: string | null;
  width?: number | null;
  height?: number | null;
  alt?: Partial<Record<Lang, string>>;
}

/** One section's stored document (cms_drafts / cms_published.content). */
export interface SectionContent {
  /** translation key → per-language override */
  t?: Record<string, Partial<Record<Lang, TextValue>>>;
  /** link id → href */
  l?: Record<string, string>;
  /** image slot id → image */
  i?: Record<string, ImageValue>;
}

/** https:// URL without characters that could break out of an attribute or CSS url() */
const SAFE_HTTPS = /^https:\/\/[^\s"'()<>\\]+$/;
const LOCAL_IMAGE = /^\/[\w./-]+$/;

/**
 * Image sources the site may render: files shipped with the site
 * ("/images/…") or uploads in this project's Supabase Storage bucket.
 * next/image only accepts that host (next.config.ts), so anything else
 * would break the page.
 */
export function isAllowedImageSrc(src: string, supabaseUrl: string | undefined): boolean {
  if (LOCAL_IMAGE.test(src) && !src.includes("..")) return true;
  if (!SAFE_HTTPS.test(src) || !supabaseUrl) return false;
  return src.startsWith(`${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/media/`);
}

const privacySection = z.object({ title: z.string().max(200), body: z.string().max(6000) });
const textValue = z.union([z.string().max(6000), z.array(z.string().max(500)).max(40), z.array(privacySection).max(40)]);
const httpsUrl = z.string().max(1000).regex(SAFE_HTTPS);

export const sectionContentSchema = z.object({
  t: z.record(z.string(), z.object({ sq: textValue.optional(), en: textValue.optional() })).optional(),
  l: z.record(z.string(), z.string().max(1000)).optional(),
  i: z
    .record(
      z.string(),
      z.object({
        src: z.union([httpsUrl, z.string().regex(LOCAL_IMAGE), z.null()]).optional(),
        width: z.number().int().positive().nullable().optional(),
        height: z.number().int().positive().nullable().optional(),
        alt: z.object({ sq: z.string().max(300).optional(), en: z.string().max(300).optional() }).optional(),
      }),
    )
    .optional(),
});

/** Parse stored JSON defensively: anything malformed is ignored, never thrown. */
export function readContent(raw: unknown): SectionContent {
  const parsed = sectionContentSchema.safeParse(raw ?? {});
  return parsed.success ? (parsed.data as SectionContent) : {};
}

/* ── translation defaults ─────────────────────────────────── */

export function getPath(obj: unknown, key: string): unknown {
  let node: unknown = obj;
  for (const part of key.split(".")) {
    if (node == null || typeof node !== "object") return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return node;
}

/* ── message safety ───────────────────────────────────────── */

/** Names of the {arguments} in an ICU message (best effort, no throw). */
export function messageArgs(message: string): Set<string> {
  const out = new Set<string>();
  try {
    const walk = (nodes: unknown[]) => {
      for (const n of nodes as { type: number; value?: string; options?: Record<string, { value: unknown[] }> }[]) {
        if (typeof n.value === "string" && n.type !== 0 && n.type !== 7) out.add(n.value);
        if (n.options) for (const o of Object.values(n.options)) walk(o.value);
      }
    };
    walk(new IntlMessageFormat(message, "en").getAst() as unknown[]);
  } catch {
    // unparsable: no args
  }
  return out;
}

/**
 * Can `value` safely replace `defaultValue` as a translation?
 * It must parse as an ICU message, use only {arguments} the original
 * has, and contain no markup tags. Otherwise the page could break.
 */
export function messageProblem(value: string, defaultValue: string): string | null {
  if (/<\/?[a-z]/i.test(value)) return "Remove the < > tags: formatting is not supported here.";
  let ast: unknown[];
  try {
    ast = new IntlMessageFormat(value, "en").getAst() as unknown[];
  } catch {
    return "Curly braces { } must stay exactly as in the original text.";
  }
  void ast;
  const allowed = messageArgs(defaultValue);
  for (const arg of messageArgs(value)) {
    if (!allowed.has(arg)) return allowed.size ? `Only these placeholders can be used: ${[...allowed].map((a) => `{${a}}`).join(", ")}.` : "Remove the { } placeholder: this text has none.";
  }
  try {
    const values = Object.fromEntries([...allowed].map((a) => [a, 1]));
    new IntlMessageFormat(value, "en").format(values);
  } catch {
    return "This text could not be displayed. Check the { } parts.";
  }
  return null;
}

/* ── links ────────────────────────────────────────────────── */

/** Internal path ("/menu", "/menu?c=cocktails", "/#reserve"), https://, mailto: or tel: */
export function linkProblem(href: string): string | null {
  if (href.length > 500) return "That link is too long.";
  if (/^\/(?!\/)[\w\-./?=&#%]*$/.test(href)) return null;
  if (/^https:\/\/[^\s<>"]+$/.test(href)) return null;
  if (/^mailto:[^\s@<>"]+@[^\s@<>"]+$/.test(href)) return null;
  if (/^tel:\+?[0-9 ()-]{5,25}$/.test(href)) return null;
  return "Use a page of the site such as /menu, or a full link starting with https://";
}

/* ── privacy text: paragraphs and safe links ──────────────── */

export type RichPart = { text: string } | { text: string; href: string };

/** Split body text into paragraphs; [label](href) becomes a link when the href is safe. */
export function parseRichText(body: string): RichPart[][] {
  return body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      const parts: RichPart[] = [];
      const re = /\[([^\]]{1,200})\]\(([^)\s]{1,500})\)/g;
      let last = 0;
      for (let m = re.exec(p); m; m = re.exec(p)) {
        if (m.index > last) parts.push({ text: p.slice(last, m.index) });
        parts.push(linkProblem(m[2]) ? { text: m[0] } : { text: m[1], href: m[2] });
        last = m.index + m[0].length;
      }
      if (last < p.length) parts.push({ text: p.slice(last) });
      return parts;
    });
}

/* ── form → content ───────────────────────────────────────── */

export interface ParseResult {
  content: SectionContent;
  errors: Record<string, string>;
  /** Uploaded files to store, keyed by image slot id */
  uploads: Record<string, File>;
}

const clean = (v: FormDataEntryValue | null) => String(v ?? "").replace(/\r\n/g, "\n").trim();

/**
 * Read an editor form for one section. Only fields defined in the
 * registry are read, so no other keys can be written. Empty = use the
 * original text. Defaults come from the bundled translations.
 */
export function parseSectionForm(section: SectionDef, fd: FormData, defaults: Record<Lang, unknown>, supabaseUrl?: string): ParseResult {
  const content: SectionContent = {};
  const errors: Record<string, string> = {};
  const uploads: Record<string, File> = {};

  for (const f of section.fields) {
    if (f.type === "text") {
      for (const lang of LANGS) {
        const value = clean(fd.get(`t:${f.key}:${lang}`));
        if (!value) continue;
        const def = getPath(defaults[lang], f.key);
        if (typeof def !== "string") continue;
        if (value === def) continue; // same as the original: nothing to store
        if (value.length > 2000) {
          errors[`t:${f.key}:${lang}`] = "Please keep it under 2000 characters.";
          continue;
        }
        const problem = messageProblem(value, def);
        if (problem) {
          errors[`t:${f.key}:${lang}`] = problem;
          continue;
        }
        ((content.t ??= {})[f.key] ??= {})[lang] = value;
      }
    } else if (f.type === "list") {
      for (const lang of LANGS) {
        const raw = fd.getAll(`t:${f.key}:${lang}[]`).map(clean).filter(Boolean);
        if (!raw.length) continue;
        const def = getPath(defaults[lang], f.key);
        if (JSON.stringify(raw) === JSON.stringify(def)) continue;
        if (raw.length > 40 || raw.some((r) => r.length > 500)) {
          errors[`t:${f.key}:${lang}`] = "Up to 40 lines of 500 characters.";
          continue;
        }
        ((content.t ??= {})[f.key] ??= {})[lang] = raw;
      }
    } else if (f.type === "sections") {
      for (const lang of LANGS) {
        const titles = fd.getAll(`t:${f.key}:${lang}:title[]`).map(clean);
        const bodies = fd.getAll(`t:${f.key}:${lang}:body[]`).map(clean);
        const rows = titles.map((title, i) => ({ title, body: bodies[i] ?? "" })).filter((r) => r.title || r.body);
        if (!rows.length) continue;
        const def = getPath(defaults[lang], f.key);
        if (JSON.stringify(rows) === JSON.stringify(def)) continue;
        if (rows.some((r) => !r.title || !r.body)) {
          errors[`t:${f.key}:${lang}`] = "Every section needs a heading and text.";
          continue;
        }
        if (rows.length > 40 || rows.some((r) => r.title.length > 200 || r.body.length > 6000)) {
          errors[`t:${f.key}:${lang}`] = "Up to 40 sections; headings up to 200 and text up to 6000 characters.";
          continue;
        }
        ((content.t ??= {})[f.key] ??= {})[lang] = rows;
      }
    } else if (f.type === "link") {
      const href = clean(fd.get(`l:${f.id}`));
      if (!href || href === f.default) continue;
      const problem = linkProblem(href);
      if (problem) errors[`l:${f.id}`] = problem;
      else (content.l ??= {})[f.id] = href;
    } else if (f.type === "image") {
      const p = `i:${f.id}`;
      const value: ImageValue = {};
      const file = fd.get(`${p}:file`);
      const remove = fd.get(`${p}:remove`) === "on";
      const current = clean(fd.get(`${p}:src`));
      const library = clean(fd.get(`${p}:library`));
      const width = Number.parseInt(clean(fd.get(`${p}:width`)), 10);
      const height = Number.parseInt(clean(fd.get(`${p}:height`)), 10);
      if (file instanceof File && file.size > 0) {
        uploads[f.id] = file;
        if (width > 0 && height > 0) Object.assign(value, { width, height });
      } else if (!remove) {
        const src = library || current;
        if (src && src !== f.default) {
          if (!isAllowedImageSrc(src, supabaseUrl)) errors[p] = "That image address is not allowed.";
          else value.src = src;
          const w = Number.parseInt(clean(fd.get(`${p}:${library ? "libraryWidth" : "width"}`)), 10);
          const hh = Number.parseInt(clean(fd.get(`${p}:${library ? "libraryHeight" : "height"}`)), 10);
          if (w > 0 && hh > 0) Object.assign(value, { width: w, height: hh });
        }
      }
      for (const lang of LANGS) {
        const alt = clean(fd.get(`${p}:alt:${lang}`));
        if (!alt) continue;
        if (alt.length > 300) errors[`${p}:alt:${lang}`] = "Keep the description under 300 characters.";
        else (value.alt ??= {})[lang] = alt;
      }
      if (value.src || value.alt || uploads[f.id]) (content.i ??= {})[f.id] = value;
    }
  }
  return { content, errors, uploads };
}

/** Number of stored values in a document (for "3 changes" badges). */
export function countChanges(content: SectionContent): number {
  let n = 0;
  for (const v of Object.values(content.t ?? {})) n += Object.keys(v).length;
  n += Object.keys(content.l ?? {}).length;
  n += Object.keys(content.i ?? {}).length;
  return n;
}

/** True when two documents are the same (key order ignored). */
export function sameContent(a: SectionContent, b: SectionContent): boolean {
  const norm = (v: unknown): unknown =>
    Array.isArray(v) ? v.map(norm) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).sort(([x], [y]) => x.localeCompare(y)).map(([k, x]) => [k, norm(x)])) : v;
  return JSON.stringify(norm(a)) === JSON.stringify(norm(b));
}

/* ── merged bundle (public site) ──────────────────────────── */

export interface CmsBundle {
  text: Record<string, Partial<Record<Lang, TextValue>>>;
  links: Record<string, string>;
  images: Record<string, ImageValue>;
}

export const EMPTY_BUNDLE: CmsBundle = { text: {}, links: {}, images: {} };

/** Merge section documents into one lookup (later documents win). */
export function mergeContents(docs: SectionContent[]): CmsBundle {
  const out: CmsBundle = { text: {}, links: {}, images: {} };
  for (const d of docs) {
    for (const [k, v] of Object.entries(d.t ?? {})) out.text[k] = { ...out.text[k], ...v };
    Object.assign(out.links, d.l ?? {});
    for (const [k, v] of Object.entries(d.i ?? {})) out.images[k] = v;
  }
  return out;
}

type Messages = Record<string, unknown>;

/**
 * Apply text overrides on top of the bundled translations. An override
 * only replaces a value of the same kind (string / list), and a string
 * that would not format safely is skipped, so a bad edit can never
 * break a page: the original text is shown instead.
 */
export function applyTextOverrides(messages: Messages, text: CmsBundle["text"], locale: Lang): Messages {
  const keys = Object.keys(text);
  if (!keys.length) return messages;
  const out: Messages = structuredClone(messages);
  for (const key of keys) {
    const value = text[key]?.[locale];
    if (value == null) continue;
    const path = key.split(".");
    let node: Messages | undefined = out;
    for (const part of path.slice(0, -1)) {
      const next: unknown = node?.[part];
      // Only walk plain objects: never into a list item
      node = next && typeof next === "object" && !Array.isArray(next) ? (next as Messages) : undefined;
    }
    const leaf = path[path.length - 1];
    if (!node || !Object.hasOwn(node, leaf)) continue;
    const current = node[leaf];
    if (typeof current === "string" && typeof value === "string") {
      if (value.trim() && !messageProblem(value, current)) node[leaf] = value;
    } else if (Array.isArray(current) && Array.isArray(value) && value.length) {
      const sameShape = typeof current[0] === typeof value[0];
      if (sameShape) node[leaf] = value;
    }
  }
  return out;
}

/** Field ids used as form names and error keys. */
export function fieldName(f: FieldDef, lang?: Lang): string {
  switch (f.type) {
    case "text":
    case "list":
    case "sections":
      return `t:${f.key}:${lang}`;
    case "link":
      return `l:${f.id}`;
    case "image":
      return `i:${f.id}`;
    default:
      return "";
  }
}
