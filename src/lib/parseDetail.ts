// src/lib/parseDetail.ts
// =============================================================================
// Convierte una línea de los JSON ("Etiqueta: texto (Mes AAAA).") en partes para poder
// darles jerarquía visual distinta en pantalla. NO hace falta cambiar los JSON.
//
//   "Udemy: JavaScript Moderno (Mar 2026)."  →  { label: "Udemy", text: "JavaScript Moderno", date: "Mar 2026" }
//   "Texto sin dos puntos"                   →  { label: "",      text: "Texto sin dos puntos" }
// =============================================================================
export interface Detail {
  label: string;
  text: string;
  date?: string;
}

// Paréntesis final con un año dentro: "(Sep 2026)." o "(Feb 2026)"
const TRAILING_DATE = /\s*\(([^()]*\d{4}[^()]*)\)\s*\.?\s*$/;
// Una etiqueta más larga que esto no es una etiqueta: es una frase que lleva ":" por casualidad.
const MAX_LABEL_LENGTH = 45;

export function parseDetail(raw: string, { extractDate = false } = {}): Detail {
  let rest = raw.trim();
  let date: string | undefined;

  if (extractDate) {
    const match = rest.match(TRAILING_DATE);
    if (match) {
      date = match[1].trim();
      rest = rest.slice(0, match.index).trim();
    }
  }

  const colon = rest.indexOf(':');
  if (colon > 0 && colon <= MAX_LABEL_LENGTH) {
    return { label: rest.slice(0, colon).trim(), text: rest.slice(colon + 1).trim(), date };
  }
  return { label: '', text: rest, date };
}
