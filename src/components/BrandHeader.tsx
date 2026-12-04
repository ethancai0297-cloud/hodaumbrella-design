import { brand, brandName } from "@/brand";

/** Logo of the site's brand, plus the name when the logo has no lettering. */
export const BrandHeader = ({ subtitle, compact = false }: { subtitle?: string; compact?: boolean }) => (
  <div className="flex items-center gap-3">
    {brand && <img src={brand.logo} alt={brand.name} className={compact ? "h-9 w-auto" : "h-11 w-auto"} />}
    <div className="leading-tight">
      {!brand?.nameInLogo && <div className={compact ? "text-sm font-bold" : "text-base font-bold"}>{brandName()}</div>}
      {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
    </div>
  </div>
);
