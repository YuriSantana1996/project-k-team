// Reorganiza com movimento: medir antes, deixar o React mudar a tela e animar cada
// elemento de onde ele estava até o lugar novo. Usado no filtro da página Quadros.

const MOVE = { duration: 400, easing: "cubic-bezier(0.34, 1.3, 0.64, 1)" }; // passa um pouco e volta
const ENTER = { duration: 250, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };

const running = new WeakMap();

// Onde cada [data-flip] aparece agora, mesmo no meio de outra animação.
export function snapshot(root) {
  return new Map(
    [...root.querySelectorAll("[data-flip]")].map((element) => [
      element.dataset.flip,
      element.getBoundingClientRect(),
    ]),
  );
}

export function play(root, before) {
  const elements = [...root.querySelectorAll("[data-flip]")];
  // Clique no meio da animação: encerra a anterior antes de medir o lugar final.
  elements.forEach((element) => running.get(element)?.cancel());

  const moves = elements.map((element) => {
    const from = before.get(element.dataset.flip);
    if (!from) return [element, [{ opacity: 0, transform: "scale(0.92)" }, {}], ENTER];
    const to = element.getBoundingClientRect();
    const x = from.left - to.left;
    const y = from.top - to.top;
    return x || y ? [element, [{ transform: `translate(${x}px, ${y}px)` }, {}], MOVE] : null;
  });
  // Só anima depois de medir todos. Sem animate (navegador antigo), a troca é imediata.
  moves.filter(Boolean).forEach(([element, frames, options]) => {
    const animation = element.animate?.(frames, options);
    if (animation) running.set(element, animation);
  });
}
