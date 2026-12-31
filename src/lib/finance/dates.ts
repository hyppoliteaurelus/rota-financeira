import { PERIOD } from "./data";

export type DateQuery =
  | { status: "none" }
  | { status: "range"; start: string; end: string }
  | { status: "outside"; reason: string }
  | { status: "relative" }
  | { status: "invalid" };

const OTHER_MONTHS = [
  "janeiro",
  "fevereiro",
  "marco",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
];

const RELATIVE_TERMS =
  /\b(hoje|ontem|anteontem|amanha|semana|quinzena|mes passado|ano passado|ultimo mes|ultimos|ultimas|proximo|proxima|trimestre|semestre)\b/;

function iso(day: number): string {
  return `${PERIOD.year}-${String(PERIOD.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function validDay(day: number): boolean {
  return Number.isInteger(day) && day >= 1 && day <= 31;
}

/**
 * Interpreta datas de uma pergunta já normalizada (minúsculas, sem acentos).
 * Só existem dados em dezembro de 2026; qualquer outro mês ou ano é "outside".
 */
export function parseDateQuery(text: string): DateQuery {
  const otherMonth = OTHER_MONTHS.find((m) => new RegExp(`\\b${m}\\b`).test(text));
  if (otherMonth) return { status: "outside", reason: "mês diferente de dezembro" };

  for (const match of text.matchAll(/\b(19|20)\d{2}\b/g)) {
    if (Number(match[0]) !== PERIOD.year) {
      return { status: "outside", reason: `ano diferente de ${PERIOD.year}` };
    }
  }

  const days: number[] = [];

  // Datas com barra: 03/12 ou 03/12/2026
  const slashDates = [...text.matchAll(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/g)];
  for (const match of slashDates) {
    const day = Number(match[1]);
    const month = Number(match[2]);
    const yearText = match[3];
    if (month < 1 || month > 12 || !validDay(day)) return { status: "invalid" };
    if (month !== PERIOD.month) return { status: "outside", reason: "mês diferente de dezembro" };
    if (yearText !== undefined) {
      const year = yearText.length === 2 ? 2000 + Number(yearText) : Number(yearText);
      if (year !== PERIOD.year) return { status: "outside", reason: `ano diferente de ${PERIOD.year}` };
    }
    days.push(day);
  }

  if (days.length === 0) {
    // "de 3 a 12", "entre 3 e 12", "dias 3 a 12", "do dia 3 ao dia 12"
    const range = text.match(
      /\b(?:de|do|entre|dias?|desde)\s+(?:o\s+)?(?:dia\s+)?(\d{1,2})\s+(?:a|ao|ate|e)\s+(?:o\s+)?(?:dia\s+)?(\d{1,2})\b/,
    );
    if (range) {
      days.push(Number(range[1]), Number(range[2]));
    } else {
      const single = text.match(/\bdia\s+(\d{1,2})\b/) ?? text.match(/\b(\d{1,2})\s+de\s+dezembro\b/);
      if (single) days.push(Number(single[1]));
    }
    if (days.some((d) => !validDay(d))) return { status: "invalid" };
  }

  if (days.length === 0) {
    if (RELATIVE_TERMS.test(text)) return { status: "relative" };
    return { status: "none" };
  }

  const first = days[0] ?? 1;
  const second = days[1];
  if (second !== undefined) {
    return { status: "range", start: iso(Math.min(first, second)), end: iso(Math.max(first, second)) };
  }
  if (/\b(desde|a partir|depois|apos)\b/.test(text)) {
    return { status: "range", start: iso(first), end: PERIOD.end };
  }
  if (/\b(ate|antes)\b/.test(text)) {
    return { status: "range", start: PERIOD.start, end: iso(first) };
  }
  return { status: "range", start: iso(first), end: iso(first) };
}
