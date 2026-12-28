import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NAV_LINKS } from "@/lib/landing/links";
import { GITHUB_URL } from "@/lib/site";
import CardPage from "./conheca/card/page";
import PhonePage from "./conheca/celular/page";
import DetailsPage from "./conheca/detalhes/page";
import BoardsPage from "./conheca/quadros/page";
import SiteLayout from "./layout";
import HomePage, { metadata } from "./page";

vi.mock("next/navigation", () => ({
  usePathname: () => "/conheca/card",
  useRouter: () => ({ push: vi.fn() }),
}));
// O Vite entrega o endereço do PNG; o Next entrega também o tamanho.
vi.mock("@/components/ui/Brand/logo.png", () => ({
  default: { src: "/logo.png", width: 48, height: 48 },
}));

const PAGES = [
  ["home", HomePage, "Saiba em que pé está cada projeto", 1],
  ["card", CardPage, "Tudo sobre a tarefa fica no card", 1],
  ["quadros", BoardsPage, "Um quadro para cada projeto", 0],
  ["celular", PhonePage, "No celular, deslize entre as colunas", 2],
  ["detalhes", DetailsPage, "Feito para não atrapalhar", 1],
];

describe.each(PAGES)("landing: %s", (_, Page, title, prints) => {
  beforeEach(() => {
    render(<Page />);
  });

  it("tem um só h1", () => {
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(title);
  });

  // Os aparelhos e quadros são HTML. Os que não respondem a toque são role="img"; os que
  // funcionam têm botões e grupos com nome (testes de cada componente).
  it("toda ilustração tem descrição", () => {
    const images = screen.queryAllByRole("img");
    expect(images).toHaveLength(prints);
    images.forEach((image) => expect(image).toHaveAccessibleName());
  });

  it("não sobrou texto entre colchetes nem menção à demonstração", () => {
    const text = [...document.body.querySelectorAll("h1, h2, p, dt, dd, a, button")]
      .map((element) => element.textContent)
      .join(" ");
    expect(text).not.toMatch(/\[|\]|demonstração/i);
  });
});

it("a página de detalhes lista os quatro itens", () => {
  render(<DetailsPage />);
  expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual([
    "Salva sozinho",
    "Dá para desfazer",
    "Atraso à vista",
    "Funciona pelo teclado",
  ]);
});

describe("topo e rodapé", () => {
  beforeEach(() => {
    render(<SiteLayout>conteúdo</SiteLayout>);
  });

  it("o primeiro item do Tab pula para o conteúdo", () => {
    expect(screen.getAllByRole("link")[0]).toHaveAccessibleName("Pular para o conteúdo");
  });

  it("só o Abrir leva ao app; o resto fica na landing ou vai ao GitHub", () => {
    const toLogin = screen.getAllByRole("link").filter((a) => a.getAttribute("href") === "/login");
    expect(toLogin).toHaveLength(1);
    expect(toLogin[0]).toHaveAccessibleName("Abrir o K-TEAM");

    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    const site = ["/", "#conteudo", "/login", GITHUB_URL, ...NAV_LINKS.map(({ href }) => href)];
    expect(hrefs.filter((href) => !site.includes(href))).toEqual([]);
  });

  it("o menu marca a página atual", () => {
    expect(screen.getByRole("link", { name: "O card" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Quadros" })).not.toHaveAttribute("aria-current");
  });
});

it("só a home aparece nos buscadores", async () => {
  expect(metadata.robots).toEqual({ index: true, follow: true });
  const pages = await Promise.all([
    import("./conheca/card/page"),
    import("./conheca/quadros/page"),
    import("./conheca/celular/page"),
    import("./conheca/detalhes/page"),
  ]);
  // Sem `robots` próprio, herdam o noindex do layout raiz.
  pages.forEach((page) => expect(page.metadata.robots).toBeUndefined());
});
