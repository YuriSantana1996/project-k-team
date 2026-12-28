import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import DemoBoard from "./DemoBoard";

let observed;

function setup({ wide = true, reduced = false } = {}) {
  vi.stubGlobal("matchMedia", (query) => ({
    matches: query.includes("reduced-motion") ? reduced : wide,
  }));
  return render(<DemoBoard />);
}

const appear = (isIntersecting = true) => act(() => observed([{ isIntersecting }]));
const wait = (ms) => act(() => vi.advanceTimersByTimeAsync(ms));
const hero = () => document.querySelector('[data-card="checkout"]');
const columnOfHero = () => hero().closest("[data-column]").dataset.column;
// O jsdom não tem AnimationEvent, e nele o React escuta o nome com prefixo.
const land = () => fireEvent(hero(), new Event("webkitAnimationEnd", { bubbles: true }));

beforeEach(() => {
  vi.useFakeTimers();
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
});

describe("quadro da home", () => {
  it("é uma imagem com descrição, sem nada que receba foco", () => {
    setup();
    expect(screen.getByRole("img")).toHaveAccessibleName(/Página de checkout anda/);
    expect(document.querySelector("a, button, [tabindex]")).toBeNull();
  });

  it("no computador, o card vai para Publicado e só é concluído ao pousar", async () => {
    setup();
    expect(columnOfHero()).toBe("producao");
    appear();
    await wait(700);
    expect(columnOfHero()).toBe("publicado");
    expect(hero()).toHaveTextContent("5/5");
    expect(hero()).not.toHaveTextContent("Concluído");
    land();
    expect(hero()).toHaveTextContent("Concluído");
    expect(hero()).not.toHaveTextContent("Atrasado");
  });

  it("em tela menor, anda uma coluna", async () => {
    setup({ wide: false });
    appear();
    await wait(700);
    land();
    expect(columnOfHero()).toBe("banco");
    expect(hero()).not.toHaveTextContent("Concluído");
  });

  it("não começa fora da tela", async () => {
    setup();
    appear();
    await wait(300);
    appear(false);
    await wait(2000);
    expect(columnOfHero()).toBe("producao");
  });

  it("espera a viagem entre páginas terminar", async () => {
    let finish;
    document.activeViewTransition = { finished: new Promise((resolve) => (finish = resolve)) };
    setup();
    appear();
    await wait(2000);
    expect(columnOfHero()).toBe("producao");
    finish();
    await wait(0);
    expect(columnOfHero()).toBe("publicado");
    delete document.activeViewTransition;
  });

  it("com movimento reduzido, já aparece concluído", async () => {
    setup({ reduced: true });
    await wait(0);
    expect(columnOfHero()).toBe("publicado");
    expect(hero()).toHaveTextContent("Concluído");
    expect(hero()).not.toHaveAttribute("data-motion");
  });
});
