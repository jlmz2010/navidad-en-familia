import { useCallback, useEffect, useState } from "react";
import { detectarDispositivo, type Dispositivo } from "@/lib/instalar-app";

type EventoInstalar = Event & {
  prompt: () => Promise<unknown>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
export type ResultadoInstalar = "aceptada" | "cancelada" | "sin-evento";

// El navegador lanza el evento una sola vez por página: se guarda aquí para que
// lo compartan la portada y la pantalla del círculo, con un único par de escuchas.
let eventoGuardado: EventoInstalar | null = null;
let instalada = false;
const suscriptores = new Set<() => void>();
const avisar = () => suscriptores.forEach((s) => s());
const alOfrecer = (e: Event) => { e.preventDefault(); eventoGuardado = e as EventoInstalar; avisar(); };
const alInstalar = () => { eventoGuardado = null; instalada = true; avisar(); };

function suscribir(fn: () => void) {
  if (suscriptores.size === 0) {
    window.addEventListener("beforeinstallprompt", alOfrecer);
    window.addEventListener("appinstalled", alInstalar);
  }
  suscriptores.add(fn);
  return () => {
    suscriptores.delete(fn);
    if (suscriptores.size === 0) {
      window.removeEventListener("beforeinstallprompt", alOfrecer);
      window.removeEventListener("appinstalled", alInstalar);
    }
  };
}

function abiertaComoApp() {
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return nav.standalone === true || window.matchMedia("(display-mode: standalone)").matches;
}

/** Solo para pruebas: olvida el evento y el estado guardados. */
export function reiniciarInstalarApp() { eventoGuardado = null; instalada = false; }

export function useInstalarApp() {
  // Valores iguales en servidor y cliente; lo real se decide después de montar.
  const [visible, setVisible] = useState(false);
  const [dispositivo, setDispositivo] = useState<Dispositivo>("escritorio");

  useEffect(() => {
    const actualizar = () => setVisible(!instalada && !abiertaComoApp());
    setDispositivo(detectarDispositivo(window.navigator.userAgent, window.navigator.maxTouchPoints ?? 0));
    actualizar();
    return suscribir(actualizar);
  }, []);

  const instalar = useCallback(async (): Promise<ResultadoInstalar> => {
    const evento = eventoGuardado;
    if (!evento) return "sin-evento";
    eventoGuardado = null; // cada evento sirve para una sola pregunta
    try {
      await evento.prompt();
      const { outcome } = await evento.userChoice;
      return outcome === "accepted" ? "aceptada" : "cancelada";
    } catch {
      return "sin-evento";
    }
  }, []);

  return { visible, dispositivo, instalar };
}
