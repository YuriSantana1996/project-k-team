"use client";

import { useEffect, useState } from "react";
import {
  AlertIcon,
  ArchiveIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  CalendarIcon,
  ChevronIcon,
  CloseIcon,
  DoubleCheckIcon,
  EqualIcon,
} from "@/components/ui/icons";
import { CheckoutThumb, PixThumb, TableThumb } from "./thumbs";
import styles from "./OpenCard.module.css";

const TITLE =
  "Página de checkout com Pix, cartão e boleto, incluindo o aviso de pagamento pendente para o aluno";
const ITEMS = [
  "Cartão de crédito em até 12 vezes",
  "Pix com QR code e código para copiar",
  "Boleto com data de vencimento",
  "Aviso de pagamento pendente na área do aluno",
  "Testar os três fluxos no celular",
];
const DONE_AT_START = 2;
const CHECK_EVERY = 250; // ms entre um item marcado e o próximo
const IMAGES = [
  { name: "checkout-celular.png", Thumb: CheckoutThumb },
  { name: "pix-qrcode.png", Thumb: PixThumb },
  { name: "tabela-pedidos.png", Thumb: TableThumb },
];

// O título aparece palavra por palavra, como quem escreve.
function Description() {
  return (
    <>
      <span className={styles.label}>Título</span>
      <span className={`${styles.field} ${styles.titleField}`}>
        {TITLE.split(" ").map((word, index) => (
          <span key={index} className={styles.word} style={{ "--index": index }}>
            {word}{" "}
          </span>
        ))}
      </span>
      <span className={styles.label}>Descrição</span>
      <span className={`${styles.field} ${styles.textField}`}>
        <span className={styles.paragraph}>
          Montar a página de pagamento da loja com três formas: Pix, cartão e boleto.
        </span>
        <span className={styles.paragraph}>
          O aluno precisa entender em que pé está o pagamento.
        </span>
      </span>
    </>
  );
}

function Checklist() {
  const [done, setDone] = useState(DONE_AT_START);

  useEffect(() => {
    if (done === ITEMS.length) return undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(
      () => setDone(reduced ? ITEMS.length : done + 1),
      reduced ? 0 : CHECK_EVERY,
    );
    return () => clearTimeout(timer);
  }, [done]);

  const complete = done === ITEMS.length;
  return (
    <>
      <span className={styles.cardTitle}>{TITLE}</span>
      <span className={styles.listHead}>
        <span>Formas de pagamento</span>
        <span className={complete ? styles.complete : styles.count}>
          {done} de {ITEMS.length}
          {complete && ", completo"}
        </span>
      </span>
      <span className={styles.progress}>
        <span
          className={`${styles.fill} ${complete ? styles.fillComplete : ""}`}
          style={{ transform: `scaleX(${done / ITEMS.length})` }}
        />
      </span>
      {ITEMS.map((item, index) => (
        <span key={item} className={styles.item} data-done={index < done || undefined}>
          <span className={styles.box} />
          <span className={styles.itemText}>{item}</span>
        </span>
      ))}
    </>
  );
}

function Images() {
  return (
    <>
      <span className={styles.cardTitle}>{TITLE}</span>
      <span className={styles.images}>
        {IMAGES.map(({ name, Thumb }, index) => (
          <span key={name} className={styles.image} style={{ "--index": index }}>
            <span className={styles.thumb}>
              <Thumb />
            </span>
            <span className={styles.imageName}>{name}</span>
          </span>
        ))}
      </span>
      <span className={styles.comment} style={{ "--index": IMAGES.length }}>
        <span className={styles.label}>Comentário</span>
        O QR code do Pix vence em 30 minutos.
      </span>
    </>
  );
}

const PARTS = [Description, Checklist, Images];

// O card aberto em HTML, no lugar dos três prints. Só a parte da esquerda muda a cada passo.
// first: primeira cena da página, que espera o card chegar da viagem.
// forward: a parte nova vem de baixo ao avançar e de cima ao voltar.
export default function OpenCard({ step, alt, first = false, forward = true }) {
  const Part = PARTS[step];

  return (
    <div
      role="img"
      aria-label={alt}
      className={styles.card}
      data-first={first || undefined}
      data-back={!forward || undefined}
    >
      <div className={styles.bar}>
        {/* key: cada passo é uma mudança nova, e o aviso de salvo se repete. */}
        <span key={step} className={styles.status}>
          <span className={styles.saving}>Salvando…</span>
          <span className={styles.saved}>Salvo às 14:32</span>
        </span>
        <CloseIcon />
      </div>
      <div className={styles.body}>
        <div key={step} className={styles.part}>
          <Part />
        </div>
        <div className={styles.side}>
          <span className={styles.primary}>
            <DoubleCheckIcon />
            Marcar como concluído
          </span>
          <span className={styles.label}>Coluna (status)</span>
          <span className={`${styles.field} ${styles.select}`}>
            Em Produção
            <span className={styles.down}>
              <ChevronIcon />
            </span>
          </span>
          <span className={styles.label}>Prioridade</span>
          <span className={styles.choices}>
            <span className={`${styles.choice} ${styles.chosen}`}>
              <ArrowUpIcon />
              Alta
            </span>
            <span className={styles.choice}>
              <EqualIcon />
              Média
            </span>
            <span className={styles.choice}>
              <ArrowDownIcon />
              Baixa
            </span>
          </span>
          <span className={styles.label}>Prazo</span>
          <span className={`${styles.field} ${styles.select}`}>
            18/12/2026
            <CalendarIcon />
          </span>
          <span className={styles.late}>
            <AlertIcon />
            Atrasado
          </span>
          <span className={styles.archive}>
            <ArchiveIcon />
            Arquivar card
          </span>
        </div>
      </div>
    </div>
  );
}
