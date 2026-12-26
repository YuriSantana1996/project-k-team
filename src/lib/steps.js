// Passo de um checklist (RF14). O banco guarda a coluna; o número é a posição dela no
// quadro: Passo 1 é a 1ª coluna. Assim, reordenar as colunas não troca o trabalho de etapa.

const STEP_TITLE = /^passo\s+\d+$/i;

export const stepLabel = (step) => `Passo ${step}`;

// null: sem passo, ou a coluna não existe mais.
export function stepOf(columns, columnId) {
  const index = columns.findIndex(({ id }) => id === columnId);
  return index === -1 ? null : index + 1;
}

// Passos que dá para escolher. A última coluna fica fora: a esteira para antes dela (RN13).
export const stepCount = (columns) => Math.max(0, columns.length - 1);

// Título que só repete o passo ("Passo 2") não aparece: a etiqueta já diz, e com o número
// certo mesmo depois de trocar o passo.
export const visibleTitle = (title, step) => (step && STEP_TITLE.test(title.trim()) ? "" : title);

// Nome completo, para menus e leitor de tela.
export const checklistName = (title, step) => visibleTitle(title, step) || stepLabel(step);

// Dá aos checklists sem passo, na ordem do card, o passo seguinte ao do anterior, pulando
// os que já têm dono. Não mexe nos já escolhidos; os que sobrarem continuam sem passo.
// Devolve [{ checklistId, columnId }].
export function planSteps(columns, checklists) {
  const steps = checklists.map(({ columnId }) => stepOf(columns, columnId));
  const used = new Set(steps);
  let current = 0;
  return checklists.flatMap(({ id }, index) => {
    if (steps[index]) {
      current = Math.max(current, steps[index]);
      return [];
    }
    let next = current + 1;
    while (used.has(next)) next += 1;
    if (next > stepCount(columns)) return [];
    used.add(next);
    current = next;
    return [{ checklistId: id, columnId: columns[next - 1].id }];
  });
}

// Coluna do passo que um checklist novo recebe: o seguinte ao último usado no card.
export function nextStepColumn(columns, checklists) {
  const last = Math.max(0, ...checklists.map(({ columnId }) => stepOf(columns, columnId) ?? 0));
  return last < stepCount(columns) ? columns[last].id : null;
}
