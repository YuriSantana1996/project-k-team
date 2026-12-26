import { describe } from "vitest";
import { checklistName, nextStepColumn, planSteps, stepOf, visibleTitle } from "./steps";

const columns = ["a", "b", "c", "d"].map((id) => ({ id }));
const lists = (...columnIds) => columnIds.map((columnId, index) => ({ id: `l${index}`, columnId }));

it("o passo é a posição da coluna e acompanha a troca de ordem", () => {
  expect(stepOf(columns, "b")).toBe(2);
  expect(stepOf([columns[0], columns[2], columns[1]], "b")).toBe(3);
  expect(stepOf(columns, null)).toBeNull();
  expect(stepOf(columns, "excluida")).toBeNull();
});

describe("planSteps", () => {
  const plan = (...ids) => planSteps(columns, lists(...ids)).map((link) => Object.values(link));

  it("numera na ordem e para antes da última coluna", () => {
    expect(plan(null, null, null, null)).toEqual([["l0", "a"], ["l1", "b"], ["l2", "c"]]);
  });

  it("não mexe nos escolhidos nem repete o passo deles", () => {
    expect(plan("b", null, null)).toEqual([["l1", "c"]]);
    expect(plan(null, "a", null)).toEqual([["l0", "b"], ["l2", "c"]]);
  });

  it("com uma coluna só, não há passo", () => {
    expect(planSteps([columns[0]], lists(null))).toEqual([]);
  });
});

it("checklist novo recebe o passo seguinte ao último usado", () => {
  expect(nextStepColumn(columns, [])).toBe("a");
  expect(nextStepColumn(columns, lists("a", null, "b"))).toBe("c");
  expect(nextStepColumn(columns, lists("c"))).toBeNull();
  expect(nextStepColumn([columns[0]], [])).toBeNull();
});

it("título que só repete o passo some, e o número é sempre o atual", () => {
  expect(visibleTitle("Passo 1", 2)).toBe("");
  expect(checklistName("Passo 1", 2)).toBe("Passo 2");
  expect(checklistName("Requisitos", 2)).toBe("Requisitos");
  expect(checklistName("Passo 1", null)).toBe("Passo 1");
});
