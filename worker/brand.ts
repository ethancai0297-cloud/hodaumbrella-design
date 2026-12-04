/**
 * One site, two brands: design.hodaumbrella.com shows Hoda Umbrella and
 * design.tuzhumbrella.com shows Tuzh Umbrella. Brand details live only here,
 * on the server. The Worker writes them into each page (title, icons, share
 * card and window.__BRAND__), so the browser bundle names neither brand, and
 * one brand's files are never served on the other's domain.
 *
 * Brand files sit in public/brand/<id>/.
 */
import type { BrandId, PublicBrand } from "../src/brand/types";

interface Brand extends PublicBrand {
  /** Every host under this domain shows the brand. */
  domain: string;
  title: string;
  /** Share card image, a path on this site. */
  ogImage?: string;
  /** The share card is a wide 1200 × 630 picture (else a logo thumbnail). */
  ogLarge?: boolean;
  /** Has favicon.svg besides favicon.png. */
  svgIcon?: boolean;
  /** Colour tokens replacing index.css defaults (which are Hoda's). */
  theme?: Record<string, string>;
}

const DESCRIPTION =
  "Create realistic umbrella rendering previews for silkscreen logos or full digital print designs. Built for umbrella factories, sales teams, and clients.";

export const BRANDS: Record<BrandId, Brand> = {
  hoda: {
    id: "hoda",
    domain: "hodaumbrella.com",
    name: "Hoda Umbrella",
    nameZh: "Hoda雨伞",
    short: "Hoda",
    sampleText: "HODA",
    logo: "/brand/hoda/mark.png",
    siteUrl: "https://www.hodaumbrella.com/",
    contactUrl: "https://www.hodaumbrella.com/contact-us/",
    title: "Hoda Umbrella — Design Generator",
    ogImage: "/brand/hoda/mark.png",
  },
  tuzh: {
    id: "tuzh",
    domain: "tuzhumbrella.com",
    name: "Tuzh Umbrella",
    nameZh: "Tuzh雨伞",
    short: "Tuzh",
    sampleText: "TUZH",
    logo: "/brand/tuzh/logo.svg",
    nameInLogo: true,
    siteUrl: "https://www.tuzhumbrella.com/",
    contactUrl: "https://www.tuzhumbrella.com/inquiry",
    title: "Tuzh Umbrella — Design Generator",
    ogImage: "/brand/tuzh/og.jpg",
    ogLarge: true,
    svgIcon: true,
    // The green of tuzhumbrella.com (accent #155838); selection a step
    // lighter so it still reads on dark canopies.
    theme: {
      "primary-glow": "152 62% 28%",
      ring: "152 62% 28%",
      "sidebar-ring": "152 62% 28%",
      highlight: "152 62% 28%",
      "highlight-soft": "148 30% 92.5%",
      "highlight-subtle": "140 25% 97%",
      "brand-1": "152 44% 16%",
      "brand-2": "152 62% 21%",
      "brand-3": "129 14% 74%",
      "brand-4": "31 8% 52%",
      "brand-5": "37 26% 86%",
    },
  },
};

export const isBrandId = (v: unknown): v is BrandId => v === "hoda" || v === "tuzh";

/** The brand a hostname belongs to; null for other hosts (localhost, workers.dev). */
export function brandForHost(hostname: string): BrandId | null {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  for (const b of Object.values(BRANDS)) {
    if (host === b.domain || host.endsWith("." + b.domain)) return b.id;
  }
  return null;
}

/** Files that differ per brand are served from /brand/<id>/ under the same path. */
const BRANDED_PATHS = ["/favicon.ico", "/picker/"];

export function brandedPath(path: string, id: BrandId): string | null {
  const hit = BRANDED_PATHS.some((p) => (p.endsWith("/") ? path.startsWith(p) : path === p));
  return hit ? `/brand/${id}${path}` : null;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Head tags for a brand: title, share card, icons and window.__BRAND__. */
export function brandHead(id: BrandId, origin: string): string {
  const b = BRANDS[id];
  const pub: PublicBrand = {
    id: b.id,
    name: b.name,
    nameZh: b.nameZh,
    short: b.short,
    sampleText: b.sampleText,
    logo: b.logo,
    nameInLogo: b.nameInLogo,
    siteUrl: b.siteUrl,
    contactUrl: b.contactUrl,
  };
  const og = b.ogImage ? origin + b.ogImage : null;
  return [
    `<title>${esc(b.title)}</title>`,
    `<meta name="description" content="${esc(DESCRIPTION)}">`,
    `<meta name="author" content="${esc(b.name)}">`,
    `<meta property="og:site_name" content="${esc(b.name)}">`,
    `<meta property="og:title" content="${esc(b.title)}">`,
    `<meta property="og:description" content="${esc(DESCRIPTION)}">`,
    og && `<meta property="og:image" content="${esc(og)}">`,
    `<meta name="twitter:card" content="${og && b.ogLarge ? "summary_large_image" : "summary"}">`,
    `<meta name="twitter:title" content="${esc(b.title)}">`,
    `<meta name="twitter:description" content="${esc(DESCRIPTION)}">`,
    og && `<meta name="twitter:image" content="${esc(og)}">`,
    `<link rel="icon" type="image/png" sizes="64x64" href="/brand/${id}/favicon.png">`,
    b.svgIcon && `<link rel="icon" type="image/svg+xml" href="/brand/${id}/favicon.svg">`,
    `<link rel="apple-touch-icon" href="/brand/${id}/apple-touch-icon.png">`,
    // [data-brand] outranks the plain :root of index.css, which loads later.
    b.theme &&
      `<style>:root[data-brand]{${Object.entries(b.theme)
        .map(([k, v]) => `--${k}:${v}`)
        .join(";")}}</style>`,
    `<script>window.__BRAND__=${JSON.stringify(pub).replace(/</g, "\\u003c")};` +
      `document.documentElement.dataset.brand=${JSON.stringify(id)}</script>`,
  ]
    .filter(Boolean)
    .join("\n    ");
}

const HEAD_BLOCK = /<!-- brand:head[\s\S]*?<!-- \/brand:head -->/;

/** index.html with its neutral brand block swapped for the brand's tags. */
export function brandHtml(html: string, id: BrandId, origin: string): string {
  const head = brandHead(id, origin);
  if (HEAD_BLOCK.test(html)) return html.replace(HEAD_BLOCK, () => head);
  return html.replace("</head>", () => `${head}\n  </head>`);
}
