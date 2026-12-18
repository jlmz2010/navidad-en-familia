import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { familia, type DeseoFamilia, type Sesion } from "@/lib/regalos";
import { useFamiliaCompartida } from "./use-familia-compartida";

vi.mock("@/lib/regalos", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/regalos")>();
  return { ...actual, familia: vi.fn() };
});

const sesion = (persona: string): Sesion => ({
  codigo: `prueba-${persona}`, pin: "prueba", persona, nombreCirculo: "Círculo de prueba",
});
const deseo = (id: string): DeseoFamilia => ({
  id, persona: "Ana M.", estado: "mio", titulo: `Regalo ${id}`, nivel: "normal", link: null, nota: null,
});

describe("useFamiliaCompartida", () => {
  it("descarta una respuesta de la sesión anterior después de cambiar de persona", async () => {
    const pendientes = new Map<string, (lista: DeseoFamilia[]) => void>();
    vi.mocked(familia).mockImplementation((s) => new Promise((resolve) => pendientes.set(s.persona, resolve)));
    const ana = sesion("Ana M.");
    const beto = sesion("Beto R.");
    type Props = { sesion: Sesion | null };
    const { result, rerender } = renderHook(({ sesion: s }: Props) => useFamiliaCompartida(s), {
      initialProps: { sesion: ana } as Props,
    });

    rerender({ sesion: null });
    rerender({ sesion: beto });
    const resolverBeto = pendientes.get("Beto R.");
    const resolverAna = pendientes.get("Ana M.");
    if (!resolverBeto || !resolverAna) throw new Error("Faltan respuestas pendientes de prueba");

    await act(async () => { resolverBeto([deseo("beto")]); });
    expect(result.current.lista).toEqual([deseo("beto")]);

    await act(async () => { resolverAna([deseo("ana")]); });
    expect(result.current.lista).toEqual([deseo("beto")]);
  });
});
