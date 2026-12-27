import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockCardParts } from "@/test-utils/fakeCardParts";

const moveCard = vi.hoisted(() => vi.fn());
const setItemDone = vi.hoisted(() => vi.fn());
vi.mock("@/actions/cards", () => ({ moveCard }));
vi.mock("@/actions/checklists", () => ({ setItemDone }));
vi.mock("@/actions/comments", () => ({}));
vi.mock("@/actions/attachments", () => ({}));
vi.mock("@/actions/columns", () => ({}));
vi.mock("motion/react", async (original) => ({
  ...(await original()),
  useReducedMotion: () => reducedMotion,
}));
vi.mock("next/navigation", async (original) => ({
  ...(await original()),
  useSearchParams: (await import("@/test-utils/fakeSearchParams")).useSearchParams,
}));

const { default: Board } = await import("./Board");

const PIX = {
  id: "k1",
  title: "Pix",
  description: "",
  priority: "media",
  dueDate: null,
  completedAt: null,
  createdAt: "2026-12-19T15:00:00Z",
  checklistDone: 1,
  checklistTotal: 2,
  imageCount: 0,
};
const BOARD = {
  id: "b1",
  name: "Loja",
  context: "venda",
  autoFlow: true,
  columns: [
    { id: "c1", name: "Documentações", totalCards: 2, cards: [PIX, { ...PIX, id: "k2", title: "Boleto" }] },
    { id: "c2", name: "Banco Dev", totalCards: 0, cards: [] },
    { id: "c3", name: "Em Produção", totalCards: 0, cards: [] },
  ],
};
const LEFT = { c1: 0, c2: 312, c3: 624 };

let user;
let reducedMotion;
let animations;

// O jsdom não desenha nem anima: damos um lugar a cada coluna e anotamos as animações.
beforeEach(() => {
  user = userEvent.setup();
  reducedMotion = false;
  animations = [];
  moveCard.mockReset().mockResolvedValue({ ok: true });
  setItemDone.mockReset().mockResolvedValue({ ok: true, columnId: "c2" });
  mockCardParts([
    {
      id: "l1",
      title: "Publicar",
      position: 0,
      columnId: "c1",
      items: [{ id: "i1", content: "Testar", position: 0, done: false }],
    },
  ]);
  window.history.replaceState(null, "", "/quadros/b1");
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function rect() {
    const column = this.closest("[data-column-id]")?.dataset.columnId;
    return new DOMRect(LEFT[column] ?? 0, 100, 280, 80);
  });
  Element.prototype.animate = function animate(keyframes) {
    const animation = { element: this, keyframes, onfinish: null };
    animations.push(animation);
    return animation;
  };
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete Element.prototype.animate;
});

const flights = () => animations.filter(({ keyframes }) => keyframes[0].transform);
const highlights = () => animations.filter(({ keyframes }) => keyframes[0].backgroundColor);
const column = (name) =>
  screen.getByRole("region", { name: new RegExp(`: ${name}$`), hidden: true });

async function choose(item) {
  await user.click(screen.getByRole("button", { name: "Mover card Pix" }));
  await user.click(await screen.findByRole("menuitem", { name: item }));
}

async function openAndCheck() {
  await user.click(screen.getByRole("button", { name: "Pix" }));
  await user.click(await screen.findByRole("checkbox", { name: "Testar" }));
}

const closeCard = async () => {
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
};

const useGallery = () =>
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener() {},
    removeEventListener() {},
  }));

describe("card trocando de coluna", () => {
  it("voa do lugar antigo ao novo, some a cópia e destaca a chegada", async () => {
    render(<Board board={BOARD} />);
    await choose("Banco Dev");

    expect(flights()).toHaveLength(1);
    const [{ element: copy, keyframes, onfinish }] = flights();
    expect(keyframes[0].transform).toBe("translate(-312px, 0px)");
    // A cópia é só imagem: leitor de tela e teclado ficam com o card de verdade.
    expect(copy).toHaveAttribute("aria-hidden", "true");
    expect(copy).toHaveAttribute("inert");
    expect(copy).not.toHaveAttribute("data-card-id");
    expect(highlights()).toHaveLength(0);

    onfinish();
    expect(copy).not.toBeInTheDocument();
    expect(highlights()).toHaveLength(1);
    expect(column("Banco Dev")).toContainElement(highlights()[0].element);
  });

  it("se o servidor recusar, voa de volta", async () => {
    let respond;
    moveCard.mockReturnValue(new Promise((resolve) => (respond = resolve)));
    render(<Board board={BOARD} />);
    await choose("Banco Dev");
    respond({ error: "Falhou." });

    await waitFor(() => expect(flights()).toHaveLength(2));
    expect(flights()[1].keyframes[0].transform).toBe("translate(312px, 0px)");
  });

  it("mudar só de posição não anima", async () => {
    render(<Board board={BOARD} />);
    await choose("Para baixo");
    expect(moveCard).toHaveBeenCalled();
    expect(animations).toHaveLength(0);
  });

  it("na galeria, só destaca", async () => {
    useGallery();
    render(<Board board={BOARD} />);
    await choose("Banco Dev");
    expect(flights()).toHaveLength(0);
    expect(highlights()).toHaveLength(1);
  });

  it("com movimento reduzido, só destaca", async () => {
    reducedMotion = true;
    render(<Board board={BOARD} />);
    await choose("Banco Dev");
    expect(flights()).toHaveLength(0);
    expect(highlights()).toHaveLength(1);
  });
});

describe("esteira", () => {
  it("espera o card fechar para voar", async () => {
    render(<Board board={BOARD} />);
    await openAndCheck();
    await screen.findByText(/A esteira levou/);
    expect(within(column("Banco Dev")).getByText("Pix")).toBeInTheDocument();
    expect(animations).toHaveLength(0);

    await closeCard();
    expect(flights()).toHaveLength(1);
    expect(flights()[0].keyframes[0].transform).toBe("translate(-312px, 0px)");
  });

  it("resposta depois de fechar também voa, uma vez só", async () => {
    let respond;
    setItemDone.mockReturnValue(new Promise((resolve) => (respond = resolve)));
    render(<Board board={BOARD} />);
    await openAndCheck();
    await closeCard();
    expect(animations).toHaveLength(0);

    respond({ ok: true, columnId: "c2" });
    await waitFor(() => expect(flights()).toHaveLength(1));
  });

  it("os dados do servidor chegaram antes do aviso: só destaca", async () => {
    let respond;
    setItemDone.mockReturnValue(new Promise((resolve) => (respond = resolve)));
    const { rerender } = render(<Board board={BOARD} />);
    await openAndCheck();
    await closeCard();

    const [first, second, third] = BOARD.columns;
    const columns = [
      { ...first, cards: first.cards.slice(1) },
      { ...second, cards: [PIX] },
      third,
    ];
    rerender(<Board board={{ ...BOARD, columns }} />);
    respond({ ok: true, columnId: "c2" });
    await waitFor(() => expect(highlights()).toHaveLength(1));
    expect(flights()).toHaveLength(0);
  });

  it("card que voltou à mesma coluna não anima ao fechar", async () => {
    setItemDone
      .mockResolvedValueOnce({ ok: true, columnId: "c2" })
      .mockResolvedValueOnce({ ok: true, columnId: "c1" });
    render(<Board board={BOARD} />);
    await openAndCheck();
    await screen.findByText(/A esteira levou/);
    await user.click(screen.getByRole("checkbox", { name: "Testar" }));
    await screen.findByText(/A esteira devolveu/);
    await closeCard();
    expect(animations).toHaveLength(0);
  });
});
