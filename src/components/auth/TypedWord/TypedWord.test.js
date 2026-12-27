import { act, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import TypedWord from "./TypedWord";

let calmListener;

function stubMotion(reduce) {
  vi.stubGlobal("matchMedia", () => ({
    matches: reduce,
    addEventListener: (_type, listener) => (calmListener = listener),
    removeEventListener: vi.fn(),
  }));
}

const advance = (ms) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("vem do servidor já com a palavra final", () => {
  expect(renderToString(<TypedWord />)).toContain("projeto");
});

it("digita as palavras em ordem e, depois da última, recomeça pela primeira", () => {
  stubMotion(false);
  const { container } = render(<TypedWord />);

  const words = ["estudo", "trabalho", "projeto"];
  const seen = [];
  for (let ms = 0; ms < 12000; ms += 10) {
    advance(10);
    const text = container.textContent;
    if (words.includes(text) && seen.at(-1) !== text) seen.push(text);
  }

  // O primeiro "projeto" é a palavra que já está na tela antes de digitar.
  expect(seen.slice(0, 8)).toEqual(["projeto", ...words, ...words, "estudo"]);
});

it("para de digitar quando a pessoa sai da tela", () => {
  stubMotion(false);
  const { unmount } = render(<TypedWord />);
  advance(500);

  unmount();

  expect(vi.getTimerCount()).toBe(0);
});

it("com reduzir movimento, a palavra não muda", () => {
  stubMotion(true);
  const { container } = render(<TypedWord />);

  expect(vi.getTimerCount()).toBe(0);
  expect(container).toHaveTextContent(/^projeto$/);
});

it("para na palavra final se reduzir movimento for ligado no meio", () => {
  stubMotion(false);
  const { container } = render(<TypedWord />);
  advance(500);
  expect(container).not.toHaveTextContent(/^projeto$/);

  act(() => calmListener());

  expect(container).toHaveTextContent(/^projeto$/);
  expect(vi.getTimerCount()).toBe(0);
});
