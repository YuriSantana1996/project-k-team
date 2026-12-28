import { ViewTransition } from "react";
import DetailsDemo from "@/components/site/DetailsDemo/DetailsDemo";
import Scene from "@/components/site/Scene/Scene";

export const metadata = {
  title: "Detalhes",
  description: "O K-TEAM salva sozinho, deixa desfazer, avisa quando o prazo passou e funciona pelo teclado.",
};

export default function DetailsPage() {
  return (
    <Scene title="Feito para não atrapalhar">
      {/* A lista entra como texto; a moldura, com nome próprio, viaja sozinha. */}
      <ViewTransition enter="text-2" exit="text-out" default="none">
        <DetailsDemo />
      </ViewTransition>
    </Scene>
  );
}
