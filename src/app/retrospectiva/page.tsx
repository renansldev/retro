import type { Metadata, Viewport } from "next";
import { Retrospectiva } from "@/components/retrospectiva/Retrospectiva";
import { edicaoAtual } from "@/data/retrospectiva";

export function generateMetadata(): Metadata {
  const { ano } = edicaoAtual();
  return {
    title: `Retrospectiva ${ano}`,
    description: `A história do ano ${ano} do Conectados: encontros, viagens e as músicas que marcaram o grupo.`,
    openGraph: {
      title: `Retrospectiva Conectados ${ano}`,
      description: "Reveja o nosso ano em encontros, viagens e músicas.",
      locale: "pt_BR",
      type: "website",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#14102b",
};

export default function RetrospectivaPage() {
  return <Retrospectiva edicao={edicaoAtual()} />;
}
