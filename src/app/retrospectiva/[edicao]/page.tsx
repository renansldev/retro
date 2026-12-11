import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Retrospectiva } from "@/components/retrospectiva/Retrospectiva";
import { buscarEdicao, listarEdicoes } from "@/data/retrospectiva";

/** Cada edição é uma página inteira dependente do parâmetro, toda pré-renderizada. */
export const instant = false;

export function generateStaticParams() {
  return listarEdicoes().map((e) => ({ edicao: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/retrospectiva/[edicao]">): Promise<Metadata> {
  const edicao = buscarEdicao((await params).edicao);
  if (!edicao) return {};
  return {
    title: `Retrospectiva ${edicao.ano}`,
    description: `A história do ano ${edicao.ano} do Conectados.`,
    robots: edicao.somenteDesenvolvimento ? { index: false } : undefined,
  };
}

export default async function EdicaoPage({ params }: PageProps<"/retrospectiva/[edicao]">) {
  const edicao = buscarEdicao((await params).edicao);
  if (!edicao) notFound();
  return <Retrospectiva edicao={edicao} />;
}
