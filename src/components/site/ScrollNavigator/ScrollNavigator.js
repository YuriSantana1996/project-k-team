"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { startScene } from "@/lib/landing/scene";
import { NAV_LINKS } from "@/lib/landing/links";
import { moveStep } from "@/lib/landing/stepRequest";

const PAGES = ["/", ...NAV_LINKS.map(({ href }) => href)];

const GESTURE_GAP = 200; // ms sem evento da roda: o gesto acabou
const COOLDOWN = 900; // ms: a viagem (700) termina antes de aceitar outra troca
const STEP_COOLDOWN = 500; // ms: a troca de passo é mais curta (400)
const WHEEL_DISTANCE = 60; // px: menos que um "clique" da roda do mouse
const SWIPE_DISTANCE = 70; // px do dedo na tela
const LINE_HEIGHT = 40; // px por linha, quando o navegador mede a roda em linhas

const atTop = () => window.scrollY <= 1;
const atEnd = () =>
  window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;

// Rolar além do fim abre a próxima página; além do topo, a anterior.
// Em página com passos (/card), o gesto anda um passo antes de trocar de página.
// Só vale o gesto que já começou na borda, e cada gesto troca no máximo uma página:
// assim, quem está lendo até o fim, ou o embalo do touchpad, não troca sem querer.
export default function ScrollNavigator() {
  const router = useRouter();
  const pathname = usePathname();
  const restUntil = useRef(-Infinity);
  const wheel = useRef({ time: -Infinity });

  useEffect(() => {
    const index = PAGES.indexOf(pathname);
    if (index === -1) return undefined;
    const previous = PAGES[index - 1];
    let touch = null;

    const resting = (time) => time < restUntil.current;

    // `distance` positiva é para baixo. Devolve true se trocou de passo ou de página.
    const go = (distance, edges, time) => {
      const direction = distance > 0 ? 1 : -1;
      if (direction > 0 ? !edges.end : !edges.top) return false;
      if (moveStep(direction)) {
        restUntil.current = time + STEP_COOLDOWN;
        return true;
      }
      const href = PAGES[index + direction];
      if (!href) return false;
      restUntil.current = time + COOLDOWN;
      startScene(direction > 0 ? "forward" : "back");
      router.push(href);
      return true;
    };

    const onWheel = (event) => {
      const { timeStamp, deltaX, deltaY, deltaMode, ctrlKey } = event;
      // Ctrl + roda é zoom; de lado, é a fila de celulares.
      if (ctrlKey || Math.abs(deltaX) > Math.abs(deltaY)) return;

      if (timeStamp - wheel.current.time > GESTURE_GAP) {
        wheel.current = {
          distance: 0,
          top: atTop(),
          end: atEnd(),
          spent: resting(timeStamp),
        };
      }
      const gesture = wheel.current;
      gesture.time = timeStamp;
      if (gesture.spent) return;

      gesture.distance += deltaMode === 1 ? deltaY * LINE_HEIGHT : deltaY;
      if (Math.abs(gesture.distance) < WHEEL_DISTANCE) return;
      gesture.spent = go(gesture.distance, gesture, timeStamp);
    };

    const onTouchStart = ({ touches, timeStamp }) => {
      const zoomed = window.visualViewport?.scale > 1.01;
      touch =
        touches.length === 1 && !zoomed && !resting(timeStamp)
          ? { x: touches[0].clientX, y: touches[0].clientY, top: atTop(), end: atEnd() }
          : null;
    };

    const onTouchEnd = ({ changedTouches, timeStamp }) => {
      if (!touch) return;
      const x = touch.x - changedTouches[0].clientX;
      const y = touch.y - changedTouches[0].clientY;
      if (Math.abs(y) >= SWIPE_DISTANCE && Math.abs(y) > Math.abs(x) * 1.5) {
        go(y, touch, timeStamp);
      }
      touch = null;
    };

    const cancelTouch = () => {
      touch = null;
    };

    // Onde existe página anterior, puxar do topo volta, em vez de recarregar o site.
    document.documentElement.style.overscrollBehaviorY = previous ? "contain" : "";

    // passive: só observa, nunca trava a rolagem.
    const options = { passive: true };
    window.addEventListener("wheel", onWheel, options);
    window.addEventListener("touchstart", onTouchStart, options);
    window.addEventListener("touchend", onTouchEnd, options);
    window.addEventListener("touchcancel", cancelTouch, options);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", cancelTouch);
      // O app não usa este ajuste: ao sair da landing, ele volta ao normal.
      document.documentElement.style.overscrollBehaviorY = "";
    };
  }, [pathname, router]);

  return null;
}
