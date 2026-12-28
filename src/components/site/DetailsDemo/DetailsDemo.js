"use client";

import { useState } from "react";
import DetailsList from "@/components/site/DetailsList/DetailsList";
import Print from "@/components/site/Print/Print";
import DetailScene from "./DetailScene";
import styles from "./DetailsDemo.module.css";

const DETAILS = [
  {
    id: "salvar",
    term: "Salva sozinho",
    description: "Pare de digitar e o card mostra a hora em que foi salvo.",
    alt: "Descrição do card sendo escrita e o aviso Salvo às 14:32",
  },
  {
    id: "desfazer",
    term: "Dá para desfazer",
    description: "Excluiu um item sem querer? O aviso traz o botão Desfazer.",
    alt: "Item excluído do checklist, que volta pelo botão Desfazer do aviso",
  },
  {
    id: "atraso",
    term: "Atraso à vista",
    description: "O card avisa quando o prazo passou, com ícone e texto, não só com cor.",
    alt: "Card com o prazo de 18 de dezembro, que ganha o selo Atrasado",
  },
  {
    id: "teclado",
    term: "Funciona pelo teclado",
    description: "Crie, mova e conclua cards sem usar o mouse.",
    alt: "Card levado para a coluna ao lado com as teclas Espaço, seta para a direita e Espaço",
  },
];

// Apontar, focar ou tocar em um item mostra a demonstração dele. Tocar de novo repete.
export default function DetailsDemo() {
  // run: muda a cada demonstração e, como key, recomeça a cena.
  const [{ active, run }, setState] = useState({ active: 0, run: 0 });

  const show = (index, { again = false } = {}) => {
    setState((state) =>
      state.active === index && !again ? state : { active: index, run: state.run + 1 },
    );
  };

  return (
    <div className={styles.layout}>
      <DetailsList items={DETAILS} active={active} onShow={show} />
      <Print className={styles.print}>
        <DetailScene key={run} id={DETAILS[active].id} alt={DETAILS[active].alt} first={run === 0} />
      </Print>
    </div>
  );
}
