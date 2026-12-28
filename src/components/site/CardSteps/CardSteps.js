"use client";

import { useEffect, useState } from "react";
import OpenCard from "@/components/site/OpenCard/OpenCard";
import Print from "@/components/site/Print/Print";
import { arrivedBackwards } from "@/lib/landing/scene";
import { onStepRequest } from "@/lib/landing/stepRequest";
import styles from "./CardSteps.module.css";

const STEPS = [
  {
    title: "Escreva o que precisa ser feito",
    text: "Dê um título e o card já existe. Descrição, prioridade e prazo entram quando você souber.",
    alt: "Card aberto com título, descrição, coluna, prioridade alta e prazo de 18 de dezembro",
  },
  {
    title: "Divida em passos menores",
    text: "O checklist mostra quanto falta. Marque um item e a barra avança na hora.",
    alt: "Checklist Formas de pagamento com os 5 itens sendo marcados",
  },
  {
    title: "Guarde o que você fez",
    text: "Anexe prints e escreva comentários. Quando a dúvida voltar, a resposta está no mesmo lugar.",
    alt: "Card com três prints anexados: checkout no celular, QR code do Pix e tabela de pedidos",
  },
];

export default function CardSteps() {
  const [state, setState] = useState(() => ({
    active: arrivedBackwards() ? STEPS.length - 1 : 0,
    previous: null,
  }));
  const { active, previous } = state;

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
        <OpenCard
          step={active}
          alt={STEPS[active].alt}
          first={previous === null}
          forward={previous === null || active > previous}
        />
      </Print>
    </div>
  );
}
