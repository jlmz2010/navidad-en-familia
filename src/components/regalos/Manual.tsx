import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const PASOS: { titulo: string; texto: string }[] = [
  {
    titulo: "1. Crea el círculo",
    texto:
      "Una sola persona lo crea: le pone nombre y un PIN de mínimo 6 caracteres. Te da el link, el PIN y una clave de administrador. Guárdalos, solo se muestran una vez.",
  },
  {
    titulo: "2. Invita a tu familia",
    texto: "Manda el link por WhatsApp y el PIN en otro mensaje.",
  },
  {
    titulo: "3. Entra",
    texto:
      "Abre el link, escribe el PIN (toca el ojito para verlo), tu nombre y la inicial de tu apellido. Usa siempre los mismos para ver tu lista.",
  },
  {
    titulo: "4. Arma tu lista",
    texto:
      "En Mi lista pon 3 deseos, uno de cada nivel: 💌 Sin costo, 🍬 Muy barato y 🎁 Normal. Después, agrega extras de cualquier nivel, hasta 10 deseos por persona. Puedes poner un link y una nota.",
  },
  {
    titulo: "5. Ve las listas de los demás",
    texto:
      "En Familia toca «Yo lo regalo» para apartar un deseo. Los demás lo ven como «Ya elegido». Si cambias de idea, toca «Deshacer».",
  },
  {
    titulo: "6. Es sorpresa",
    texto: "Nadie ve si sus propios deseos ya fueron elegidos.",
  },
];

export function Manual({ claro = false }: { claro?: boolean }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="link"
          className={`h-auto gap-2 px-0 text-base font-semibold underline ${claro ? "text-primary-foreground" : "text-muted-foreground"}`}
        >
          <BookOpen className="h-4 w-4" />
          ¿Cómo funciona?
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] max-w-[calc(100%-2rem)] overflow-y-auto rounded-3xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl">¿Cómo funciona?</DialogTitle>
          <DialogDescription>Regalar es opcional, aquí no hay presión 💛</DialogDescription>
        </DialogHeader>
        <ol className="space-y-4">
          {PASOS.map((p) => (
            <li key={p.titulo}>
              <p className="font-bold">{p.titulo}</p>
              <p className="text-sm text-muted-foreground">{p.texto}</p>
            </li>
          ))}
        </ol>
        <div className="space-y-2 rounded-2xl bg-muted p-4 text-sm">
          <p>
            <b>¿Se te olvidó el PIN?</b> Pídeselo a quien creó el círculo.
          </p>
          <p>
            <b>¿Te equivocaste 5 veces?</b> Espera unos 15 minutos e intenta de nuevo.
          </p>
          <p>
            <b>¿Creaste el círculo?</b> Con la clave de administrador, en «Soy administrador»,
            puedes quitar personas, cambiar el PIN o borrar el círculo.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
