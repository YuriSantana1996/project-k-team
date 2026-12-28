import { cleanup, fireEvent, render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { onStepRequest } from "@/lib/landing/stepRequest";
import ScrollNavigator from "./ScrollNavigator";

const push = vi.fn();
const router = { push };
let pathname;
vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => router,
}));

let time;
// O jsdom não calcula layout: a altura da página é informada à mão.
const setPage = ({ scrollY = 0, height = window.innerHeight }) => {
  Object.defineProperty(window, "scrollY", { value: scrollY, configurable: true });
  Object.defineProperty(document.documentElement, "scrollHeight", {
    value: height,
    configurable: true,
  });
};
const send = (type, props) => {
  const event = new Event(type);
  Object.defineProperty(event, "timeStamp", { value: time });
  Object.assign(event, props);
  fireEvent(window, event);
};
const wheel = (deltaY, props) =>
  send("wheel", { deltaX: 0, deltaY, deltaMode: 0, ctrlKey: false, ...props });
const swipe = (distance, sideways = 0) => {
  send("touchstart", { touches: [{ clientX: 200, clientY: 400 }] });
  time += 100;
  send("touchend", {
    changedTouches: [{ clientX: 200 - sideways, clientY: 400 - distance }],
  });
};
const open = (path) => {
  pathname = path;
  render(<ScrollNavigator />);
};

beforeEach(() => {
  push.mockClear();
  time = 10000;
  setPage({});
});

describe("troca de página pela rolagem", () => {
  it("segue a ordem do menu, para a frente e para trás", () => {
    open("/conheca/quadros");
    wheel(100);
    expect(push).toHaveBeenLastCalledWith("/conheca/celular");
    time += 1000;
    wheel(-100);
    expect(push).toHaveBeenLastCalledWith("/conheca/card");
  });

  it("não passa da primeira nem da última página", () => {
    open("/");
    wheel(-100);
    expect(push).not.toHaveBeenCalled();
  });

  it("para na última página", () => {
    open("/conheca/detalhes");
    wheel(100);
    expect(push).not.toHaveBeenCalled();
  });

  it("o gesto que começou fora da borda não troca", () => {
    setPage({ scrollY: 100, height: window.innerHeight + 500 });
    open("/conheca/quadros");
    wheel(100);
    setPage({ scrollY: 500, height: window.innerHeight + 500 });
    time += 50;
    wheel(100);
    expect(push).not.toHaveBeenCalled();
    time += 300;
    wheel(100);
    expect(push).toHaveBeenCalledTimes(1);
  });

  it("o embalo do touchpad conta como um gesto só", () => {
    open("/");
    for (let i = 0; i < 40; i += 1) {
      wheel(80);
      time += 50;
    }
    expect(push).toHaveBeenCalledTimes(1);
  });

  it("ignora zoom, rolagem lateral e toque curto", () => {
    open("/conheca/quadros");
    wheel(100, { ctrlKey: true });
    wheel(50, { deltaX: 200 });
    swipe(40);
    swipe(100, 200);
    expect(push).not.toHaveBeenCalled();
  });

  it("ao sair da landing, desfaz o ajuste de rolagem do navegador", () => {
    open("/conheca/quadros");
    expect(document.documentElement.style.overscrollBehaviorY).toBe("contain");
    cleanup();
    expect(document.documentElement.style.overscrollBehaviorY).toBe("");
  });

  it("deslizar o dedo troca de página", () => {
    open("/conheca/quadros");
    swipe(120);
    expect(push).toHaveBeenCalledExactlyOnceWith("/conheca/celular");
  });
});

describe("passos dentro da página", () => {
  it("cada gesto anda um passo; quando acabam, troca de página", () => {
    let step = 0;
    const stop = onStepRequest((direction) => {
      const target = step + direction;
      if (target < 0 || target > 2) return false;
      step = target;
      return true;
    });
    open("/conheca/card");
    wheel(100);
    expect(step).toBe(1);
    time += 600;
    swipe(120);
    expect(step).toBe(2);
    expect(push).not.toHaveBeenCalled();
    time += 600;
    wheel(100);
    expect(push).toHaveBeenCalledExactlyOnceWith("/conheca/quadros");
    stop();
  });

  it("o embalo não pula passos", () => {
    const request = vi.fn(() => true);
    const stop = onStepRequest(request);
    open("/conheca/card");
    for (let i = 0; i < 40; i += 1) {
      wheel(80);
      time += 50;
    }
    expect(request).toHaveBeenCalledTimes(1);
    stop();
  });

  it("voltar da página seguinte avisa a direção", () => {
    open("/conheca/quadros");
    wheel(-100);
    expect(document.documentElement.dataset.direction).toBe("back");
  });
});
