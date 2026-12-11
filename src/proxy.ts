import { NextResponse, type NextRequest } from "next/server";
import { listarEdicoes } from "@/data/retrospectiva";

/**
 * Edição inexistente → 404 de verdade (status HTTP), antes de a página começar a ser enviada.
 * Sem isto, o streaming da página responde 200 com a tela de "não encontrado".
 */
const ROTAS_PERMITIDAS = new Set([...listarEdicoes().map((e) => e.slug), "opengraph-image"]);

export function proxy(request: NextRequest) {
  const segmento = decodeURIComponent(request.nextUrl.pathname.split("/")[2] ?? "");
  if (!ROTAS_PERMITIDAS.has(segmento)) {
    return NextResponse.rewrite(new URL("/_edicao-nao-encontrada", request.url));
  }
}

export const config = {
  matcher: "/retrospectiva/:edicao",
};
