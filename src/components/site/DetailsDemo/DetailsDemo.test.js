import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import DetailsDemo from "./DetailsDemo";

const item = (name) => screen.getByRole("button", { name });
const scene = () => screen.getByRole("img");

describe("demonstrações dos detalhes", () => {
  beforeEach(() => {
    render(<DetailsDemo />);
  });

  it("começa em Salva sozinho", () => {
    expect(item("Salva sozinho")).toHaveAttribute("aria-pressed", "true");
    expect(scene()).toHaveAccessibleName(/Salvo às 14:32/);
  });

  it("clicar troca a demonstração, e clicar de novo repete", async () => {
    await userEvent.click(item("Dá para desfazer"));
    expect(scene()).toHaveAccessibleName(/Desfazer/);
    const before = scene();
    await userEvent.click(item("Dá para desfazer"));
    expect(scene()).not.toBe(before);
  });

  it("o mouse em cima mostra; o toque espera o clique", () => {
    const area = item("Atraso à vista").closest("div");
    // O jsdom não tem PointerEvent completo: o tipo vai no próprio evento.
    const enter = (pointerType) => {
      const event = new MouseEvent("pointerover", { bubbles: true });
      Object.defineProperty(event, "pointerType", { value: pointerType });
      fireEvent(area, event);
    };
    enter("touch");
    expect(scene()).toHaveAccessibleName(/Salvo às/);
    enter("mouse");
    expect(scene()).toHaveAccessibleName(/selo Atrasado/);
  });
});
