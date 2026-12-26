"use client";

import { useState } from "react";
import Button from "@/components/ui/Button/Button";
import ChoiceGroup from "@/components/ui/ChoiceGroup/ChoiceGroup";
import { DialogClose } from "@/components/ui/Dialog/Dialog";
import { stepCount, stepLabel } from "@/lib/steps";
import formStyles from "../ChecklistForm/ChecklistForm.module.css";

const NONE = "";

// Passo do checklist (RF14). Fica dentro de um Dialog, que só fecha depois da resposta:
// se falhar, a escolha continua aqui.
export default function ChecklistStepForm({ initial, columns, onSubmit }) {
  const [value, setValue] = useState(initial ?? NONE);
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);

  // Coluna que virou a última depois de escolhida continua na lista, para não sumir a marcação.
  const options = columns
    .map(({ id }, index) => ({ value: id, label: stepLabel(index + 1) }))
    .filter((option, index) => index < stepCount(columns) || option.value === initial);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    const result = await onSubmit(value === NONE ? null : value);
    setPending(false);
    if (!result.ok) setError(result.error);
  }

  return (
    <form className={formStyles.form} onSubmit={submit}>
      <ChoiceGroup
        legend="Passo"
        name="checklist-step"
        options={[{ value: NONE, label: "Nenhum" }, ...options]}
        defaultValue={value}
        error={error}
        onChange={(next) => {
          setValue(next);
          setError(null);
        }}
      />
      <div className={formStyles.actions}>
        <DialogClose asChild>
          <Button variant="ghost">Cancelar</Button>
        </DialogClose>
        <Button type="submit" loading={pending}>
          {pending ? "Salvando…" : "Salvar passo"}
        </Button>
      </div>
    </form>
  );
}
