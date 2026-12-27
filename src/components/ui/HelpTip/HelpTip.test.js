import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it } from "vitest";
import HelpTip from "./HelpTip";

let user;
beforeEach(() => {
  user = userEvent.setup();
  render(
    <>
      <HelpTip label="O que é a esteira?">Ela move o card.</HelpTip>
      <input aria-label="Outro campo" />
    </>,
  );
});

const button = () => screen.getByRole("button", { name: "O que é a esteira?" });
const tip = () => screen.queryByText("Ela move o card.");
const mouse = { pointerType: "mouse" };

it("abre com o mouse, sem tirar o foco de onde a pessoa está, e fecha ao sair", async () => {
  const field = screen.getByLabelText("Outro campo");
  field.focus();
  expect(tip()).not.toBeInTheDocument();

  fireEvent.pointerEnter(button(), mouse);
  await waitFor(() => expect(tip()).toBeInTheDocument());
  expect(field).toHaveFocus();

  fireEvent.pointerLeave(button(), mouse);
  await waitFor(() => expect(tip()).not.toBeInTheDocument());
  expect(field).toHaveFocus();
});

it("continua aberto com o mouse em cima do balão", async () => {
  fireEvent.pointerEnter(button(), mouse);
  await waitFor(() => expect(tip()).toBeInTheDocument());
  fireEvent.pointerLeave(button(), mouse);
  fireEvent.pointerEnter(tip(), mouse);
  await new Promise((resolve) => setTimeout(resolve, 300));
  expect(tip()).toBeInTheDocument();
});

it("clicar com o mouse em cima não fecha o que o hover abriu", async () => {
  fireEvent.pointerEnter(button(), mouse);
  await waitFor(() => expect(tip()).toBeInTheDocument());
  fireEvent.click(button());
  expect(tip()).toBeInTheDocument();
});

it("no toque, abre e fecha tocando no botão", async () => {
  const tap = () => {
    fireEvent.pointerEnter(button(), { pointerType: "touch" });
    fireEvent.click(button());
    fireEvent.pointerLeave(button(), { pointerType: "touch" });
  };
  tap();
  expect(tip()).toBeInTheDocument();
  tap();
  await waitFor(() => expect(tip()).not.toBeInTheDocument());
});

it("pelo teclado, abre com Enter, leva o leitor ao texto e devolve o foco no Esc", async () => {
  await user.tab();
  await user.keyboard("{Enter}");
  expect(screen.getByRole("dialog", { name: "O que é a esteira?" })).toHaveFocus();

  await user.keyboard("{Escape}");
  expect(tip()).not.toBeInTheDocument();
  await waitFor(() => expect(button()).toHaveFocus());
});
