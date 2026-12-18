import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { toast } from "sonner";
import { reiniciarInstalarApp } from "@/hooks/use-instalar-app";
import { AVISO_INSTALADA, NOTA_ENTRAR, TEXTO_BOTON_INSTALAR } from "@/lib/instalar-app";
import { InstalarApp } from "./InstalarApp";

vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

function ofrecerInstalacion(outcome: "accepted" | "dismissed") {
  const evento = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
    prompt: vi.fn(() => Promise.resolve()),
    userChoice: Promise.resolve({ outcome }),
  });
  act(() => { window.dispatchEvent(evento); });
  return evento;
}
const boton = () => screen.getByRole("button", { name: TEXTO_BOTON_INSTALAR });

afterEach(() => { cleanup(); reiniciarInstalarApp(); vi.clearAllMocks(); vi.restoreAllMocks(); });

describe("InstalarApp", () => {
  it("sin evento del navegador abre los pasos", async () => {
    render(<InstalarApp />);
    fireEvent.click(boton());
    expect(await screen.findByText(NOTA_ENTRAR)).toBeInTheDocument();
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("con evento pregunta al navegador y avisa si la persona acepta", async () => {
    render(<InstalarApp />);
    const evento = ofrecerInstalacion("accepted");
    expect(evento.defaultPrevented).toBe(true);
    fireEvent.click(boton());
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith(AVISO_INSTALADA));
    expect(evento.prompt).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(NOTA_ENTRAR)).not.toBeInTheDocument();
  });

  it("si la persona cancela no pasa nada", async () => {
    render(<InstalarApp />);
    const evento = ofrecerInstalacion("dismissed");
    fireEvent.click(boton());
    await waitFor(() => expect(evento.prompt).toHaveBeenCalled());
    await act(async () => { await evento.userChoice; });
    expect(toast.success).not.toHaveBeenCalled();
    expect(screen.queryByText(NOTA_ENTRAR)).not.toBeInTheDocument();
  });

  it("conserva el evento al pasar de la portada al círculo", async () => {
    const portada = render(<InstalarApp />);
    const evento = ofrecerInstalacion("accepted");
    portada.unmount();
    render(<InstalarApp />);
    fireEvent.click(boton());
    await waitFor(() => expect(evento.prompt).toHaveBeenCalledTimes(1));
  });

  it("se oculta si ya está abierta como app instalada", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query) => ({ matches: query.includes("standalone"), media: query, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList,
    );
    render(<InstalarApp />);
    expect(screen.queryByRole("button", { name: TEXTO_BOTON_INSTALAR })).not.toBeInTheDocument();
  });

  it("se oculta cuando el navegador avisa que se instaló", () => {
    render(<InstalarApp />);
    act(() => { window.dispatchEvent(new Event("appinstalled")); });
    expect(screen.queryByRole("button", { name: TEXTO_BOTON_INSTALAR })).not.toBeInTheDocument();
  });
});
