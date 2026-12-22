import { notFound } from "next/navigation";

// Unknown localized routes render the localized 404 (with header/footer)
export default function CatchAll() {
  notFound();
}
