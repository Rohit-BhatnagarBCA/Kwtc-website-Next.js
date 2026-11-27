// ============================================================
// layout.js
// Poori website ka wrapper. Fonts yahan load hote hain
// aur SmoothScroll poore app ko wrap karta hai.
// ============================================================

import { Syne, Manrope } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import KiteCursor from "@/components/KiteCursor/KiteCursor";
import "./globals.css";

// Heading font: bold, artistic (Awwards style)
const syne = Syne({
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  variable: "--font-display", // CSS me var(--font-display) se use hoga
  display: "swap",
});

// Body font: clean aur readable
const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-body",
  display: "swap",
});

// SEO ke liye title/description
export const metadata = {
  title: "KITE — Ideas that take flight",
  description: "A digital studio that initiates and counsels ideas until they fly.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${syne.variable} ${manrope.variable}`}>
     <body>
  <KiteCursor />
  <SmoothScroll>{children}</SmoothScroll>
</body>
    </html>
  );
}