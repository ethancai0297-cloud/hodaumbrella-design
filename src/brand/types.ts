export type BrandId = "hoda" | "tuzh";

/**
 * The brand of the domain serving the page. The Worker writes it into
 * index.html as window.__BRAND__ (see worker/brand.ts), so the bundle itself
 * names neither brand.
 */
export interface PublicBrand {
  id: BrandId;
  /** "Hoda Umbrella" */
  name: string;
  /** Chinese UI name, "Hoda雨伞". */
  nameZh: string;
  /** "Hoda", as in "Hoda umbrella design generator". */
  short: string;
  /** Example print text, e.g. "HODA". */
  sampleText: string;
  /** Logo for headers and exports. */
  logo: string;
  /** The logo spells the name, so headers don't set the name beside it. */
  nameInLogo?: boolean;
  siteUrl: string;
  contactUrl: string;
}
