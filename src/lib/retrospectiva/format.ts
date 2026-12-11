const inteiro = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

/** 1234 → "1.234"; 12.5 → "12,5". */
export function formatarNumero(n: number): string {
  return Number.isInteger(n) ? inteiro.format(n) : decimal.format(n);
}

/**
 * Escolhe singular ou plural.
 * No uso brasileiro, só o 1 fica no singular: "0 cultos", "1 culto", "2 cultos".
 */
export function plural(n: number, singular: string, pluralForm: string): string {
  return Math.abs(n) === 1 ? singular : pluralForm;
}

/** "3 cultos", "1 culto", "1.240 células". */
export function contagem(n: number, singular: string, pluralForm: string): string {
  return `${formatarNumero(n)} ${plural(n, singular, pluralForm)}`;
}

/** ["A"] → "A"; ["A","B"] → "A e B"; ["A","B","C"] → "A, B e C". */
export function listaNatural(itens: string[]): string {
  if (itens.length <= 1) return itens.join("");
  return `${itens.slice(0, -1).join(", ")} e ${itens[itens.length - 1]}`;
}

/** "Música — Artista · Ao vivo" (partes opcionais omitidas). */
export function creditoFaixa(f: { artista?: string; versao?: string }): string {
  return [f.artista, f.versao].filter(Boolean).join(" · ");
}
