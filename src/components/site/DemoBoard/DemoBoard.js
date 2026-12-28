"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import CountBadge from "@/components/kanban/CountBadge/CountBadge";
import ContextTag from "@/components/quadros/ContextTag/ContextTag";
import { BackIcon, MoreIcon, PlusIcon } from "@/components/ui/icons";
import { CARDS, COLUMNS, HERO_ID } from "./demoData";
import DemoCard from "./DemoCard";
import styles from "./DemoBoard.module.css";

const ALT =
  "Quadro Loja de cursos no K-TEAM: a tarefa Página de checkout anda de uma coluna para outra";
const START = 700; // ms: a abertura e a viagem entre páginas (--duration-scene) terminam antes
const VISIBLE = 0.4; // parte do quadro que precisa estar na tela

const HERO = CARDS.find(({ id }) => id === HERO_ID);

const matches = (query) => window.matchMedia(query).matches;

// Posição de cada card dentro do quadro. offsetLeft/Top ignoram transform: a conta
// continua certa com o quadro deslizando.
function readPlaces(track) {
  return new Map(
    [...track.querySelectorAll("[data-card]")].map((element) => [
      element.dataset.card,
      { element, left: element.offsetLeft, top: element.offsetTop },
    ]),
  );
}

function cardsOf(columnId, { phase, target }) {
  if (phase === "waiting") return CARDS.filter(({ column }) => column === columnId);

  const others = CARDS.filter(({ id, column }) => id !== HERO_ID && column === columnId);
  if (columnId !== target) return others;
  const done = phase === "landed" && target === "publicado";
  return [{ ...HERO, checklist: "5/5", done }, ...others];
}

// O quadro da home em HTML, no lugar do print. Uma vez por visita, o checklist da página
// de checkout se completa e o card anda: até Publicado no computador, uma coluna no
// celular e no tablet, onde Publicado não cabe na tela.
//
// phase: "waiting" -> "flying" -> "landed".
export default function DemoBoard() {
  const track = useRef(null);
  const places = useRef(null);
  const [scene, setScene] = useState({ phase: "waiting", target: null });
  const { phase, target } = scene;

  useEffect(() => {
    const board = track.current;
    let timer = null;
    let active = true;

    const target = () => (matches("(min-width: 1024px)") ? "publicado" : "banco");

    // Movimento reduzido: direto no resultado.
    if (matches("(prefers-reduced-motion: reduce)")) {
      timer = setTimeout(() => setScene({ phase: "landed", target: target() }));
      return () => clearTimeout(timer);
    }

    const play = async () => {
      // A viagem começa um pouco depois de a página montar. Se ainda durar, espera.
      await document.activeViewTransition?.finished.catch(() => {});
      if (!active) return;
      places.current = readPlaces(board);
      setScene({ phase: "flying", target: target() });
    };

    const observer = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        clearTimeout(timer);
        if (!isIntersecting) return;
        timer = setTimeout(() => {
          observer.disconnect();
          play();
        }, START);
      },
      { threshold: VISIBLE },
    );
    observer.observe(board.parentElement);

    return () => {
      active = false;
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  // O React já trocou o card de coluna. Cada card parte de onde estava antes.
  useLayoutEffect(() => {
    if (phase !== "flying") return;
    const before = places.current;
    readPlaces(track.current).forEach(({ element, left, top }, id) => {
      const from = before.get(id);
      if (from.left === left && from.top === top) return;
      element.style.setProperty("--from-x", `${from.left - left}px`);
      element.style.setProperty("--from-y", `${from.top - top}px`);
      element.dataset.motion = id === HERO_ID ? "fly" : "shift";
    });
  }, [phase]);

  const land = (event) => {
    if (event.target.dataset.card === HERO_ID) setScene({ phase: "landed", target });
  };

  return (
    <div role="img" aria-label={ALT} className={styles.board} onAnimationEnd={land}>
      <div className={styles.head}>
        <BackIcon />
        <span className={styles.name}>Loja de cursos</span>
        <ContextTag context="venda" />
        <span className={styles.addColumn}>
          <PlusIcon />
          <span className={styles.addColumnText}>Adicionar coluna</span>
        </span>
      </div>
      <div ref={track} className={styles.track} data-panned={target === "banco" || undefined}>
        {COLUMNS.map(({ id, name }) => {
          const cards = cardsOf(id, scene);
          const changed = target && (id === target || id === HERO.column);
          return (
            <div key={id} className={styles.column} data-column={id}>
              <div className={styles.columnHead}>
                <span className={styles.columnName}>{name}</span>
                {/* key: o número novo entra como elemento novo e repete a animação. */}
                <span key={cards.length} className={changed ? styles.bump : ""}>
                  <CountBadge count={cards.length} />
                </span>
                <span className={styles.more}>
                  <MoreIcon />
                </span>
              </div>
              {cards.length === 0 && <p className={styles.empty}>Nenhum card nesta coluna.</p>}
              {cards.map((card) => (
                <DemoCard
                  key={card.id}
                  card={card}
                  data-card={card.id}
                  flying={card.id === HERO_ID && phase === "flying"}
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
