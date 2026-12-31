# Assistente Financeiro Rota

Web app de chat para uma agência de viagens: o cliente consulta saldo, dívida do cartão e gastos ao planejar uma viagem. Interface em português do Brasil, valores em USD.

> **Todos os dados são fictícios.** Nenhuma conta real é consultada.

## Etapa 1 (implementada)

- Chat responsivo com cabeçalho, histórico, campo de pergunta e sugestões clicáveis.
- Dados locais fictícios em `src/lib/finance/data.ts`; sem login, chaves ou integrações.
- As respostas são calculadas no navegador (`src/lib/finance/assistant.ts`). Nenhuma pergunta é enviada a serviços externos.
- Consultas: saldo, dívida do cartão, gastos por categoria, por conta e por intervalo de datas.
- Entradas de dinheiro ficam fora dos totais de gastos.
- Perguntas fora do período (01/12/2026 a 31/12/2026) ou do escopo recebem orientação, sem valores inventados.

### Dados fictícios

| Conta | Tipo | Valor |
| --- | --- | --- |
| Conta corrente | Saldo disponível | USD 2450,50 |
| Cartão de crédito | Dívida (valor devido) | USD 320,00 |

| Data | Lançamento | Conta | Valor (USD) |
| --- | --- | --- | --- |
| 03/12/2026 | Alimentação | Conta corrente | 45 |
| 06/12/2026 | Transporte | Cartão | 70 |
| 09/12/2026 | Viagem | Cartão | 180 |
| 12/12/2026 | Alimentação | Conta corrente | 55 |
| 18/12/2026 | Viagem | Cartão | 90 |
| 22/12/2026 | Transporte | Conta corrente | 30 |
| 24/12/2026 | Entrada (não é gasto) | Conta corrente | 900 |

### Critérios de aceite

Cobertos por testes em `src/test/assistant.test.ts` (`bun run test`):

1. “Qual é meu saldo?” mostra USD 2450,50 e separa a dívida.
2. “Gastos por categoria em dezembro” mostra viagem 270, alimentação 100 e transporte 100, total 470 USD.
3. “Quanto gastei com alimentação?” mostra 100 USD.
4. “Quanto devo no cartão?” mostra 320 USD de dívida.
5. Perguntas sem dados recebem orientação sobre o que pode ser consultado.

## Etapa 2 (futura — não implementada)

Esta etapa descreve como o assistente poderia consultar contas reais. **Nada disso existe no código atual.**

1. **Autenticação.** O cliente entra com a própria conta. Cada requisição ao servidor carrega a sessão do cliente, e o servidor confere a identidade antes de qualquer consulta.
2. **Consentimento.** Antes de conectar uma conta, o cliente vê quais dados serão lidos (saldos e transações, somente leitura), por quanto tempo e para qual finalidade. O consentimento é registrado com data e escopo e pode ser revogado a qualquer momento; ao revogar, o acesso ao provedor é encerrado e os dados guardados são apagados.
3. **Segredos somente no servidor.** As credenciais do provedor financeiro (chave da API, segredo do cliente, tokens de acesso de cada usuário) ficam no cofre de segredos do servidor. Nunca são enviadas ao navegador nem gravadas no repositório.
4. **Consulta ao provedor pelo backend.** O navegador chama uma função do servidor (por exemplo “listar saldos” ou “listar transações do período”). O servidor valida a sessão, confere o consentimento vigente, chama o provedor com os segredos e devolve apenas os campos necessários do cliente autenticado.
5. **Isolamento por cliente.** Cada cliente só enxerga as próprias contas; as regras de acesso são aplicadas no servidor e no banco de dados, não só na interface.
6. **Mesmo motor de respostas.** O cálculo de totais continua determinístico: as funções de `src/lib/finance` passam a receber as contas e transações vindas do servidor no lugar dos dados locais.
7. **Cuidados adicionais.** Registro de auditoria dos acessos, moeda informada pelo provedor, tratamento de falhas do provedor sem inventar valores e aviso claro quando os dados estiverem desatualizados.

## Desenvolvimento

```sh
bun install
bun run dev
bun run test
```

Feito com [Lovable](https://lovable.dev): TanStack Start, React, TypeScript e Tailwind CSS.

## Aplicativo publicado

[Acessar Assistente Financeiro Rota](https://rota-balance-buddy.lovable.app)

## Prompt e ajustes no Lovable

O prompt solicitou um web app responsivo de chat em português,
com dados financeiros fictícios em USD.

A [especificação base](docs/prompt-lovable.md) detalha o cenário e os critérios de aceite. Na revisão do plano, foi solicitado que a entrega fosse um web app acessível pelo navegador, com publicação no Lovable e sincronização com GitHub.

Os ajustes incluíram consultas por conta e por intervalo de datas,
além de sugestões clicáveis e aviso permanente de dados fictícios.

## Melhoria escolhida

Consulta de gastos por categoria, conta e período.

## Prática com MCP

O MCP da Pluggy foi consultado para entender a documentação de Items. Um Item representa a conexão de um usuário com uma instituição e pode ter várias contas associadas. O identificador do Item permite relacionar essas contas à conexão. Fonte [Pluggy — Item](https://docs.pluggy.ai/pt/docs/connections/item).

O MCP da Plaid foi usado para gerar acesso ao Sandbox. As consultas de contas e transações foram feitas pela API da Plaid com esse acesso. Os dados do chat publicado permanecem locais e fictícios.

### Configuração no Codex para Windows

Instale o [uv](https://docs.astral.sh/uv/getting-started/installation/) e confira uv --version e Get-Command uvx no PowerShell. Na configuração local ~/.codex/config.toml, adicione os servidores abaixo, adaptando o caminho de uvx se necessário. Não duplique seções existentes.

~~~toml
[mcp_servers.pluggy]
url = "https://mcp.pluggy.ai/mcp"

[mcp_servers.plaid]
command = "uvx"
args = ["--with", "plaid-python<48", "mcp-server-plaid"]
env_vars = ["PLAID_CLIENT_ID", "PLAID_SECRET"]
~~~

Use somente credenciais de Sandbox, fornecidas localmente ao processo do Codex. Nunca publique valores de chaves ou tokens. O limite de versão do SDK foi necessário no teste porque versões mais novas mudaram a organização dos módulos Python. Reinicie o Codex após alterar a configuração.

### Resultado da consulta Sandbox

Exemplos de contas em USD

| Conta | Tipo | Valor corrente |
| --- | --- | ---: |
| Plaid Checking | Conta corrente | 110,00 |
| Plaid Saving | Poupança | 210,00 |
| Plaid Credit Card | Cartão de crédito | 410,00 |

No período de 01/12/2026 a 31/12/2026 foram consultadas 16 transações. As três maiores categorias de saídas positivas foram

| Categoria | Valor (USD) |
| --- | ---: |
| Outros | 7.029,63 |
| Pagamentos de empréstimos | 2.103,50 |
| Transferências de saída | 1.000,00 |

O agrupamento usa a categoria principal da Plaid e inclui transferências e pagamentos de empréstimos. Esses valores representam saídas, que podem incluir operações diferentes de compras.

## Evidências

- [Consulta de contas e saídas da Plaid](evidencias/plaid-sandbox.png)
- [Painel de publicação do Lovable](evidencias/lovable-publicacao.png)
- [Conversa no aplicativo publicado](evidencias/chat-publicado.png)
- A consulta da Pluggy usou a ferramenta query do MCP com a pergunta “O que é um Item na Pluggy e como se relaciona com contas e transações?”. A resposta foi conferida com a [documentação oficial](https://docs.pluggy.ai/pt/docs/connections/item).
