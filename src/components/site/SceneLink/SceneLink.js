"use client";

import Link from "next/link";
import { startScene } from "@/lib/landing/scene";

// Link entre páginas do site, com a viagem do print.
export default function SceneLink({ children, ...props }) {
  return (
    <Link {...props} onNavigate={() => startScene()}>
      {children}
    </Link>
  );
}
