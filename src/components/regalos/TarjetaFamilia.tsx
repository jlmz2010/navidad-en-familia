import type { ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import { nivelInfo, linkSeguro, type DeseoFamilia } from "@/lib/regalos";

export function TarjetaFamilia({ deseo, children }: { deseo: DeseoFamilia; children: ReactNode }) {
  const n = nivelInfo(deseo.nivel);
  if (!n) return null;
  const elegido = deseo.estado === "elegido";

  return (
    <article className={`min-w-0 rounded-2xl border p-4 ${elegido ? "bg-muted text-muted-foreground" : "bg-card shadow-soft"}`}>
      <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${elegido ? "bg-border" : n.clase}`}>{n.emoji} {n.label}</span>
      <h3 className={`mt-2 text-lg font-semibold ${elegido ? "line-through" : ""}`}>{deseo.titulo}</h3>
      {deseo.nota && <p className="mt-1 text-sm text-muted-foreground">{deseo.nota}</p>}
      {linkSeguro(deseo.link) && !elegido && <a href={deseo.link} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-w-0 max-w-full items-center gap-1 break-words text-sm font-semibold text-primary underline">Ver link <ExternalLink className="h-3 w-3 shrink-0" /></a>}
      <div className="mt-3">{children}</div>
    </article>
  );
}
