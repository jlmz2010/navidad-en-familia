import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { TarjetaFamilia } from "@/components/regalos/TarjetaFamilia";
import { apartar, soltar, type DeseoFamilia, type Sesion } from "@/lib/regalos";

type Props = {
  sesion: Sesion;
  lista: DeseoFamilia[] | null;
  cargar: () => Promise<void>;
};

export function Familia({ sesion, lista, cargar }: Props) {
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [confirmar, setConfirmar] = useState<DeseoFamilia | null>(null);

  if (!lista) return <p className="py-10 text-center text-muted-foreground">Cargando a la familia…</p>;
  if (!lista.length) return <p className="py-10 text-center text-muted-foreground">Todavía nadie más ha escrito su lista. ¡Pásales el link del círculo! 🎄</p>;

  const grupos = lista.reduce<Record<string, DeseoFamilia[]>>((acc, d) => ((acc[d.persona] ??= []).push(d), acc), {});

  async function accion(d: DeseoFamilia) {
    setOcupado(d.id);
    try {
      if (d.estado === "mio") { await soltar(sesion, d.id); toast("Listo, quedó libre otra vez."); }
      else {
        await apartar(sesion, d.id);
        setConfirmar(null);
        toast.success("¡Qué bonito! Ya es tuyo 🎁", { duration: 5000, action: { label: "Deshacer", onClick: () => {
          void soltar(sesion, d.id).then(() => { toast("Listo, quedó libre otra vez."); return cargar(); }).catch((e) => toast.error(e.message));
        } } });
      }
    } catch (e) { toast.error((e as Error).message); }
    await cargar(); setOcupado(null);
  }

  return (
    <section className="min-w-0 space-y-6 break-words [overflow-wrap:anywhere]">
      <p className="rounded-2xl bg-muted p-4 text-sm">Si te late regalarle algo a alguien, apártalo aquí para no repetir. Si no, ¡no pasa nada! Lo importante es estar juntos 💛</p>
      {Object.entries(grupos).map(([persona, deseos]) => (
        <div key={persona}>
          <h2 className="mb-2 text-2xl font-bold">{persona}</h2>
          <div className="space-y-3">
            {deseos.map((d) => (
              <TarjetaFamilia key={d.id} deseo={d}>
                {d.estado === "elegido" ? <p className="text-sm font-semibold">Ya elegido</p>
                  : d.estado === "mio" ? (
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-secondary">✓ Tú lo regalas</p>
                      <Button variant="ghost" size="sm" disabled={ocupado === d.id} onClick={() => accion(d)}>Deshacer</Button>
                    </div>
                  ) : <Button variant="secondary" disabled={ocupado === d.id} onClick={() => setConfirmar(d)} className="w-full rounded-xl font-bold">Yo lo regalo</Button>}
              </TarjetaFamilia>
            ))}
          </div>
        </div>
      ))}
      <Dialog open={!!confirmar} onOpenChange={(o) => { if (!o && !ocupado) setConfirmar(null); }}>
        <DialogContent className="max-w-sm rounded-3xl">
          <DialogHeader><DialogTitle className="break-words [overflow-wrap:anywhere]">¿Quieres regalarle esto a {confirmar?.persona}?</DialogTitle><DialogDescription className="break-words [overflow-wrap:anywhere]">{confirmar?.titulo}</DialogDescription></DialogHeader>
          <Button disabled={!!ocupado} onClick={() => { if (confirmar) void accion(confirmar); }}>Sí, lo regalo</Button>
          <Button variant="outline" disabled={!!ocupado} onClick={() => setConfirmar(null)}>Cancelar</Button>
        </DialogContent>
      </Dialog>
    </section>
  );
}
