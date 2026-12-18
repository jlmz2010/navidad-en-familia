import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Entrada } from "@/components/regalos/Entrada";
import { MiLista } from "@/components/regalos/MiLista";
import { Familia } from "@/components/regalos/Familia";
import { MisRegalos } from "@/components/regalos/MisRegalos";
import { Manual } from "@/components/regalos/Manual";
import { InstalarApp } from "@/components/regalos/InstalarApp";
import { useFamiliaCompartida } from "@/hooks/use-familia-compartida";
import { escucharSesionInvalida } from "@/lib/regalos";
import { leerSesion, leerIdentidad, guardarSesion, descartarSesionVieja, type Identidad, type Sesion } from "@/lib/sesion-circulo";
import { extraerToken, entregarToken } from "@/lib/admin-circulo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Navidad en Familia · Tu círculo de regalos" },
      { name: "description", content: "Entra a tu círculo privado con su link y PIN para compartir deseos de Navidad. Regalar es opcional." },
      { property: "og:title", content: "Navidad en Familia · Tu círculo de regalos" },
      { property: "og:description", content: "Comparte tus deseos de Navidad en un círculo privado, sin cuentas y sin presión." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const [listo, setListo] = useState(false);
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [identidad, setIdentidad] = useState<Identidad>({ nombre: "", inicial: "" });
  const [aviso, setAviso] = useState<string | null>(null);
  const { lista: listaFamilia, cargar: cargarFamilia } = useFamiliaCompartida(sesion);
  const totalMisRegalos = listaFamilia?.filter((d) => d.estado === "mio").length ?? 0;
  useEffect(() => {
    const detectarAdmin = () => {
      const t = extraerToken(window.location.hash);
      if (!t) return;
      entregarToken(t);
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      void navigate({ to: "/admin", replace: true });
    };
    detectarAdmin(); window.addEventListener("hashchange", detectarAdmin);
    const vieja = descartarSesionVieja();
    if (vieja) { guardarSesion(null); setAviso("Ahora se entra con el link del círculo y su PIN"); }
    else setSesion(leerSesion());
    setIdentidad(leerIdentidad()); setListo(true);
    const cancelar = escucharSesionInvalida((mensaje) => {
      guardarSesion(null); setIdentidad(leerIdentidad()); setSesion(null); setAviso(mensaje);
    });
    return () => { cancelar(); window.removeEventListener("hashchange", detectarAdmin); };
  }, [navigate]);

  if (!listo) return <div className="min-h-screen bg-hero" />;
  if (!sesion) return <Entrada identidad={identidad} aviso={aviso} onEntrar={(s) => { guardarSesion(s); setAviso(null); setSesion(s); }} />;

  return (
    <main className="mx-auto min-h-screen max-w-md px-4 pb-16">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-5">
        <div className="min-w-0 break-words">
          <p className="text-sm text-muted-foreground">¡Hola, {sesion.persona}! 🎄</p>
          <h1 className="text-2xl font-bold [overflow-wrap:anywhere]">{sesion.nombreCirculo}</h1>
        </div>
        <Button variant="link" className="shrink-0 text-sm font-semibold text-muted-foreground underline" onClick={() => { guardarSesion(null); setIdentidad(leerIdentidad()); setSesion(null); setAviso(null); window.history.replaceState(null, "", window.location.pathname + window.location.search); }}>Salir</Button>
      </header>
      <Tabs defaultValue="mi">
        <TabsList className="mb-5 grid h-12 w-full grid-cols-3 rounded-xl">
          <TabsTrigger value="mi" className="min-w-0 rounded-lg px-1 text-sm">Mi lista</TabsTrigger>
          <TabsTrigger value="familia" className="min-w-0 rounded-lg px-1 text-sm">Familia</TabsTrigger>
          <TabsTrigger value="regalos" className="min-w-0 rounded-lg px-1 text-sm">Mis regalos{totalMisRegalos > 0 ? ` (${totalMisRegalos})` : ""}</TabsTrigger>
        </TabsList>
        <TabsContent value="mi"><MiLista sesion={sesion} /></TabsContent>
        <TabsContent value="familia"><Familia sesion={sesion} lista={listaFamilia} cargar={cargarFamilia} /></TabsContent>
        <TabsContent value="regalos"><MisRegalos sesion={sesion} lista={listaFamilia} cargar={cargarFamilia} /></TabsContent>
      </Tabs>
      <InstalarApp className="mt-8" />
      <div className="mt-3 flex flex-wrap items-center gap-x-6"><Manual /><Button asChild variant="link" className="px-0 text-muted-foreground"><Link to="/admin">Soy administrador</Link></Button></div>
    </main>
  );
}
