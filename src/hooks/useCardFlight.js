"use client";

import { useRef } from "react";
import { isGallery } from "@/lib/boardGallery";

// O card desliza até o lugar, tanto no voo quanto ao ser solto (HANDOFF 7).
export const SLIDE = { duration: 250, easing: "cubic-bezier(0.2, 0, 0, 1)" };
const HIGHLIGHT_DURATION = 900;
// Na galeria, o destaque espera a coluna terminar de deslizar.
const GALLERY_DELAY = 300;

const columnOf = (element) => element.closest("[data-column-id]");
const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

// Mostra para onde foi o card que trocou de coluna: no computador, uma cópia voa do lugar
// antigo ao novo; na galeria e com movimento reduzido, o card só é destacado na chegada.
// Por quê uma cópia: cada coluna rola e cortaria o card de verdade no meio do caminho.
//
// track antes de a tela mudar, land depois. boardRef: elemento que contém as colunas.
export function useCardFlight({ boardRef, reducedMotion }) {
  // cardId -> { columnId, offset }: de onde o card saiu.
  const origins = useRef(new Map());

  const inBoard = (selector) => boardRef.current?.querySelector(selector);
  const findCardElement = (cardId) => inBoard(`[data-card-id="${cardId}"]`);

  // Guarda o lugar atual. Só o primeiro vale: quem passou por várias colunas faz um voo só.
  // columnId: de onde ele saiu, se a tela puder já ter mudado.
  function track(cardId, columnId) {
    const element = findCardElement(cardId);
    if (!element || origins.current.has(cardId)) return;

    const column = columnOf(element);
    const known = !columnId || column.dataset.columnId === columnId;
    const card = element.getBoundingClientRect();
    const area = column.getBoundingClientRect();
    origins.current.set(cardId, {
      columnId: columnId ?? column.dataset.columnId,
      // Relativo à coluna: o quadro pode rolar para o lado antes do voo.
      offset: known && {
        left: card.left - area.left,
        // Card rolado para fora da vista sai da borda da coluna.
        top: clamp(card.top - area.top, 0, area.height - card.height),
      },
    });
  }

  const forget = (cardId) => origins.current.delete(cardId);

  function land() {
    const landed = [...origins.current];
    origins.current.clear();
    landed.forEach(([cardId, origin]) => {
      const element = findCardElement(cardId);
      // Sem animate (navegador antigo), o card só muda de lugar, como antes.
      if (!element?.animate || columnOf(element).dataset.columnId === origin.columnId) return;

      const from = inBoard(`[data-column-id="${origin.columnId}"]`);
      if (isGallery() || reducedMotion || !origin.offset || !from) highlight(element);
      else fly(element, from, origin.offset, boardRef.current);
    });
  }

  return { track, forget, land };
}

function highlight(element) {
  element.animate([{ backgroundColor: "var(--primary-soft)", offset: 0 }], {
    duration: HIGHLIGHT_DURATION,
    delay: isGallery() ? GALLERY_DELAY : 0,
    easing: "ease-out",
    fill: "backwards",
  });
}

function fly(element, fromColumn, offset, container) {
  // Antes de medir: o foco vai para o card em seguida e rolaria a tela no meio do voo.
  element.scrollIntoView({ block: "nearest", inline: "nearest" });
  const to = element.getBoundingClientRect();
  const from = fromColumn.getBoundingClientRect();
  const x = from.left + offset.left - to.left;
  const y = from.top + offset.top - to.top;

  const copy = element.cloneNode(true);
  copy.removeAttribute("data-card-id");
  copy.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
  copy.setAttribute("aria-hidden", "true");
  copy.setAttribute("inert", "");
  Object.assign(copy.style, {
    position: "fixed",
    // Acima das colunas e abaixo do card aberto (30).
    zIndex: 20,
    left: `${to.left}px`,
    top: `${to.top}px`,
    width: `${to.width}px`,
    height: `${to.height}px`,
    boxShadow: "var(--shadow-md)",
    pointerEvents: "none",
  });
  container.append(copy);

  // Transparente, e não escondido: o card de verdade já pode receber foco e clique.
  element.animate([{ opacity: 0 }, { opacity: 0 }], { duration: SLIDE.duration });
  const flight = copy.animate(
    [{ transform: `translate(${x}px, ${y}px)` }, { transform: "translate(0px, 0px)" }],
    { ...SLIDE, fill: "forwards" },
  );
  flight.onfinish = () => {
    copy.remove();
    highlight(element);
  };
}
