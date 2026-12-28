import DemoBoards from "@/components/site/DemoBoards/DemoBoards";
import Print from "@/components/site/Print/Print";
import Scene from "@/components/site/Scene/Scene";
import styles from "./page.module.css";

const LEAD = "Separe por contexto: estudo, venda ou empresa. O filtro mostra só o que importa agora.";

export const metadata = { title: "Quadros", description: LEAD };

export default function BoardsPage() {
  return (
    <Scene title="Um quadro para cada projeto" lead={LEAD}>
      <Print className={styles.print}>
        <DemoBoards />
      </Print>
    </Scene>
  );
}
