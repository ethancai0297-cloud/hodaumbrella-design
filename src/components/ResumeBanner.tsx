import { Link } from "react-router-dom";
import { ArrowRight, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLastProject } from "@/lib/storage";
import { useI18n } from "@/i18n/i18n";

/**
 * "继续刚才的设计": a way back to the design the user was last working on,
 * shown wherever they may land after leaving the editor by accident.
 */
export function ResumeBanner({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  const p = getLastProject();
  if (!p) return null;
  const mins = Math.max(0, Math.round((Date.now() - p.updatedAt) / 60000));
  const ago =
    mins < 1
      ? t("resume.ago.now")
      : mins < 60
        ? t("resume.ago.min").replace("{n}", String(mins))
        : mins < 60 * 24
          ? t("resume.ago.hour").replace("{n}", String(Math.round(mins / 60)))
          : t("resume.ago.day").replace("{n}", String(Math.round(mins / 1440)));
  return (
    <div className={`rounded-2xl border-2 border-primary/30 bg-card shadow-soft p-4 sm:p-5 flex items-center gap-4 ${className}`}>
      <div className="h-11 w-11 shrink-0 rounded-full border border-border" style={{ background: p.fabricColor }} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
          <History className="h-3.5 w-3.5" /> {t("resume.title")}
        </div>
        <div className="font-display font-semibold truncate mt-0.5">{p.projectName}</div>
        <div className="text-xs text-muted-foreground">
          {t(`cat.${p.umbrellaCategory}`)} · {ago}
        </div>
      </div>
      <Button asChild className="shrink-0">
        <Link to={`/design/${p.id}`}>
          {t("resume.open")} <ArrowRight className="ml-1 h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}
