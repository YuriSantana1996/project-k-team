import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import DemoBoards from "./DemoBoards";

const names = () => screen.getAllByRole("listitem").map((item) => item.dataset.flip);
const chip = (name) => screen.getByRole("button", { name });

afterEach(() => {
  delete Element.prototype.animate;
  vi.unstubAllGlobals();
});

function setup({ reduced = false } = {}) {
  vi.stubGlobal("matchMedia", () => ({ matches: reduced }));
  Element.prototype.animate = vi.fn(() => ({ cancel: vi.fn() }));
  render(<DemoBoards />);
}

describe("filtro da página Quadros", () => {
  it("começa com todos os quadros, sem animar", () => {
    setup();
    expect(names()).toHaveLength(6);
    expect(chip("Todos")).toHaveAttribute("aria-pressed", "true");
    expect(Element.prototype.animate).not.toHaveBeenCalled();
  });

  it("mostra só o contexto escolhido e volta para todos", async () => {
    setup();
    await userEvent.click(chip("Estudo"));
    expect(names()).toEqual(["Estudo de SQL", "Inglês técnico para ler documentação"]);
    expect(chip("Estudo")).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(chip("Todos"));
    expect(names()).toHaveLength(6);
    expect(Element.prototype.animate).toHaveBeenCalled();
  });

  it("com movimento reduzido, a troca é imediata", async () => {
    setup({ reduced: true });
    await userEvent.click(chip("Venda"));
    await userEvent.click(chip("Todos"));
    expect(names()).toHaveLength(6);
    expect(Element.prototype.animate).not.toHaveBeenCalled();
  });
});
