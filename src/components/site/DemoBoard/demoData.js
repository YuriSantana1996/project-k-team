// Dados fictícios do quadro da home, os mesmos dos prints da landing.
export const HERO_ID = "checkout";

export const COLUMNS = [
  { id: "producao", name: "Em Produção" },
  { id: "banco", name: "Banco Dev" },
  { id: "documentacoes", name: "Documentações" },
  { id: "publicado", name: "Publicado" },
];

export const CARDS = [
  {
    id: HERO_ID,
    column: "producao",
    title:
      "Página de checkout com Pix, cartão e boleto, incluindo o aviso de pagamento pendente para o aluno",
    priority: "alta",
    late: "18 dez",
    checklist: "2/5",
    images: 3,
  },
  {
    id: "cupom",
    column: "producao",
    title: "Corrigir cupom de desconto aplicado duas vezes no mesmo pedido",
    priority: "alta",
    due: "23 dez",
    checklist: "1/3",
  },
  {
    id: "boas-vindas",
    column: "producao",
    title: "Enviar e-mail de boas-vindas depois da compra",
    priority: "media",
    due: "5 jan",
    checklist: "0/4",
  },
  {
    id: "capa",
    column: "producao",
    title: "Trocar a capa dos cursos gratuitos",
    priority: "baixa",
  },
  {
    id: "indice",
    column: "banco",
    title: "Criar índice em pedidos por data de criação e status do pagamento",
    priority: "media",
    due: "22 dez",
    checklist: "3/3",
    images: 1,
  },
  {
    id: "aulas",
    column: "banco",
    title: "Separar a tabela de aulas da tabela de módulos e migrar os dados",
    priority: "alta",
    due: "30 dez",
    checklist: "2/6",
  },
  { id: "backup", column: "banco", title: "Rotina de backup semanal", priority: "baixa" },
  {
    id: "login",
    column: "publicado",
    title: "Login do aluno com link enviado por e-mail",
    priority: "media",
    done: true,
    checklist: "4/4",
    images: 2,
  },
  {
    id: "catalogo",
    column: "publicado",
    title: "Catálogo com filtro por categoria",
    priority: "media",
    done: true,
    checklist: "6/6",
  },
];
