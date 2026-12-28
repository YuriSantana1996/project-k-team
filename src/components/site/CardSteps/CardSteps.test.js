import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { startScene } from "@/lib/landing/scene";
import { moveStep } from "@/lib/landing/stepRequest";
import CardSteps from "./CardSteps";

const step = (name) => screen.getByRole("button", { name });
const current = () => screen.getAllByRole("button").findIndex((b) => b.hasAttribute("aria-current"));
const move = (direction) => {
  let moved;
  act(() => {
    moved = moveStep(direction);
  });
  return moved;
};

afterEach(() => {
  delete document.documentElement.dataset.navigated;
  delete document.documentElement.dataset.direction;
});

describe("passos do card", () => {
  it("começa no primeiro passo, com o print dele", () => {
    render(<CardSteps />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(current()).toBe(0);
    expect(screen.getByRole("img")).toHaveAccessibleName(/^Card aberto com título/);
  });

  it("clicar em um passo troca a parte do card", async () => {
    render(<CardSteps />);
    await userEvent.click(step(/Guarde o que você fez/));
    expect(current()).toBe(2);
    expect(screen.getByRole("img")).toHaveAccessibleName(/três prints anexados/);
  });

  it("avança e volta por pedido de fora, e recusa quando acabam os passos", () => {
    render(<CardSteps />);
    expect(move(-1)).toBe(false);
    expect(move(1)).toBe(true);
    expect(move(1)).toBe(true);
    expect(current()).toBe(2);
    expect(move(1)).toBe(false);
    expect(move(-1)).toBe(true);
    expect(current()).toBe(1);
  });

  it("quem chega rolando para trás começa no último passo", () => {
    startScene("back");
    render(<CardSteps />);
    expect(current()).toBe(2);
  });

  it("ao sair da página, ninguém mais responde", () => {
    render(<CardSteps />).unmount();
    expect(moveStep(1)).toBe(false);
  });
});
