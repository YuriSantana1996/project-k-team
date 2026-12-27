"use client";

import { useEffect, useRef, useState } from "react";
import { Popover } from "radix-ui";
import IconButton from "@/components/ui/IconButton/IconButton";
import { HelpIcon } from "@/components/ui/icons";
import styles from "./HelpTip.module.css";

// Tempo para o mouse só passar por cima sem abrir, e para ir do botão até o balão.
const HOVER_DELAY = 150;

// Botão "?" com uma explicação curta. Abre ao passar o mouse, ao tocar ou com Enter.
// Por quê Popover e não Tooltip: o Tooltip do Radix não abre no toque.
export default function HelpTip({ label, children }) {
  const [open, setOpen] = useState(false);
  const timer = useRef(null);
  // O mouse está no botão ou no balão.
  const hovering = useRef(false);
  // Aberto pelo mouse, o balão não mexe no foco: a pessoa pode estar digitando.
  const openedByMouse = useRef(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  function change(value, byMouse) {
    clearTimeout(timer.current);
    if (value) openedByMouse.current = byMouse;
    setOpen(value);
  }

  function hover(event, value) {
    if (event.pointerType !== "mouse") return;
    hovering.current = value;
    clearTimeout(timer.current);
    if (value !== open) timer.current = setTimeout(() => change(value, true), HOVER_DELAY);
  }

  function keepFocus(event) {
    if (openedByMouse.current) event.preventDefault();
  }

  return (
    <Popover.Root open={open} onOpenChange={(value) => change(value, false)}>
      <Popover.Trigger
        asChild
        onPointerEnter={(event) => hover(event, true)}
        onPointerLeave={(event) => hover(event, false)}
        onClick={(event) => {
          // Com o mouse em cima, clicar mostra; sem isto, fecharia o que o hover abriu.
          if (!hovering.current) return;
          event.preventDefault();
          if (!open) change(true, true);
        }}
      >
        <IconButton label={label} icon={<HelpIcon />} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className={styles.tip}
          aria-label={label}
          sideOffset={4}
          collisionPadding={8}
          onOpenAutoFocus={keepFocus}
          onCloseAutoFocus={keepFocus}
          onPointerEnter={(event) => hover(event, true)}
          onPointerLeave={(event) => hover(event, false)}
        >
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
