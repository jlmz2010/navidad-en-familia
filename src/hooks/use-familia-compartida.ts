import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { familia, type DeseoFamilia, type Sesion } from "@/lib/regalos";

export function useFamiliaCompartida(sesion: Sesion | null) {
  const [lista, setLista] = useState<DeseoFamilia[] | null>(null);
  const generacion = useRef(0);

  const cargar = useCallback(async () => {
    const actual = ++generacion.current;
    if (!sesion) { setLista(null); return; }
    try {
      const datos = await familia(sesion);
      if (actual === generacion.current) setLista(datos);
    } catch (e) {
      if (actual === generacion.current) toast.error((e as Error).message);
    }
  }, [sesion]);

  useEffect(() => {
    setLista(null);
    void cargar();
    return () => { generacion.current += 1; };
  }, [cargar]);

  return { lista, cargar };
}
