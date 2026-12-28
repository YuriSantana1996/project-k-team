import { ViewTransition } from "react";
import CardSteps from "@/components/site/CardSteps/CardSteps";
import Scene from "@/components/site/Scene/Scene";

export const metadata = {
  title: "O card",
  description: "Descrição, prioridade, prazo, checklists, prints e comentários: tudo sobre a tarefa fica no card.",
};

export default function CardPage() {
  return (
    <Scene
      title="Tudo sobre a tarefa fica no card"
      lead="Veja um exemplo: a página de checkout de uma loja de cursos."
    >
      {/* Os passos entram como texto; o print, com nome próprio, viaja sozinho. */}
      <ViewTransition enter="text-3" exit="text-out" default="none">
        <CardSteps />
      </ViewTransition>
    </Scene>
  );
}
