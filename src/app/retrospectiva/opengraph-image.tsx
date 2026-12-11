import { ImageResponse } from "next/og";
import { edicaoAtual } from "@/data/retrospectiva";
import { formatarNumero } from "@/lib/retrospectiva/format";
import { montarResumo, textoMetrica } from "@/lib/retrospectiva/slides";

export const alt = "Resumo da Retrospectiva Conectados";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Imagem de prévia do link compartilhado, com os números do ano. */
export default function Image() {
  const edicao = edicaoAtual();
  const r = montarResumo(edicao);
  const destaques = [
    ...r.metricas.map(textoMetrica),
    r.km !== null ? `${formatarNumero(r.km)} km` : null,
  ].filter(Boolean) as string[];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "#14102b",
          color: "#fff6e9",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 700 }}>conectados</div>
          {edicao.demo && (
            <div
              style={{
                display: "flex",
                fontSize: 22,
                padding: "6px 16px",
                borderRadius: 999,
                background: "#fff6e9",
                color: "#14102b",
              }}
            >
              DADOS DE EXEMPLO
            </div>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 44 }}>Retrospectiva</div>
          <div style={{ display: "flex", fontSize: 220, lineHeight: 0.85, color: "#d7ff3a", letterSpacing: -12 }}>{r.ano}</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
          {destaques.map((d) => (
            <div
              key={d}
              style={{
                display: "flex",
                fontSize: 30,
                padding: "10px 22px",
                borderRadius: 999,
                background: "#ff5a36",
                color: "#14102b",
              }}
            >
              {d}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
