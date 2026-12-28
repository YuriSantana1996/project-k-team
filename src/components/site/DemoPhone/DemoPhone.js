"use client";

import { useEffect, useRef, useState } from "react";
import CountBadge from "@/components/kanban/CountBadge/CountBadge";
import PriorityTag from "@/components/kanban/PriorityTag/PriorityTag";
import ContextTag from "@/components/quadros/ContextTag/ContextTag";
import DemoCard from "@/components/site/DemoBoard/DemoCard";
import { CARDS, COLUMNS, HERO_ID } from "@/components/site/DemoBoard/demoData";
import { BackIcon, CloseIcon, PlusIcon } from "@/components/ui/icons";
import { useSceneStart } from "@/hooks/useSceneStart";
import styles from "./DemoPhone.module.css";

const HERO = CARDS.find(({ id }) => id === HERO_ID);
const TEXTS = {
  [HERO_ID]:
    "Montar a página de pagamento da loja com três formas: Pix, cartão e boleto. O aluno precisa entender em que pé está o pagamento.",
};
// Demonstração do computador: [ms desde a cena anterior, o que acontece].
const TOUR = [
  [0, "next"],
  [1100, "back"],
  [900, "open"],
  [2400, "close"],
];

function scrollToColumn(track, index) {
  const { children } = track;
  const left = children[index].offsetLeft - children[0].offsetLeft;
  track.scrollTo({ left, behavior: "smooth" });
}

// O K-TEAM no celular, em HTML. As medidas acompanham a altura do aparelho (--u no CSS).
//
// Com `alt`, é uma ilustração parada: `column` diz qual coluna aparece, e `open`, se há um
// card aberto. Sem `alt`, funciona: desliza entre as colunas e abre o card tocado. De 768px
// para cima ele mostra isso sozinho, uma vez, até a pessoa mexer.
export default function DemoPhone({ alt, column = 0, open = false }) {
  const still = Boolean(alt);
  const root = useRef(null);
  const track = useRef(null);
  const closeButton = useRef(null);
  const opener = useRef(null);
  const timers = useRef([]);
  // O último card continua no painel enquanto ele desce.
  const [sheet, setSheet] = useState({ card: HERO, open });

  const stopTour = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => stopTour, []);

  useSceneStart(root, ({ reduced }) => {
    if (still || reduced || !window.matchMedia("(min-width: 768px)").matches) return;
    // Quem já está usando o aparelho não é interrompido.
    if (root.current.contains(document.activeElement) || track.current.scrollLeft > 0) return;
    const actions = {
      next: () => scrollToColumn(track.current, 1),
      back: () => scrollToColumn(track.current, 0),
      open: () => setSheet({ card: HERO, open: true }),
      close: () => setSheet({ card: HERO, open: false }),
    };
    let time = 0;
    timers.current = TOUR.map(([wait, name]) => {
      time += wait;
      return setTimeout(actions[name], time);
    });
  });

  function openCard(card, button) {
    opener.current = button;
    setSheet({ card, open: true });
  }

  // Foco no painel só quando foi a pessoa que abriu.
  useEffect(() => {
    if (sheet.open && opener.current) closeButton.current?.focus({ preventScroll: true });
  }, [sheet.open]);

  function close() {
    setSheet(({ card }) => ({ card, open: false }));
    const button = opener.current;
    opener.current = null;
    // Depois de o quadro deixar de ser inert.
    if (button) requestAnimationFrame(() => button.focus({ preventScroll: true }));
  }

  const { card } = sheet;
  const columnName = COLUMNS.find(({ id }) => id === card.column).name;
  const props = still
    ? { role: "img", "aria-label": alt }
    : {
        role: "group",
        "aria-label": "Quadro de exemplo no celular",
        onPointerDown: stopTour,
        onWheel: stopTour,
        onKeyDown: (event) => {
          stopTour();
          if (event.key === "Escape" && sheet.open) close();
        },
      };

  return (
    <div ref={root} className={styles.phone} {...props}>
      <div className={styles.head} aria-hidden="true">
        <BackIcon />
        <span className={styles.name}>Loja de cursos</span>
        <ContextTag context="venda" />
        <span className={styles.add}>
          <PlusIcon />
        </span>
      </div>
      <div
        ref={track}
        className={still ? styles.trackStill : styles.track}
        style={still ? { "--column-index": column } : undefined}
        inert={sheet.open && !still}
        // Sem ele, quem usa teclado não consegue deslizar as colunas.
        {...(still ? {} : { tabIndex: 0, role: "region", "aria-label": "Colunas do quadro" })}
      >
        {COLUMNS.map(({ id, name }) => {
          const cards = CARDS.filter((item) => item.column === id);
          return (
            <div key={id} className={styles.column}>
              <div className={styles.columnHead}>
                {name}
                <CountBadge count={cards.length} className={styles.count} />
              </div>
              {cards.length === 0 && <p className={styles.empty}>Nenhum card nesta coluna.</p>}
              {cards.map((item) => (
                <DemoCard
                  key={item.id}
                  card={item}
                  {...(still
                    ? {}
                    : {
                        as: "button",
                        type: "button",
                        "data-tap": true,
                        onClick: (event) => openCard(item, event.currentTarget),
                      })}
                />
              ))}
            </div>
          );
        })}
      </div>
      <div className={styles.scrim} data-open={sheet.open || undefined} onClick={still ? undefined : close} />
      <div
        className={styles.sheet}
        data-open={sheet.open || undefined}
        inert={!sheet.open}
        {...(still ? {} : { role: "group", "aria-label": `Card aberto: ${card.title}` })}
      >
        <span className={styles.handle} />
        <div className={styles.bar}>
          Salvo às 14:32
          {still ? (
            <span className={styles.close}>
              <CloseIcon />
            </span>
          ) : (
            <button
              ref={closeButton}
              type="button"
              aria-label="Fechar o card"
              className={styles.close}
              onClick={close}
            >
              <CloseIcon />
            </button>
          )}
        </div>
        <span className={styles.label}>Título</span>
        <span className={`${styles.field} ${styles.title}`}>{card.title}</span>
        <span className={styles.label}>Descrição</span>
        <span className={`${styles.field} ${styles.text}`}>{TEXTS[card.id] ?? "Sem descrição."}</span>
        <span className={styles.row}>
          <PriorityTag priority={card.priority} />
          {columnName}
        </span>
      </div>
    </div>
  );
}
