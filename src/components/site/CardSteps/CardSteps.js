"use client";

import { useEffect, useState } from "react";
import Print, { PrintImage } from "@/components/site/Print/Print";
import { CARD_PRINTS } from "@/lib/landing/prints";
import { arrivedBackwards } from "@/lib/landing/scene";
import { onStepRequest } from "@/lib/landing/stepRequest";
import styles from "./CardSteps.module.css";

const STEPS = [
  {
    title: "Escreva o que precisa ser feito",
    text: "Dê um título e o card já existe. Descrição, prioridade e prazo entram quando você souber.",
    print: CARD_PRINTS.descricao,
  },
  {
    title: "Divida em passos menores",
    text: "O checklist mostra quanto falta. Marque um item e a barra avança na hora.",
    print: CARD_PRINTS.checklists,
  },
  {
    title: "Guarde o que você fez",
    text: "Anexe prints e escreva comentários. Quando a dúvida voltar, a resposta está no mesmo lugar.",
    print: CARD_PRINTS.imagens,
  },
];

// O print novo desliza por cima do anterior, que fica parado embaixo.
function layerClass(index, { active, previous }) {
  if (index === active) {
    if (previous === null) return styles.active;
    return `${styles.active} ${active > previous ? styles.fromBelow : styles.fromAbove}`;
  }
  return index === previous ? styles.previous : styles.hidden;
}

export default function CardSteps() {
  const [state, setState] = useState(() => ({
    active: arrivedBackwards() ? STEPS.length - 1 : 0,
    previous: null,
  }));
  const { active } = state;

  const show = (index) => {
    if (index !== active) setState({ active: index, previous: active });
  };

  // Cada gesto de rolagem pede um passo (ver ScrollNavigator).
  useEffect(
    () =>
      onStepRequest((direction) => {
        const target = active + direction;
        if (!STEPS[target]) return false;
        setState({ active: target, previous: active });
        return true;
      }),
    [active],
  );

  return (
    <div className={styles.layout}>
      <ol className={styles.steps}>
        {STEPS.map(({ title, text }, index) => (
          <li key={title} className={styles.step}>
            <h2 className={styles.heading}>
              <button
                type="button"
                className={styles.button}
                aria-current={index === active ? "step" : undefined}
                onClick={() => show(index)}
              >
                <span className={styles.number} aria-hidden="true">
                  {index + 1}
                </span>
                {title}
              </button>
            </h2>
            <p className={`${styles.text} ${index === active ? styles.textActive : ""}`}>{text}</p>
          </li>
        ))}
      </ol>
      <Print className={styles.print}>
        {STEPS.map(({ print }, index) => (
          <PrintImage
            key={print.desktop.src}
            print={print}
            priority={index === active}
            className={`${styles.layer} ${layerClass(index, state)}`}
            aria-hidden={index === active ? undefined : true}
          />
        ))}
      </Print>
    </div>
  );
}
