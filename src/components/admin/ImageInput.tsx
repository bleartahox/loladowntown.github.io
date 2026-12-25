"use client";

import { useState } from "react";

/** File input that also records the image's natural size (needed for layout without shifts). */
export function ImageInput({ name = "file", className = "", required = true }: { name?: string; className?: string; required?: boolean }) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [preview, setPreview] = useState<string | null>(null);
  return (
    <div className="grid gap-2">
      <input
        type="file"
        name={name}
        required={required}
        accept="image/jpeg,image/png,image/webp,image/avif"
        className={className}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const url = URL.createObjectURL(f);
          const img = new Image();
          img.onload = () => setSize({ w: img.naturalWidth, h: img.naturalHeight });
          img.src = url;
          setPreview(url);
        }}
      />
      <input type="hidden" name="width" value={size.w || ""} />
      <input type="hidden" name="height" value={size.h || ""} />
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="" className="h-32 w-auto object-cover" />
      )}
      {size.w > 0 && size.w < 1200 && <p className="text-[13px] font-semibold text-[#8c1d18]">This photo is small ({size.w}px wide). 1600px or more looks best.</p>}
    </div>
  );
}
