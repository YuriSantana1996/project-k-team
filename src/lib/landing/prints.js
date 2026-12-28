// O print de cada página: a versão de computador, a de celular e o espaço que ocupa.
const board360 = { src: "/landing/quadro-360.webp", width: 720, height: 1480 };
const board1280 = { src: "/landing/quadro-1280.webp", width: 2560, height: 1600 };
const BOARD_ALT =
  "Quadro Loja de cursos no K-TEAM, com as tarefas separadas em colunas como Em Produção e Banco Dev";
const CARD_SIZES = "(min-width: 1024px) 752px, 100vw";

// Um print por passo da página /conheca/card.
export const CARD_PRINTS = {
  descricao: {
    desktop: { src: "/landing/card-descricao-1280.webp", width: 2016, height: 1104 },
    mobile: { src: "/landing/card-descricao-360.webp", width: 720, height: 1252 },
    sizes: CARD_SIZES,
    alt: "Card aberto com título, descrição, coluna, prioridade alta e prazo de 18 de dezembro",
  },
  checklists: {
    desktop: { src: "/landing/card-checklists-1280.webp", width: 2016, height: 1104 },
    mobile: { src: "/landing/card-checklists-360.webp", width: 720, height: 1472 },
    sizes: CARD_SIZES,
    alt: "Checklist Formas de pagamento com 2 de 5 itens marcados",
  },
  imagens: {
    desktop: { src: "/landing/card-imagens-1280.webp", width: 2016, height: 1104 },
    mobile: { src: "/landing/card-imagens-360.webp", width: 720, height: 1338 },
    sizes: CARD_SIZES,
    alt: "Card com três prints anexados: checkout no celular, QR code do Pix e tabela de pedidos",
  },
};

export const PRINTS = {
  inicio: {
    desktop: board1280,
    mobile: board360,
    sizes: "(min-width: 1200px) 1120px, 100vw",
    alt: BOARD_ALT,
  },
  quadros: {
    desktop: { src: "/landing/quadros-1280.webp", width: 2560, height: 992 },
    mobile: { src: "/landing/quadros-360.webp", width: 720, height: 1480 },
    sizes: "(min-width: 1024px) 960px, 100vw",
    alt: "Lista com seis quadros e filtro por Estudo, Venda e Empresa",
  },
  celular: {
    desktop: board360,
    mobile: board360,
    sizes: "280px",
    alt: "Coluna Em Produção no celular, com quatro cards",
  },
  detalhes: {
    desktop: board1280,
    mobile: board360,
    sizes: "(min-width: 1024px) 480px, (min-width: 768px) 560px, 100vw",
    alt: BOARD_ALT,
  },
};
