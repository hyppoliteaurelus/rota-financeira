import type { Reply } from "@/lib/finance/assistant";
import { formatMoney } from "@/lib/finance/format";

export function ReplyCard({ reply }: { reply: Reply }) {
  return (
    <div className="space-y-3">
      <h3 className="font-display text-lg leading-snug font-semibold">{reply.title}</h3>
      {reply.paragraphs.map((paragraph) => (
        <p key={paragraph} className="leading-relaxed">
          {paragraph}
        </p>
      ))}

      {reply.rows && reply.rows.length > 0 && (
        <dl className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-background">
          {reply.rows.map((row) => (
            <div
              key={`${row.label}-${row.detail ?? ""}`}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 px-3 py-2.5"
            >
              <dt className="min-w-0">
                <span className="block font-medium">{row.label}</span>
                {row.detail && (
                  <span className="block text-sm text-muted-foreground">{row.detail}</span>
                )}
              </dt>
              <dd className="font-semibold whitespace-nowrap tabular-nums">
                {formatMoney(row.amount)}
              </dd>
            </div>
          ))}
          {reply.total && (
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 bg-accent px-3 py-2.5 text-accent-foreground">
              <dt className="min-w-0 font-semibold">{reply.total.label}</dt>
              <dd className="font-display text-lg font-semibold whitespace-nowrap tabular-nums">
                {formatMoney(reply.total.amount)}
              </dd>
            </div>
          )}
        </dl>
      )}

      {reply.tips && reply.tips.length > 0 && (
        <div>
          <p className="font-medium">O que você pode consultar:</p>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 marker:text-coral">
            {reply.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
