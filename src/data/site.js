// ============================================================
// site.js
// Poori website ka content ek hi jagah.
// Kuch bhi text, naam ya link badalna ho to sirf yahan badlo.
// ============================================================

export const site = {
  // Brand ka naam (company name yahan change karo)
  brand: "KITE",

  // Top navigation links. href = page ke section ki id (aage banayenge)
  nav: [
    { label: "Work", href: "#work" },
    { label: "Initializer", href: "#initializer" },
    { label: "Counsellor", href: "#counsellor" },
    { label: "Contact", href: "#contact" },
  ],

  // Hero ki badi heading. Har item = ek line (line-by-line reveal hoti hai)
  heroLines: [""],

  // Hero ke neeche chhota story text
  heroStory:
    "Every great thing begins with someone brave enough to let go of the string. We are the initiators who start it, and the counsellors who keep it steady, until your idea owns the sky.",

  // Hero ke bottom me chhota label
  heroTag: "Digital studio — Est. 2026",

  // Scroll hint text
  scrollHint: "Scroll to explore",

  heroImage: "/images/kite-hero.jpg",
};