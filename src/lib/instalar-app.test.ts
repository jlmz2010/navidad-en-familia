import { readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { detectarDispositivo, PASOS_INSTALAR, TEXTO_BOTON_INSTALAR } from "./instalar-app";

const UA = {
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  ipadViejo: "Mozilla/5.0 (iPad; CPU OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1",
  mac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  windows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
};

describe("detectarDispositivo", () => {
  it("reconoce iPhone", () => expect(detectarDispositivo(UA.iphone, 5)).toBe("ios"));
  it("reconoce iPad clásico", () => expect(detectarDispositivo(UA.ipadViejo, 5)).toBe("ios"));
  it("reconoce el iPad moderno, que se presenta como Mac con pantalla táctil", () =>
    expect(detectarDispositivo(UA.mac, 5)).toBe("ios"));
  it("una Mac sin pantalla táctil es escritorio", () => expect(detectarDispositivo(UA.mac, 0)).toBe("escritorio"));
  it("reconoce Android", () => expect(detectarDispositivo(UA.android, 5)).toBe("android"));
  it("Windows es escritorio, aunque tenga pantalla táctil", () =>
    expect(detectarDispositivo(UA.windows, 10)).toBe("escritorio"));
});

describe("textos de instalación", () => {
  it("usa el texto exacto del botón y tres pasos por dispositivo", () => {
    expect(TEXTO_BOTON_INSTALAR).toBe("📲 Crear app en mi teléfono");
    for (const guia of Object.values(PASOS_INSTALAR)) expect(guia.pasos).toHaveLength(3);
  });
});

describe("manifiesto", () => {
  const texto = readFileSync("public/manifest.webmanifest", "utf8");
  const m = JSON.parse(texto) as { start_url: string; scope: string; display: string; icons: { src: string; sizes: string; purpose: string }[] };

  it("usa rutas relativas para servir igual en la raíz y bajo un subdirectorio", () => {
    expect(m.start_url).toBe("./");
    expect(m.scope).toBe("./");
    expect(m.display).toBe("standalone");
    for (const i of m.icons) expect(i.src).not.toMatch(/^(\/|https?:)/);
  });
  it("declara 192 y 512, cada uno como any y maskable, con archivos ligeros", () => {
    expect(m.icons.map((i) => `${i.sizes} ${i.purpose}`).sort()).toEqual(
      ["192x192 any", "192x192 maskable", "512x512 any", "512x512 maskable"],
    );
    for (const i of m.icons) expect(statSync(`public/${i.src}`).size).toBeLessThan(60 * 1024);
  });
  it("no lleva códigos de círculo, tokens ni hashes", () => {
    expect(texto).not.toMatch(/[A-Za-z0-9_-]{22}/);
    expect(texto).not.toMatch(/#\/(c|admin)\//);
  });
});
