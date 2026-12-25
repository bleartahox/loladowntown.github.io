/**
 * Shown only in Draft Mode (an admin pressed "Preview" in the dashboard).
 * Visitors never see it: Draft Mode needs a cookie that only the preview
 * route sets, after checking the admin session.
 */
export function PreviewBar({ locale }: { locale: string }) {
  return (
    <div
      role="status"
      className="fixed inset-x-0 bottom-0 z-[90] flex flex-wrap items-center justify-center gap-x-5 gap-y-1 bg-ink px-4 py-2.5 text-center text-[13px] font-semibold text-paper max-md:bottom-14"
    >
      <span>
        <span className="mr-2 inline-block bg-lola px-1.5 text-ink">DRAFT PREVIEW</span>
        Unpublished changes are shown. Visitors still see the published site.
      </span>
      <a href={`/api/cms/preview/exit?path=/${locale}`} className="underline">
        Exit preview
      </a>
      {/* The dashboard is a separate root layout: a full page load is intended */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/admin" className="underline">
        Back to dashboard
      </a>
    </div>
  );
}
