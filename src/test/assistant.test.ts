import { describe, expect, it } from "vitest";

import { answer, replyToText } from "@/lib/finance/assistant";

function amountOf(reply: ReturnType<typeof answer>, label: string): number | undefined {
  return reply.rows?.find((row) => row.label.startsWith(label))?.amount;
}

describe("Assistente Financeiro Rota — critérios de aceite", () => {
  it("1. saldo mostra USD 2450,50 e separa a dívida", () => {
    const reply = answer("Qual é meu saldo?");
    expect(reply.kind).toBe("saldo");
    expect(replyToText(reply)).toContain("USD 2450,50");
    expect(amountOf(reply, "Conta corrente")).toBe(2450.5);
    expect(amountOf(reply, "Cartão de crédito")).toBe(320);
    expect(replyToText(reply)).toContain("valor devido");
  });

  it("2. gastos por categoria em dezembro: viagem 270, alimentação 100, transporte 100, total 470 USD", () => {
    const reply = answer("Gastos por categoria em dezembro");
    expect(reply.rows).toEqual([
      { label: "Viagem", amount: 270 },
      { label: "Alimentação", amount: 100 },
      { label: "Transporte", amount: 100 },
    ]);
    expect(reply.total?.amount).toBe(470);
    expect(replyToText(reply)).toContain("USD 470,00");
  });

  it("3. gastos com alimentação somam 100 USD", () => {
    const reply = answer("Quanto gastei com alimentação?");
    expect(reply.total?.amount).toBe(100);
    expect(replyToText(reply)).toContain("USD 100,00");
  });

  it("4. dívida do cartão é 320 USD, explicada como valor devido", () => {
    const reply = answer("Quanto devo no cartão?");
    expect(reply.kind).toBe("divida");
    expect(replyToText(reply)).toContain("USD 320,00");
    expect(replyToText(reply)).toContain("valor devido");
  });

  it("5. perguntas sem dados recebem orientação, sem valores inventados", () => {
    for (const question of ["Qual a previsão do tempo em Lisboa?", "Quanto gastei em novembro?", "Gastos em 2025"]) {
      const reply = answer(question);
      expect(["orientacao", "fora_do_periodo"]).toContain(reply.kind);
      expect(reply.rows).toBeUndefined();
      expect(reply.total).toBeUndefined();
      expect(reply.tips?.length).toBeGreaterThan(0);
    }
  });
});

describe("Regras de cálculo", () => {
  it("a entrada de 900 fica fora dos gastos", () => {
    expect(answer("Quanto gastei na conta corrente?").total?.amount).toBe(130);
    expect(answer("Quanto gastei em dezembro?").total?.amount).toBe(470);
  });

  it("filtra por conta", () => {
    expect(answer("Gastos no cartão").total?.amount).toBe(340);
    expect(answer("Gastos por conta").rows).toEqual([
      { label: "Cartão de crédito", amount: 340 },
      { label: "Conta corrente", amount: 130 },
    ]);
  });

  it("filtra por intervalo de datas (inclusive)", () => {
    expect(answer("Gastos entre 03/12 e 09/12").total?.amount).toBe(295);
    expect(answer("Gastos de 10 a 20 de dezembro").total?.amount).toBe(145);
    expect(answer("Gastos com viagem até 10/12/2026").total?.amount).toBe(180);
    expect(answer("Gastos a partir de 18/12").total?.amount).toBe(120);
  });

  it("combina categoria, conta e período", () => {
    expect(answer("Gastos com transporte no cartão entre 01/12 e 10/12").total?.amount).toBe(70);
  });

  it("não inventa valor quando o filtro não encontra gastos", () => {
    const reply = answer("Gastos com alimentação no cartão");
    expect(reply.total).toBeUndefined();
    expect(replyToText(reply)).toContain("Não encontrei gastos");
  });
});
