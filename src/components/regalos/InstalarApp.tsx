import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useInstalarApp } from "@/hooks/use-instalar-app";
import { AVISO_INSTALADA, NOTA_ENTRAR, NOTA_NAVEGADOR, PASOS_INSTALAR, TEXTO_BOTON_INSTALAR } from "@/lib/instalar-app";

export function InstalarApp({ className = "" }: { className?: string }) {
  const { visible, dispositivo, instalar } = useInstalarApp();
  const [abierto, setAbierto] = useState(false);
  if (!visible) return null;
  const guia = PASOS_INSTALAR[dispositivo];

  async function tocar() {
    const resultado = await instalar();
    if (resultado === "aceptada") toast.success(AVISO_INSTALADA);
    else if (resultado === "sin-evento") setAbierto(true);
  }

  return (
    <>
      <Button type="button" variant="outline" onClick={() => void tocar()} className={`h-12 w-full rounded-xl bg-card text-base font-bold text-card-foreground ${className}`}>
        {TEXTO_BOTON_INSTALAR}
      </Button>
      <Dialog open={abierto} onOpenChange={setAbierto}>
        <DialogContent className="max-h-[85vh] max-w-[calc(100%-2rem)] overflow-y-auto rounded-3xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl">Crear app en mi teléfono</DialogTitle>
            <DialogDescription>{guia.titulo}, son tres pasos:</DialogDescription>
          </DialogHeader>
          <ol className="list-decimal space-y-3 pl-6 text-base marker:font-bold">
            {guia.pasos.map((p) => <li key={p} className="break-words">{p}</li>)}
          </ol>
          <div className="space-y-2 rounded-2xl bg-muted p-4 text-sm">
            <p>{NOTA_NAVEGADOR}</p>
            <p>{NOTA_ENTRAR}</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
