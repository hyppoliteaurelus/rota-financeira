import { CURRENCY } from "./data";

/** "USD 2450,50": moeda sempre visível, vírgula decimal, sem separador de milhar. */
export function formatMoney(amount: number): string {
  return `${CURRENCY} ${amount.toFixed(2).replace(".", ",")}`;
}

/** "2026-12-03" -> "03/12/2026" */
export function formatDate(iso: string): string {
  const [year = "", month = "", day = ""] = iso.split("-");
  return `${day}/${month}/${year}`;
}

/** "2026-12-03" -> "03/12" */
export function formatShortDate(iso: string): string {
  const [, month = "", day = ""] = iso.split("-");
  return `${day}/${month}`;
}
