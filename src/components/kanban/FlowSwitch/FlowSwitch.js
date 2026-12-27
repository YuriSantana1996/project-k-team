"use client";

import { useId, useState } from "react";
import { setAutoFlow } from "@/actions/boards";
import HelpTip from "@/components/ui/HelpTip/HelpTip";
import { useToast } from "@/components/ui/Toast/Toast";
import { callAction } from "@/lib/actions";
import styles from "./FlowSwitch.module.css";

// Com 2 colunas, a segunda já é a última, e a esteira nunca põe card na última (RN13).
const MIN_COLUMNS = 3;

// Uma por linha. Curtas, para as quatro caberem num celular de 360px.
const HELP = [
  "ao concluir um passo do",
  "checklist, o card passa de coluna sozinho.",
  "A última coluna é considerada “Entregue”:",
  "só você coloca ou tira cards dela.",
];

// Interruptor da esteira (RF15), antes de qual coluna ela para (RF16) e o que ela faz.
export default function FlowSwitch({ boardId, autoFlow, columns }) {
  // O que a pessoa escolheu, até o servidor mandar o valor novo.
  const [chosen, setChosen] = useState(null);
  const [saving, setSaving] = useState(false);
  const showToast = useToast();
  const id = useId();

  if (chosen && chosen.base !== autoFlow) setChosen(null);

  const on = chosen ? chosen.value : autoFlow;
  const moves = columns.length >= MIN_COLUMNS;
  const last = columns.at(-1).name;
  const state = on ? "Ligada" : "Desligada";

  async function change(value) {
    if (saving) return;
    setSaving(true);
    setChosen({ base: autoFlow, value });
    const result = await callAction(setAutoFlow, { boardId, autoFlow: value });
    setSaving(false);

    if (!result.ok) {
      setChosen(null);
      showToast({
        kind: "error",
        message: `A esteira não foi ${value ? "ligada" : "desligada"}. ${result.error}`,
        action: result.canRetry
          ? { label: "Tentar de novo", onClick: () => change(value) }
          : undefined,
      });
      return;
    }
    const where = moves
      ? `Ela para antes de "${last}".`
      : `Ela só move cards em quadros com ${MIN_COLUMNS} colunas ou mais.`;
    showToast({
      kind: "success",
      message: value ? `Esteira ligada. ${where}` : "Esteira desligada.",
    });
  }

  return (
    <div className={styles.group}>
      <HelpTip label="O que é a esteira?">
        {HELP.map((line, index) => (
          <span key={line} className={styles.line}>
            {index === 0 && <strong>Esteira ligada: </strong>}
            {line}{" "}
          </span>
        ))}
      </HelpTip>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={`${id}-label`}
        aria-describedby={on ? `${id}-hint` : undefined}
        aria-busy={saving || undefined}
        // Por quê não `disabled`: o botão perderia o foco enquanto salva.
        aria-disabled={saving || undefined}
        className={styles.flow}
        onClick={() => change(!on)}
      >
        <span className={styles.text}>
          <span>
            <span id={`${id}-label`} className={styles.label}>
              Esteira
            </span>
            : {saving ? "Salvando…" : state}
          </span>
          {on && (
            <small id={`${id}-hint`} className={styles.hint}>
              {moves ? `Para antes de: ${last}` : `Só move com ${MIN_COLUMNS} colunas ou mais`}
            </small>
          )}
        </span>
        <span className={styles.track} aria-hidden="true" />
      </button>
    </div>
  );
}
