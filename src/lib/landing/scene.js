// Chamar antes de trocar de página. Se houver uma viagem no meio, encerra na hora:
// sem isso, o React só começaria a próxima quando a anterior terminasse.
export function startScene(direction = "forward") {
  const { dataset } = document.documentElement;
  dataset.navigated = "link";
  dataset.direction = direction;
  document.activeViewTransition?.skipTransition();
}

// Chegou rolando para trás? Então a página com passos começa pelo último.
export function arrivedBackwards() {
  if (typeof document === "undefined") return false;
  const { navigated, direction } = document.documentElement.dataset;
  return navigated === "link" && direction === "back";
}
