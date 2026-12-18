import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { TarjetaFamilia } from "@/components/regalos/TarjetaFamilia";
import { misRegalos, soltar, type DeseoFamilia, type Sesion } from "@/lib/regalos";

type Props = {
  sesion: Sesion;
  lista: DeseoFamilia[] | null;
  cargar: () => Promise<void>;
};

export function MisRegalos({ sesion, lista, cargar }: Props) {
  const [ocupado, setOcupado] = useState<string | null>(null);

  if (!lista) return <p className="py-10 text-center text-muted-foreground">Cargando tus regalos…</p>;

  const grupos = misRegalos(lista);
  const total = grupos.reduce((suma, grupo) => suma + grupo.deseos.length, 0);

  async function deshacer(d: DeseoFamilia) {
    setOcupado(d.id);
    try {
      await soltar(sesion, d.id);
      toast("Listo, quedó libre otra vez.");
      await cargar();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setOcupado(null);
    }
  }

  return (
    <section className="min-w-0 space-y-6 break-words [overflow-wrap:anywhere]">
      <p className="rounded-2xl bg-muted p-4 text-sm">Aquí ves lo que ya elegiste regalar. Si cambias de idea, toca Deshacer.</p>
      {!grupos.length ? (
        <p className="py-10 text-center text-muted-foreground">Todavía no has elegido ningún regalo. Ve a la pestaña Familia y toca "Yo lo regalo" en lo que te guste. Es opcional 💛</p>
      ) : (
        <>
          {grupos.map(({ persona, deseos }) => (
            <div key={persona}>
              <h2 className="mb-2 text-2xl font-bold">{persona}</h2>
              <div className="space-y-3">
                {deseos.map((d) => (
                  <TarjetaFamilia key={d.id} deseo={d}>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-secondary">✓ Tú lo regalas</p>
                      <Button variant="ghost" size="sm" disabled={ocupado === d.id} onClick={() => void deshacer(d)}>Deshacer</Button>
                    </div>
                  </TarjetaFamilia>
                ))}
              </div>
            </div>
          ))}
          <p className="rounded-2xl bg-muted p-4 text-center text-sm font-semibold">
            Regalas {total} {total === 1 ? "cosa" : "cosas"} a {grupos.length} {grupos.length === 1 ? "persona" : "personas"}
          </p>
        </>
      )}
    </section>
  );
}
