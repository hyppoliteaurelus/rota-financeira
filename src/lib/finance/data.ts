// Dados 100% fictícios do Assistente Financeiro Rota. Nenhum dado real é usado.

export const CURRENCY = "USD";

/** Período coberto pelos dados fictícios (inclusive nas duas pontas). */
export const PERIOD = { start: "2026-12-01", end: "2026-12-31", month: 12, year: 2026 };

export type AccountId = "corrente" | "cartao";
export type CategoryId = "alimentacao" | "transporte" | "viagem";

export interface Account {
  id: AccountId;
  label: string;
  /** "saldo" = dinheiro disponível; "divida" = valor devido. */
  kind: "saldo" | "divida";
  amount: number;
}

export interface Transaction {
  id: string;
  /** Data ISO (AAAA-MM-DD). */
  date: string;
  type: "gasto" | "entrada";
  category: CategoryId | null;
  account: AccountId;
  amount: number;
  description: string;
}

export const ACCOUNTS: readonly Account[] = [
  { id: "corrente", label: "Conta corrente", kind: "saldo", amount: 2450.5 },
  { id: "cartao", label: "Cartão de crédito", kind: "divida", amount: 320 },
];

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  alimentacao: "Alimentação",
  transporte: "Transporte",
  viagem: "Viagem",
};

export const ACCOUNT_LABELS: Record<AccountId, string> = {
  corrente: "Conta corrente",
  cartao: "Cartão de crédito",
};

export const TRANSACTIONS: readonly Transaction[] = [
  { id: "t1", date: "2026-12-03", type: "gasto", category: "alimentacao", account: "corrente", amount: 45, description: "Alimentação" },
  { id: "t2", date: "2026-12-06", type: "gasto", category: "transporte", account: "cartao", amount: 70, description: "Transporte" },
  { id: "t3", date: "2026-12-09", type: "gasto", category: "viagem", account: "cartao", amount: 180, description: "Viagem" },
  { id: "t4", date: "2026-12-12", type: "gasto", category: "alimentacao", account: "corrente", amount: 55, description: "Alimentação" },
  { id: "t5", date: "2026-12-18", type: "gasto", category: "viagem", account: "cartao", amount: 90, description: "Viagem" },
  { id: "t6", date: "2026-12-22", type: "gasto", category: "transporte", account: "corrente", amount: 30, description: "Transporte" },
  { id: "t7", date: "2026-12-24", type: "entrada", category: null, account: "corrente", amount: 900, description: "Entrada" },
];
