// Ponte entre a rolagem (ScrollNavigator) e a página que tem passos (CardSteps).
let handler = null;

// A página registra quem troca o passo; a função devolvida desfaz o registro.
export function onStepRequest(callback) {
  handler = callback;
  return () => {
    if (handler === callback) handler = null;
  };
}

// direction: 1 avança, -1 volta. Devolve false se não há mais passo nessa direção.
export const moveStep = (direction) => handler?.(direction) ?? false;
