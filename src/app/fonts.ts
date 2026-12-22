import { Bodoni_Moda, Caveat, DM_Sans, Instrument_Serif } from "next/font/google";

// Bodoni Moda: bold/extra-bold italic display (night, events, statements)
export const bodoni = Bodoni_Moda({
  subsets: ["latin"], // Albanian ë ç Ë Ç are in Latin-1: no latin-ext needed
  style: ["italic"],
  weight: ["700", "800"],
  variable: "--font-bodoni",
  display: "swap",
});

// Instrument Serif: Mediterranean editorial (day, menu, quotes)
export const instrument = Instrument_Serif({
  subsets: ["latin"], // Albanian ë ç Ë Ç are in Latin-1: no latin-ext needed
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

// DM Sans: navigation, prices, forms, UI
export const dmSans = DM_Sans({
  subsets: ["latin"], // Albanian ë ç Ë Ç are in Latin-1: no latin-ext needed
  variable: "--font-dm-sans",
  display: "swap",
});

// Caveat: the temporary hand-lettered logo + small annotations.
// Preloaded: the logo is above the fold on every page (LCP candidate).
export const caveat = Caveat({
  subsets: ["latin"], // Albanian ë ç Ë Ç are in Latin-1: no latin-ext needed
  weight: ["600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

export const fontVariables = `${bodoni.variable} ${instrument.variable} ${dmSans.variable} ${caveat.variable}`;
