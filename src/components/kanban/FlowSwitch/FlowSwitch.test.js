import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast/Toast";

const setAutoFlow = vi.fn();
vi.mock("@/actions/boards", () => ({ setAutoFlow: (...args) => setAutoFlow(...args) }));

const { default: FlowSwitch } = await import("./FlowSwitch");

const COLUMNS = ["Documentações", "Banco Dev", "Em Produção"].map((name, index) => ({
  id: `c${index}`,
  name,
}));
const view = (props) => (
  <ToastProvider>
    <FlowSwitch boardId="b1" autoFlow={false} columns={COLUMNS} {...props} />
  </ToastProvider>
);
const flow = () => screen.getByRole("switch", { name: "Esteira" });

let user;
beforeEach(() => {
  user = userEvent.setup();
  setAutoFlow.mockReset().mockResolvedValue({ ok: true });
});

it("desligada: mostra o estado escrito, sem dizer onde para", () => {
  render(view());
  expect(flow()).not.toBeChecked();
  expect(flow()).toHaveTextContent("Desligada");
  expect(flow()).not.toHaveTextContent("Para antes de");
});

it("ligada: diz antes de qual coluna para e acompanha a última", () => {
  const { rerender } = render(view({ autoFlow: true }));
  expect(flow()).toBeChecked();
  expect(flow()).toHaveAccessibleDescription("Para antes de: Em Produção");

  rerender(view({ autoFlow: true, columns: [...COLUMNS, { id: "c9", name: "Arquivo" }] }));
  expect(flow()).toHaveAccessibleDescription("Para antes de: Arquivo");
});

it("com menos de 3 colunas, explica que não move nada", () => {
  render(view({ autoFlow: true, columns: COLUMNS.slice(1) }));
  expect(flow()).toHaveAccessibleDescription("Só move com 3 colunas ou mais");
});

it("liga pelo teclado, bloqueia enquanto salva, avisa e mantém o foco", async () => {
  let answer;
  setAutoFlow.mockReturnValue(new Promise((resolve) => (answer = resolve)));
  const { rerender } = render(view());
  flow().focus();
  await user.keyboard(" ");

  expect(flow()).toHaveAttribute("aria-busy", "true");
  expect(flow()).toHaveTextContent("Salvando");
  await user.keyboard("{Enter}");
  expect(setAutoFlow).toHaveBeenCalledTimes(1);
  expect(setAutoFlow).toHaveBeenCalledWith({ boardId: "b1", autoFlow: true });

  answer({ ok: true });
  expect(
    await screen.findByText('Esteira ligada. Ela para antes de "Em Produção".'),
  ).toBeInTheDocument();
  // Os dados do servidor ainda não chegaram: não volta para "Desligada" nesse intervalo.
  expect(flow()).toBeChecked();
  rerender(view({ autoFlow: true }));
  expect(flow()).toBeChecked();
  expect(flow()).toHaveFocus();
});

it("se falhar, volta ao estado anterior e permite repetir", async () => {
  setAutoFlow.mockResolvedValueOnce({ error: "Tente de novo.", canRetry: true });
  render(view({ autoFlow: true }));
  await user.click(flow());

  await waitFor(() =>
    expect(screen.getByRole("alert")).toHaveTextContent("A esteira não foi desligada."),
  );
  expect(flow()).toBeChecked();

  await user.click(screen.getByRole("button", { name: "Tentar de novo" }));
  expect(await screen.findByText("Esteira desligada.")).toBeInTheDocument();
  expect(setAutoFlow).toHaveBeenLastCalledWith({ boardId: "b1", autoFlow: false });
  expect(flow()).not.toBeChecked();
});

it("o botão de ajuda explica a esteira sem ligar nem desligar", async () => {
  render(view());
  await user.click(screen.getByRole("button", { name: "O que é a esteira?" }));
  const help = await screen.findByRole("dialog", { name: "O que é a esteira?" });
  expect(help).toHaveTextContent(
    "Esteira ligada: ao concluir um passo do checklist, o card passa de coluna sozinho. " +
      "A última coluna é considerada “Entregue”: só você coloca ou tira cards dela.",
  );
  expect(setAutoFlow).not.toHaveBeenCalled();
  expect(flow()).not.toBeChecked();
});
