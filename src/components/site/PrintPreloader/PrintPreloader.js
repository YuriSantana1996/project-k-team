"use client";

import { useEffect } from "react";

// Busca os prints das outras páginas depois que a atual carregou:
// a viagem não pode começar com a imagem de destino em branco.
export default function PrintPreloader({ prints }) {
  useEffect(() => {
    const load = () => {
      const wide = window.matchMedia("(min-width: 768px)").matches;
      prints.forEach(({ desktop, mobile, sizes }) => {
        const image = new window.Image();
        image.sizes = sizes;
        image.srcset = wide ? desktop : mobile;
      });
    };
    if (document.readyState === "complete") {
      load();
      return undefined;
    }
    window.addEventListener("load", load, { once: true });
    return () => window.removeEventListener("load", load);
  }, [prints]);

  return null;
}
