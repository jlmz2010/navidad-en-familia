export type Dispositivo = "ios" | "android" | "escritorio";

/** Función pura: el iPad moderno se presenta como Mac, pero con pantalla táctil. */
export function detectarDispositivo(userAgent: string, maxTouchPoints: number): Dispositivo {
  if (/iPhone|iPad|iPod/i.test(userAgent)) return "ios";
  if (/Macintosh/i.test(userAgent) && maxTouchPoints > 1) return "ios";
  if (/Android/i.test(userAgent)) return "android";
  return "escritorio";
}

export const TEXTO_BOTON_INSTALAR = "📲 Crear app en mi teléfono";
export const AVISO_INSTALADA = "¡Listo! Busca el ícono del regalo en tu pantalla de inicio 🎁";
export const NOTA_NAVEGADOR =
  "Si abriste el link desde WhatsApp u otra app, ábrelo primero en tu navegador (Safari o Chrome) y luego sigue estos pasos.";
export const NOTA_ENTRAR = "Si al abrir la app nueva te pide entrar, usa tu mismo link y PIN.";

export const PASOS_INSTALAR: Record<Dispositivo, { titulo: string; pasos: string[] }> = {
  ios: {
    titulo: "En iPhone o iPad",
    pasos: [
      "Toca el botón Compartir (el cuadrito con la flechita hacia arriba).",
      "Baja y elige Agregar a pantalla de inicio.",
      "Toca Agregar.",
    ],
  },
  android: {
    titulo: "En Android",
    pasos: [
      "Toca los tres puntitos del navegador.",
      "Elige Instalar app o Agregar a pantalla de inicio.",
      "Confirma.",
    ],
  },
  escritorio: {
    titulo: "En tu computadora",
    pasos: [
      "Abre el menú de tu navegador.",
      "Elige Instalar app o Crear acceso directo.",
      "Confirma.",
    ],
  },
};
