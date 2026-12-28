"use client";

import { useLayoutEffect, useRef, useState } from "react";
import ContextTag from "@/components/quadros/ContextTag/ContextTag";
import { MoreIcon, PlusIcon } from "@/components/ui/icons";
import { BOARD_CONTEXT_OPTIONS, cardCountLabel } from "@/lib/boards";
import { play, snapshot } from "@/lib/landing/flip";
import styles from "./DemoBoards.module.css";

const OPTIONS = [{ value: null, label: "Todos" }, ...BOARD_CONTEXT_OPTIONS];
// Dados fictícios, os mesmos dos prints da landing.
const BOARDS = [
  { name: "Loja de cursos", context: "venda", cards: 9 },
  { name: "Estudo de SQL", context: "estudo", cards: 14 },
  { name: "Painel interno", context: "empresa", cards: 11 },
  {
    name: "Plataforma de agendamento para clínicas de fisioterapia e pilates",
    context: "venda",
    cards: 6,
  },
  { name: "Inglês técnico para ler documentação", context: "estudo", cards: 8 },
  { name: "Site institucional", context: "empresa", cards: 0 },
];

// A lista de quadros em HTML, no lugar do print. O filtro funciona de verdade.
export default function DemoBoards() {
  const list = useRef(null);
  const before = useRef(null);
  const [context, setContext] = useState(null);
  const boards = BOARDS.filter((board) => !context || board.context === context);

  const choose = (value) => {
    if (value === context) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    before.current = reduced ? null : snapshot(list.current);
    setContext(value);
  };

  useLayoutEffect(() => {
    if (before.current) play(list.current, before.current);
    before.current = null;
  }, [context]);

  return (
    <div className={styles.screen}>
      <div className={styles.bar} aria-hidden="true">
        <span className={styles.brand}>K-TEAM</span>
        <span className={styles.current}>Quadros</span>
        <span>Arquivo</span>
        <span>Sair</span>
      </div>
      <div className={styles.content}>
        <div className={styles.head} aria-hidden="true">
          <span className={styles.title}>Quadros</span>
          <span className={styles.create}>
            <PlusIcon />
            Criar quadro
          </span>
        </div>
        <div role="group" aria-label="Filtrar os quadros de exemplo" className={styles.filter}>
          {OPTIONS.map(({ value, label }) => (
            <button
              key={label}
              type="button"
              className={styles.chip}
              aria-pressed={value === context}
              onClick={() => choose(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <ul ref={list} className={styles.list} aria-label="Quadros de exemplo">
          {boards.map(({ name, context: tag, cards }) => (
            <li key={name} data-flip={name} className={styles.board}>
              <span className={styles.name}>{name}</span>
              <span className={styles.more}>
                <MoreIcon />
              </span>
              <span className={styles.row}>
                <ContextTag context={tag} />
                {cardCountLabel(cards)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
