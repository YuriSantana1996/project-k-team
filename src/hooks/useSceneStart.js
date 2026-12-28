"use client";

import { useEffect, useEffectEvent } from "react";

const START = 700; // ms: a abertura e a viagem entre páginas (--duration-scene) terminam antes
const VISIBLE = 0.4; // parte do elemento que precisa estar na tela

// Chama onStart uma vez, quando a cena da landing pode começar: elemento na tela e
// viagem entre páginas encerrada. Com movimento reduzido, chama logo, com reduced: true.
export function useSceneStart(ref, onStart) {
  const start = useEffectEvent(onStart);

  useEffect(() => {
    let timer = null;
    let active = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timer = setTimeout(() => start({ reduced: true }));
      return () => clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        clearTimeout(timer);
        if (!isIntersecting) return;
        timer = setTimeout(async () => {
          observer.disconnect();
          // A viagem começa um pouco depois de a página montar. Se ainda durar, espera.
          await document.activeViewTransition?.finished.catch(() => {});
          if (active) start({ reduced: false });
        }, START);
      },
      { threshold: VISIBLE },
    );
    observer.observe(ref.current);

    return () => {
      active = false;
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [ref]);
}
