/** Only same-site locale paths, e.g. /sq or /en/about (no open redirects). */
export function safePreviewPath(raw: string | null): string {
  return raw && /^\/(sq|en)(\/[\w\-./?=&#%]*)?$/.test(raw) && !raw.includes("//") ? raw : "/sq";
}
