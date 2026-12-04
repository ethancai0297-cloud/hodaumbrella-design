import type { PublicBrand } from "./types";

declare global {
  interface Window {
    __BRAND__?: PublicBrand;
  }
}

/**
 * Brand of the domain serving this page (design.hodaumbrella.com → Hoda,
 * design.tuzhumbrella.com → Tuzh), written into index.html by the Worker.
 * For a local preview add ?brand=hoda or ?brand=tuzh to the URL. Null when no
 * brand applies: pages then show no logo or company name.
 */
export const brand: PublicBrand | null = (typeof window !== "undefined" && window.__BRAND__) || null;

/** Company name for headers, notes and exports. */
export function brandName(lang: "en" | "zh" = "en"): string {
  if (brand) return lang === "zh" ? brand.nameZh : brand.name;
  return lang === "zh" ? "雨伞设计生成器" : "Umbrella Design Generator";
}
