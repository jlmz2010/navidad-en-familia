import { describe, expect, it } from "vitest";
import { supabase } from "@/integrations/supabase/client";
import { MAX_DESEOS, guardarDeseo, type Sesion } from "./regalos";

const suite = process.env['WISH_QA'] === "1" ? describe : describe.skip;
suite("RPC real: tope de deseos", () => {
  it("niveles, extras hasta 10, reversión del 11, edición, borrado y personas independientes", async () => {
    const nombre = `QA F2.6 ${crypto.randomUUID()}`;
    const pin = `QA-${crypto.randomUUID()}`;
    const creado = await supabase.rpc("crear_circulo", { p_nombre: nombre, p_pin: pin });
    expect(creado.error).toBeNull();
    const c = creado.data as { ok: boolean; codigo: string; admin_token: string };
    expect(c.ok).toBe(true);
    try {
      const sesion: Sesion = { codigo: c.codigo, pin, persona: "Ana M.", nombreCirculo: nombre };
      const p = { p_codigo: c.codigo, p_pin: pin, p_persona: sesion.persona };
      const guardar = (nivel: string, id?: string, persona = sesion.persona) => supabase.rpc("guardar_deseo_c", {
        ...p, p_persona: persona, p_id: (id ?? null) as unknown as string,
        p_titulo: "QA deseo", p_nivel: nivel, p_link: "", p_nota: "",
      });
      const leer = async () => {
        const r = await supabase.rpc("mi_lista_c", p);
        expect(r.error).toBeNull();
        return (r.data as { deseos: { id: string }[] }).deseos;
      };
      const primero = (await guardar("sin_costo")).data as { ok: boolean; id: string };
      expect(primero.ok).toBe(true);
      expect((await guardar("sin_costo")).data).toMatchObject({ ok: false, error: "FALTA_NIVEL" });
      for (const nivel of ["muy_barato", "normal"]) expect((await guardar(nivel)).data).toMatchObject({ ok: true });
      for (let n = 4; n <= MAX_DESEOS; n++) expect((await guardar("normal")).data).toMatchObject({ ok: true });
      expect((await guardar("normal")).data).toMatchObject({ ok: false, error: "MAXIMO_10" });
      expect(await leer()).toHaveLength(MAX_DESEOS);
      await expect(guardarDeseo(sesion, { titulo: "QA once", nivel: "normal", link: "", nota: "" })).rejects.toThrow("Ya tienes 10 deseos, ¡es el máximo! Si quieres uno nuevo, borra o cambia alguno.");
      expect(await leer()).toHaveLength(MAX_DESEOS);
      expect((await guardar("sin_costo", primero.id)).data).toMatchObject({ ok: true });
      expect((await guardar("normal", primero.id)).data).toMatchObject({ ok: false, error: "FALTA_NIVEL" });
      expect((await guardar("sin_costo", undefined, "Beto R.")).data).toMatchObject({ ok: true });
      expect(await leer()).toHaveLength(MAX_DESEOS);
      const extra = (await leer()).find((d) => d.id !== primero.id);
      if (!extra) throw new Error("Falta deseo para borrar");
      expect((await supabase.rpc("borrar_deseo_c", { ...p, p_id: extra.id })).data).toMatchObject({ ok: true });
      expect(await leer()).toHaveLength(MAX_DESEOS - 1);
      // The removed wish may be the sole required level: restore that level.
      const actuales = (await supabase.rpc("mi_lista_c", p)).data as { deseos: { nivel: string }[] };
      const faltante = ["sin_costo", "muy_barato", "normal"].find((n) => !actuales.deseos.some((d) => d.nivel === n)) ?? "normal";
      expect((await guardar(faltante)).data).toMatchObject({ ok: true });
      expect(await leer()).toHaveLength(MAX_DESEOS);
    } finally {
      const borrado = await supabase.rpc("admin_borrar_circulo_c", { p_token: c.admin_token, p_confirmacion: nombre });
      expect(borrado.error).toBeNull();
      expect(borrado.data).toMatchObject({ ok: true });
    }
  }, 60000);
});
