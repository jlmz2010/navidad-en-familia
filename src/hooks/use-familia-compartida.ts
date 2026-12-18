import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { familia, type DeseoFamilia, type Sesion } from "@/lib/regalos";

export function useFamiliaCompartida(sesion: Sesion | null) {
  const [lista, setLista] = useState<DeseoFamilia[] | null>(null);

  const cargar = useCallback(async () => {
    if (!sesion) { setLista(null); return; }
    try {
      setLista(await familia(sesion));
    } catch (e) {
      toast.error((e as Error).message);
    }
  }, [sesion]);

  useEffect(() => {
    setLista(null);
    void cargar();
  }, [cargar]);

  return { lista, cargar };
}
