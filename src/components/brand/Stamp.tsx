import { useId } from "react";

/** Small rotating yellow brand stamp with circular text. */
export function Stamp({ text, className = "" }: { text: string; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <div aria-hidden="true" className={`relative grid aspect-square place-items-center ${className}`}>
      <svg viewBox="0 0 200 200" className="stamp absolute inset-0 h-full w-full">
        <defs>
          <path id={`${id}c`} d="M100 100 m -74 0 a 74 74 0 1 1 148 0 a 74 74 0 1 1 -148 0" />
        </defs>
        <circle cx="100" cy="100" r="98" fill="#e9b900" />
        <text fill="#151513" style={{ fontFamily: "var(--font-sans)", fontWeight: 700 }} fontSize="15.5">
          {/* Exactly one lap of the circle (2π·74 ≈ 465), whatever the language */}
          <textPath href={`#${id}c`} textLength="462" lengthAdjust="spacing">
            {text.toUpperCase()}
          </textPath>
        </text>
      </svg>
      <span className="t-hand relative text-[2.1em] leading-none text-[#151513]" style={{ transform: "rotate(-8deg)" }}>
        l.
      </span>
    </div>
  );
}
