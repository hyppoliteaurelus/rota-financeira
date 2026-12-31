import { ACCOUNTS, ACCOUNT_LABELS, TRANSACTIONS } from "@/lib/finance/data";
import { formatMoney, formatShortDate } from "@/lib/finance/format";

/** Resumo dos dados fictícios que alimentam as respostas do assistente. */
export function DataPanel() {
  return (
    <div className="space-y-6">
      <section aria-labelledby="contas-titulo">
        <h2 id="contas-titulo" className="font-display text-lg font-semibold">
          Contas fictícias
        </h2>
        <ul className="mt-3 space-y-3">
          {ACCOUNTS.map((account) => (
            <li
              key={account.id}
              className="rounded-xl border border-border bg-card p-4 shadow-soft"
            >
              <p className="text-sm text-muted-foreground">{account.label}</p>
              <p className="mt-1 font-display text-2xl font-semibold tabular-nums">
                {formatMoney(account.amount)}
              </p>
              <p className="mt-1 text-sm font-medium">
                {account.kind === "saldo" ? "Saldo disponível" : "Dívida — valor devido"}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="transacoes-titulo">
        <h2 id="transacoes-titulo" className="font-display text-lg font-semibold">
          Transações de dezembro de 2026
        </h2>
        <ul className="mt-3 divide-y divide-border rounded-xl border border-border bg-card">
          {TRANSACTIONS.map((t) => (
            <li
              key={t.id}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-baseline gap-x-3 px-4 py-2.5"
            >
              <span className="text-sm text-muted-foreground tabular-nums">
                {formatShortDate(t.date)}
              </span>
              <span className="min-w-0">
                <span className="block font-medium">{t.description}</span>
                <span className="block text-sm text-muted-foreground">
                  {ACCOUNT_LABELS[t.account]}
                  {t.type === "entrada" ? " · não é gasto" : ""}
                </span>
              </span>
              <span className="font-medium whitespace-nowrap tabular-nums">
                {t.type === "entrada" ? "+ " : ""}
                {formatMoney(t.amount)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
