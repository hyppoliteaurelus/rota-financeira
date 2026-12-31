import {
  ACCOUNTS,
  ACCOUNT_LABELS,
  CATEGORY_LABELS,
  CURRENCY,
  PERIOD,
  TRANSACTIONS,
  type AccountId,
  type CategoryId,
  type Transaction,
} from "./data";
import { parseDateQuery } from "./dates";
import { formatDate, formatMoney, formatShortDate } from "./format";

export type ReplyKind =
  | "saldo"
  | "divida"
  | "gastos"
  | "entradas"
  | "transacoes"
  | "fora_do_periodo"
  | "orientacao";

export interface ReplyRow {
  label: string;
  amount: number;
  detail?: string;
}

export interface Reply {
  kind: ReplyKind;
  title: string;
  paragraphs: string[];
  rows?: ReplyRow[];
  total?: { label: string; amount: number };
  /** Lista do que pode ser consultado, exibida nas respostas de orientação. */
  tips?: string[];
}

export const SUGGESTIONS = [
  "Qual é meu saldo?",
  "Gastos por categoria em dezembro",
  "Quanto gastei com alimentação?",
  "Quanto devo no cartão?",
  "Gastos no cartão entre 01/12 e 10/12",
  "Gastos por conta",
];

const TIPS = [
  "Saldo disponível da conta corrente",
  "Dívida do cartão de crédito",
  "Gastos por categoria: alimentação, transporte e viagem",
  "Gastos por conta: conta corrente ou cartão",
  "Gastos em um intervalo de datas, por exemplo “entre 01/12 e 15/12”",
];

const PERIOD_TEXT = `${formatDate(PERIOD.start)} a ${formatDate(PERIOD.end)}`;
const FICTITIOUS = "Lembrete: todos os dados são fictícios.";

const CATEGORY_WORDS: Record<CategoryId, RegExp> = {
  alimentacao: /\b(alimentacao|comida|restaurantes?|refeic\w*|mercado|lanches?)\b/,
  transporte: /\b(transportes?|taxi|uber|onibus|metro|locomocao)\b/,
  viagem: /\b(viagem|viagens|passagem|passagens|hotel|hoteis|hospedagem)\b/,
};

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function sum(items: readonly { amount: number }[]): number {
  return items.reduce((acc, item) => acc + item.amount, 0);
}

function accountAmount(id: AccountId): number {
  return ACCOUNTS.find((account) => account.id === id)?.amount ?? 0;
}

function detectCategories(text: string): CategoryId[] {
  const found: CategoryId[] = [];
  if (CATEGORY_WORDS.alimentacao.test(text)) found.push("alimentacao");
  if (CATEGORY_WORDS.transporte.test(text)) found.push("transporte");
  if (CATEGORY_WORDS.viagem.test(text)) found.push("viagem");
  return found;
}

function detectAccount(text: string): AccountId | null {
  const card = /\b(cartao|cartoes|credito)\b/.test(text);
  const checking = /\b(conta corrente|corrente|debito)\b/.test(text);
  if (card && !checking) return "cartao";
  if (checking && !card) return "corrente";
  return null;
}

function guidance(intro: string): Reply {
  return {
    kind: "orientacao",
    title: "Posso ajudar com estas consultas",
    paragraphs: [
      intro,
      `Os dados fictícios cobrem apenas ${PERIOD_TEXT}, sempre em ${CURRENCY}.`,
    ],
    tips: TIPS,
  };
}

function outOfPeriod(): Reply {
  return {
    kind: "fora_do_periodo",
    title: "Sem dados para esse período",
    paragraphs: [
      `Só tenho dados fictícios de ${PERIOD_TEXT}. Não vou inventar valores para outras datas.`,
      "Você pode perguntar sobre dezembro de 2026, por exemplo “Gastos entre 01/12 e 15/12”.",
    ],
    tips: TIPS,
  };
}

function balanceReply(): Reply {
  return {
    kind: "saldo",
    title: "Saldo disponível",
    paragraphs: [
      `Seu saldo disponível na conta corrente é ${formatMoney(accountAmount("corrente"))}.`,
      `Separadamente, o cartão de crédito tem uma dívida de ${formatMoney(accountAmount("cartao"))}. Dívida é um valor devido: não é dinheiro disponível e não foi descontada do saldo acima.`,
      FICTITIOUS,
    ],
    rows: [
      { label: "Conta corrente — saldo disponível", amount: accountAmount("corrente") },
      { label: "Cartão de crédito — dívida (valor devido)", amount: accountAmount("cartao") },
    ],
  };
}

