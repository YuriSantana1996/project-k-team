import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import DemoPhone from "./DemoPhone";

let observed;

function setup({ wide = true, reduced = false } = {}) {
  vi.stubGlobal("matchMedia", (query) => ({
    matches: query.includes("reduced-motion") ? reduced : wide,
  }));
  return render(<DemoPhone />);
}

const appear = () => act(() => observed([{ isIntersecting: true }]));
const wait = (ms) => act(() => vi.advanceTimersByTimeAsync(ms));
const sheet = () => document.querySelector('[aria-label^="Card aberto"]');
const isOpen = () => sheet().hasAttribute("data-open");
const card = () => screen.getByRole("button", { name: /Rotina de backup semanal/ });

beforeEach(() => {
  vi.useFakeTimers();
  Element.prototype.scrollTo = vi.fn();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback) {
        observed = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete Element.prototype.scrollTo;
});

describe("K-TEAM no celular", () => {
  it("parado, é uma imagem com descrição e sem botões", () => {
    render(<DemoPhone alt="Coluna Banco Dev" column={1} />);
    expect(screen.getByRole("img")).toHaveAccessibleName("Coluna Banco Dev");
    expect(document.querySelector("button, [tabindex]")).toBeNull();
  });

  it("tocar em um card abre o painel dele; Esc fecha e devolve o foco", async () => {
    setup({ wide: false });
    const button = card();
    fireEvent.click(button);
    expect(isOpen()).toBe(true);
    expect(sheet()).toHaveAccessibleName(/Rotina de backup semanal/);
    expect(screen.getByRole("button", { name: "Fechar o card" })).toHaveFocus();
    fireEvent.keyDown(sheet(), { key: "Escape" });
    await wait(50);
    expect(isOpen()).toBe(false);
    expect(button).toHaveFocus();
  });

  it("no computador, desliza, volta, abre e fecha o card, sem roubar o foco", async () => {
    setup();
    appear();
    await wait(750);
    expect(Element.prototype.scrollTo).toHaveBeenCalledTimes(1);
    await wait(2100);
    expect(Element.prototype.scrollTo).toHaveBeenCalledTimes(2);
    expect(isOpen()).toBe(true);
    expect(document.body).toHaveFocus();
    await wait(2400);
    expect(isOpen()).toBe(false);
  });

  it("quem mexe interrompe a demonstração", async () => {
    setup();
    appear();
    await wait(750);
    fireEvent.pointerDown(card());
    await wait(4000);
    expect(isOpen()).toBe(false);
  });

  it.each([
    ["no celular", { wide: false }],
    ["com movimento reduzido", { reduced: true }],
  ])("%s, nada acontece sozinho", async (_, options) => {
    setup(options);
    if (!options.reduced) appear();
    await wait(5000);
    expect(Element.prototype.scrollTo).not.toHaveBeenCalled();
    expect(isOpen()).toBe(false);
  });
});
