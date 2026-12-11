"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function assinar(callback: () => void) {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

/** true quando o sistema pede movimento reduzido. */
export function useMovimentoReduzido(): boolean {
  return useSyncExternalStore(
    assinar,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

/**
 * Conta de 0 até `alvo` depois de `atrasoMs`.
 * Com movimento reduzido, mostra o valor final na hora.
 */
export function useContagem(alvo: number, atrasoMs = 0, duracaoMs = 1100): number {
  const reduzido = useMovimentoReduzido();
  const [valor, setValor] = useState(0);

  useEffect(() => {
    if (reduzido || alvo === 0) return;
    let raf = 0;
    let inicio = 0;
    const passo = (t: number) => {
      if (!inicio) inicio = t;
      const p = Math.min(1, (t - inicio) / duracaoMs);
      const suavizado = 1 - Math.pow(1 - p, 3);
      setValor(Math.round(alvo * suavizado * 10) / 10);
      if (p < 1) raf = requestAnimationFrame(passo);
    };
    const timer = window.setTimeout(() => {
      raf = requestAnimationFrame(passo);
    }, atrasoMs);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [alvo, atrasoMs, duracaoMs, reduzido]);

  if (reduzido || alvo === 0) return alvo;
  return Number.isInteger(alvo) ? Math.round(valor) : valor;
}
