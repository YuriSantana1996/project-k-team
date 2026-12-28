import PriorityTag from "@/components/kanban/PriorityTag/PriorityTag";
import { AlertIcon, CalendarIcon, ForwardIcon } from "@/components/ui/icons";
import styles from "./DetailScene.module.css";

const TEXT = "O aluno precisa entender em que pé está o pagamento.";

function Save() {
  return (
    <div className={styles.panel}>
      <span className={styles.status}>
        <span className={styles.saving}>Salvando…</span>
        <span className={styles.saved}>Salvo às 14:32</span>
      </span>
      <span className={styles.label}>Descrição</span>
      <span className={styles.field}>
        {TEXT.split(" ").map((word, index) => (
          <span key={index} className={styles.word} style={{ "--index": index }}>
            {word}{" "}
          </span>
        ))}
      </span>
    </div>
  );
}

function Undo() {
  return (
    <>
      <div className={styles.panel}>
        <span className={styles.label}>Formas de pagamento</span>
        <span className={styles.item}>Cartão de crédito em até 12 vezes</span>
        <span className={`${styles.item} ${styles.removed}`}>Boleto com data de vencimento</span>
        <span className={styles.item}>Testar os três fluxos no celular</span>
      </div>
      <div className={styles.toast}>
        <span>Item “Boleto com data de vencimento” excluído.</span>
        <span className={styles.undo}>Desfazer</span>
      </div>
    </>
  );
}

function Late() {
  return (
    <div className={styles.panel}>
      <span className={styles.title}>Página de checkout com Pix, cartão e boleto</span>
      <span className={styles.row}>
        <PriorityTag priority="alta" />
        <span className={styles.swap}>
          <span className={styles.due}>
            <CalendarIcon />
            18 dez
          </span>
          <span className={styles.late}>
            <AlertIcon />
            Atrasado · 18 dez
          </span>
        </span>
      </span>
    </div>
  );
}

function Keyboard() {
  return (
    <>
      <div className={styles.columns}>
        <div className={styles.column}>
          <span className={styles.label}>Em Produção</span>
        </div>
        <div className={styles.column}>
          <span className={styles.label}>Banco Dev</span>
          <span className={styles.moving}>Página de checkout</span>
        </div>
      </div>
      <div className={styles.keys}>
        <kbd className={styles.key}>Espaço</kbd>
        <kbd className={styles.key}>
          <ForwardIcon />
        </kbd>
        <kbd className={styles.key}>Espaço</kbd>
      </div>
    </>
  );
}

const SCENES = { salvar: Save, desfazer: Undo, atraso: Late, teclado: Keyboard };

// first: a primeira cena espera a viagem entre páginas terminar.
export default function DetailScene({ id, alt, first = false }) {
  const Scene = SCENES[id];

  return (
    <div role="img" aria-label={alt} className={styles.scene} data-first={first || undefined}>
      <Scene />
    </div>
  );
}
