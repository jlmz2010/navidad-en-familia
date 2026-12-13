import { describe, it, expect } from "vitest";
import { nivelesPermitidos, linkSeguro } from "./regalos";

describe("nivelesPermitidos", () => {
  it("con lista vacía permite los 3 niveles", () => expect(nivelesPermitidos([]).length).toBe(3));
  it("el segundo deseo no puede repetir nivel", () =>
    expect(nivelesPermitidos([{ nivel: "normal" }])).toEqual(["sin_costo", "muy_barato"]));
  it("el tercero solo permite el nivel faltante", () =>
    expect(nivelesPermitidos([{ nivel: "normal" }, { nivel: "sin_costo" }])).toEqual(["muy_barato"]));
  it("editar uno de los tres no permite duplicar los otros", () =>
    expect(nivelesPermitidos([{ nivel: "muy_barato" }, { nivel: "normal" }])).toEqual(["sin_costo"]));
  it("editar cuatro deseos no puede eliminar el único nivel obligatorio", () =>
    expect(nivelesPermitidos([{ nivel: "normal" }, { nivel: "normal" }, { nivel: "muy_barato" }])).toEqual(["sin_costo"]));
  it("con 3 deseos del mismo nivel... no puede pasar: con 2 iguales solo deja el que falta", () =>
    expect(nivelesPermitidos([{ nivel: "normal" }, { nivel: "normal" }])).toEqual(["sin_costo", "muy_barato"]));
  it("con los 3 niveles cubiertos, los extras pueden ser de cualquiera", () =>
    expect(nivelesPermitidos([{ nivel: "normal" }, { nivel: "sin_costo" }, { nivel: "muy_barato" }]).length).toBe(3));
  it("con 4 o más deseos se pueden agregar más de cualquier nivel", () =>
    expect(nivelesPermitidos([{ nivel: "normal" }, { nivel: "sin_costo" }, { nivel: "muy_barato" }, { nivel: "normal" }, { nivel: "normal" }]).length).toBe(3));
});

describe("links", () => {
  it.each(["http://example.com", "https://example.com/a", "HTTPS://example.com"])('permite %s', (url) => expect(linkSeguro(url)).toBe(true));
  it.each(["javascript:alert(1)", "data:text/html,test", "ftp://example.com", "//example.com", "no-es-un-link", "https://", "https://example.com\\test"])('rechaza %s', (url) => expect(linkSeguro(url)).toBe(false));
});
