import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, vi } from "vitest";

const signIn = vi.fn();
vi.mock("@/actions/auth", () => ({ signIn: (...args) => signIn(...args) }));

const { default: LoginForm } = await import("./LoginForm");

// O jsdom não rola a página: o scrollIntoView precisa existir para ser conferido.
const scrollIntoView = vi.fn();

beforeEach(() => {
  signIn.mockReset();
  scrollIntoView.mockReset();
  Element.prototype.scrollIntoView = scrollIntoView;
});

afterEach(() => {
  delete Element.prototype.scrollIntoView;
});

async function fillAndSubmit(user, { email = "ana@exemplo.com", password = "segredo" } = {}) {
  await user.type(screen.getByLabelText("E-mail"), email);
  await user.type(screen.getByLabelText("Senha"), password);
  await user.click(screen.getByRole("button", { name: "Entrar" }));
}

it("tem rótulos visíveis e os exemplos do HANDOFF", () => {
  render(<LoginForm next="/quadros" />);

  expect(screen.getByLabelText("E-mail")).toHaveAttribute("placeholder", "Ex: ana@exemplo.com");
  expect(screen.getByLabelText("Senha")).toHaveAttribute("placeholder", "Digite sua senha");
  expect(screen.getByLabelText("E-mail")).toHaveAttribute("autocomplete", "username");
});

it("envia e-mail, senha e a página de volta", async () => {
  const user = userEvent.setup();
  signIn.mockResolvedValue({});
  render(<LoginForm next="/quadros/1" />);

  await fillAndSubmit(user);

  const data = signIn.mock.calls[0][1];
  expect(data.get("email")).toBe("ana@exemplo.com");
  expect(data.get("password")).toBe("segredo");
  expect(data.get("next")).toBe("/quadros/1");
});

it("anuncia o erro do servidor e mantém o e-mail digitado", async () => {
  const user = userEvent.setup();
  signIn.mockResolvedValue({ error: "E-mail ou senha incorretos", email: "ana@exemplo.com" });
  render(<LoginForm next="/quadros" />);

  await fillAndSubmit(user);

  expect(await screen.findByRole("alert")).toHaveTextContent("E-mail ou senha incorretos");
  expect(screen.getByLabelText("E-mail")).toHaveValue("ana@exemplo.com");
});

it("depois do erro, limpa a senha, põe o cursor nela e leva a tela até o aviso", async () => {
  const user = userEvent.setup();
  signIn.mockImplementation(async () => ({
    error: "E-mail ou senha incorretos",
    email: "ana@exemplo.com",
  }));
  render(<LoginForm next="/quadros" />);

  await fillAndSubmit(user);

  const alert = await screen.findByRole("alert");
  const password = screen.getByLabelText("Senha");
  expect(password).toHaveValue("");
  expect(password).toHaveFocus();
  expect(scrollIntoView.mock.contexts[0]).toBe(alert);

  // Errar de novo, com a mesma mensagem, repete o comportamento.
  await user.type(password, "outra");
  await user.click(screen.getByRole("button", { name: "Entrar" }));
  await vi.waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(2));
  expect(screen.getByLabelText("Senha")).toHaveFocus();
});

it("põe o cursor no e-mail quando é ele que falta", async () => {
  const user = userEvent.setup();
  signIn.mockResolvedValue({ error: "Preencha o e-mail e a senha.", email: "" });
  render(<LoginForm next="/quadros" />);

  await user.click(screen.getByRole("button", { name: "Entrar" }));

  await screen.findByRole("alert");
  expect(screen.getByLabelText("E-mail")).toHaveFocus();
});

it("não põe o cursor em nenhum campo ao abrir, para não subir o teclado no celular", () => {
  render(<LoginForm next="/quadros" />);

  expect(document.body).toHaveFocus();
});

it("mostra o erro ao lado do campo", async () => {
  const user = userEvent.setup();
  signIn.mockResolvedValue({
    fieldErrors: { email: ["Digite um e-mail válido, como ana@exemplo.com"] },
    email: "ana@",
  });
  render(<LoginForm next="/quadros" />);

  await fillAndSubmit(user, { email: "ana@" });

  const email = await screen.findByLabelText("E-mail");
  expect(email).toHaveAttribute("aria-invalid", "true");
  expect(email).toHaveAccessibleDescription("Digite um e-mail válido, como ana@exemplo.com");
  expect(email).toHaveFocus();
});

it("bloqueia os campos e o botão enquanto envia, para não entrar duas vezes", async () => {
  const user = userEvent.setup();
  let finish;
  signIn.mockImplementation(() => new Promise((resolve) => (finish = resolve)));
  render(<LoginForm next="/quadros" />);

  await fillAndSubmit(user);

  const button = await screen.findByRole("button", { name: "Entrando…" });
  expect(button).toBeDisabled();
  expect(button).toHaveAttribute("aria-busy", "true");
  expect(screen.getByLabelText("E-mail")).toBeDisabled();
  expect(screen.getByLabelText("Senha")).toBeDisabled();
  expect(screen.getByRole("button", { name: "Mostrar senha" })).toBeDisabled();

  // Termina o envio e espera a tela voltar ao normal antes de encerrar o teste.
  finish({});
  expect(await screen.findByRole("button", { name: "Entrar" })).toBeEnabled();
});