function debtReply(): Reply {
  return {
    kind: "divida",
    title: "Dívida do cartão",
    paragraphs: [
      `Você deve ${formatMoney(accountAmount("cartao"))} no cartão de crédito.`,
      "Esse é um valor devido, ou seja, quanto ainda precisa ser pago. Ele não é saldo disponível e é o valor informado na conta, não a soma dos gastos do período.",
      FICTITIOUS,
    ],
    rows: [{ label: "Cartão de crédito — dívida (valor devido)", amount: accountAmount("cartao") }],
  };
}

function incomeReply(start: string, end: string): Reply {
  const items = TRANSACTIONS.filter(
    (t) => t.type === "entrada" && t.date >= start && t.date <= end,
  );
  if (items.length === 0) {
    return {
      kind: "entradas",
      title: "Entradas",
      paragraphs: [
        `Não encontrei entradas de ${formatDate(start)} a ${formatDate(end)} nos dados fictícios.`,
      ],
    };
  }
  return {
    kind: "entradas",
    title: "Entradas",
    paragraphs: [
      `Entradas de ${formatDate(start)} a ${formatDate(end)}. Entradas não são gastos e ficam fora dos totais de gastos.`,
      FICTITIOUS,
    ],
    rows: items.map((t) => ({
      label: `${formatShortDate(t.date)} — ${t.description}`,
      amount: t.amount,
      detail: ACCOUNT_LABELS[t.account],
    })),
    total: { label: "Total de entradas", amount: sum(items) },
  };
}

function transactionsReply(start: string, end: string): Reply {
  const items = TRANSACTIONS.filter((t) => t.date >= start && t.date <= end);
  if (items.length === 0) {
    return {
      kind: "transacoes",
      title: "Transações",
      paragraphs: [
        `Não encontrei transações de ${formatDate(start)} a ${formatDate(end)} nos dados fictícios.`,
      ],
    };
  }
  const spent = items.filter((t) => t.type === "gasto");
  return {
    kind: "transacoes",
    title: "Transações",
    paragraphs: [
      `Transações de ${formatDate(start)} a ${formatDate(end)}. O total considera apenas gastos; entradas ficam de fora.`,
      FICTITIOUS,
    ],
    rows: items.map((t) => ({
      label: `${formatShortDate(t.date)} — ${t.description}`,
      amount: t.amount,
      detail: `${t.type === "entrada" ? "Entrada" : "Gasto"} · ${ACCOUNT_LABELS[t.account]}`,
    })),
    total: { label: "Total de gastos", amount: sum(spent) },
  };
}

function groupRows<K extends string>(
  items: readonly Transaction[],
  keyOf: (t: Transaction) => K | null,
  labels: Record<K, string>,
): ReplyRow[] {
  const totals = new Map<K, number>();
  for (const item of items) {
    const key = keyOf(item);
    if (key === null) continue;
    totals.set(key, (totals.get(key) ?? 0) + item.amount);
  }
  return [...totals.entries()]
    .map(([key, amount]) => ({ label: labels[key], amount }))
    .toSorted((a, b) => b.amount - a.amount || a.label.localeCompare(b.label, "pt-BR"));
}

function spendingReply(
  text: string,
  categories: CategoryId[],
  account: AccountId | null,
  start: string,
  end: string,
): Reply {
  const items = TRANSACTIONS.filter(
    (t) =>
      t.type === "gasto" &&
      t.date >= start &&
      t.date <= end &&
      (categories.length === 0 || (t.category !== null && categories.includes(t.category))) &&
      (account === null || t.account === account),
  );

  const filters: string[] = [];
  if (categories.length > 0) {
    filters.push(`com ${categories.map((c) => CATEGORY_LABELS[c].toLowerCase()).join(" e ")}`);
  }
  if (account !== null) {
    filters.push(account === "cartao" ? "no cartão de crédito" : "na conta corrente");
  }
  const scope = `${filters.join(" ")}${filters.length > 0 ? " " : ""}de ${formatDate(start)} a ${formatDate(end)}`;

  if (items.length === 0) {
    return {
      kind: "gastos",
      title: "Gastos",
      paragraphs: [
        `Não encontrei gastos ${scope} nos dados fictícios. Não vou estimar um valor.`,
        `Os dados cobrem ${PERIOD_TEXT}.`,
      ],
    };
  }

  const total = sum(items);
  const byAccount = /\bpor (conta|contas|cartao)\b/.test(text);
  const byCategory = /\bcategorias?\b/.test(text);
  const single = categories.length === 1;

  let rows: ReplyRow[];
  let title: string;
  if (byAccount && account === null) {
    rows = groupRows(items, (t) => t.account, ACCOUNT_LABELS);
    title = "Gastos por conta";
  } else if (single && !byCategory) {
    rows = items.map((t) => ({
      label: `${formatShortDate(t.date)} — ${t.description}`,
      amount: t.amount,
      detail: ACCOUNT_LABELS[t.account],
    }));
    const only = categories[0];
    title = only === undefined ? "Gastos" : `Gastos com ${CATEGORY_LABELS[only].toLowerCase()}`;
  } else {
    rows = groupRows(items, (t) => t.category, CATEGORY_LABELS);
    title = "Gastos por categoria";
  }

  return {
    kind: "gastos",
    title,
    paragraphs: [
      `Você gastou ${formatMoney(total)} ${scope}.`,
      "Entradas de dinheiro não entram nesse total.",
      FICTITIOUS,
    ],
    rows,
    total: { label: "Total de gastos", amount: total },
  };
}

/**
 * Responde uma pergunta usando somente os dados locais fictícios.
 * Nada é enviado a serviços externos: tudo é calculado aqui.
 */
export function answer(question: string): Reply {
  const text = normalize(question);
  if (text.length === 0) {
    return guidance("Digite uma pergunta ou escolha uma das sugestões.");
  }

  const dates = parseDateQuery(text);
  if (dates.status === "outside") return outOfPeriod();
  if (dates.status === "invalid") {
    return guidance("Não reconheci essa data. Use o formato dia/mês, por exemplo 05/12.");
  }
  if (dates.status === "relative") {
    return guidance(
      "Não consigo interpretar datas relativas como “ontem” ou “semana passada”. Informe as datas, por exemplo “entre 01/12 e 07/12”.",
    );
  }

  const hasRange = dates.status === "range";
  const start = hasRange ? dates.start : PERIOD.start;
  const end = hasRange ? dates.end : PERIOD.end;

  const categories = detectCategories(text);
  const account = detectAccount(text);

  const wantsDebt = /\b(divida|dividas|devo|devendo|dever|fatura|faturas)\b/.test(text);
  const wantsSpending =
    /\b(gast\w*|despesas?|categorias?|paguei|comprei|compras?)\b/.test(text) || categories.length > 0;
  const wantsBalance = /\b(saldo|saldos|disponivel|quanto tenho|quanto eu tenho)\b/.test(text);
  const wantsIncome = /\b(entradas?|receitas?|recebi|recebido|depositos?|ganhei)\b/.test(text);
  const wantsList = /\b(transacoes|transacao|extrato|lancamentos?|movimentac\w*)\b/.test(text);

  if (wantsDebt) return debtReply();
  if (wantsSpending) return spendingReply(text, categories, account, start, end);
  if (wantsIncome) return incomeReply(start, end);
  if (wantsList) return transactionsReply(start, end);
  if (wantsBalance) return account === "cartao" ? debtReply() : balanceReply();
  if (account === "cartao" && !hasRange) return debtReply();
  if (account === "corrente" && !hasRange) return balanceReply();
  if (hasRange) return spendingReply(text, categories, account, start, end);

  if (/^(oi|ola|bom dia|boa tarde|boa noite|ajuda|help|menu)\b/.test(text)) {
    return guidance("Olá! Sou o Assistente Financeiro Rota.");
  }
  return guidance(
    "Não tenho dados para responder a essa pergunta e não vou inventar uma resposta.",
  );
}

/** Texto corrido da resposta, usado por leitores de tela e nos testes. */
export function replyToText(reply: Reply): string {
  const parts = [reply.title, ...reply.paragraphs];
  for (const row of reply.rows ?? []) {
    parts.push(`${row.label}: ${formatMoney(row.amount)}${row.detail ? ` (${row.detail})` : ""}`);
  }
  if (reply.total) parts.push(`${reply.total.label}: ${formatMoney(reply.total.amount)}`);
  for (const tip of reply.tips ?? []) parts.push(tip);
  return parts.join("\n");
}
