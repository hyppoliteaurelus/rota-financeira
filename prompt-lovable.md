# Especificação para o Lovable

Primeiro envie no modo de conversa e revise o plano antes de implementar.

## Objetivo

Crie o Assistente Financeiro Rota para uma agência de viagens. O cliente consulta saldos e gastos ao planejar uma viagem. Use português brasileiro e deixe claro que todos os dados são fictícios.

## Escopo da Etapa 1

- Interface responsiva de chat com cabeçalho, histórico, campo de pergunta e sugestões clicáveis.
- Use apenas dados locais fictícios. Sem login, chaves ou integrações reais.
- Contas em USD: conta corrente com saldo disponível de 2450,50 e cartão com dívida de 320,00.
- Transações em dezembro de 2026: alimentação 45 e 55 na conta corrente, transporte 70 no cartão e 30 na conta corrente, viagem 180 e 90 no cartão. Uma entrada de 900 na conta corrente deve ser excluída dos gastos.
- Responda sobre saldo, dívida e gastos por categoria, conta e intervalo de datas. Calcule os totais a partir dos dados.
- Explique que dívida do cartão é valor devido. Mostre a moeda e não invente dados quando a pergunta estiver fora do período ou do escopo.
- Use texto acessível, contraste legível e navegação por teclado. Não envie perguntas a serviços externos.

## Critérios de aceite

1. “Qual é meu saldo?” mostra USD 2450,50 e separa a dívida.
2. “Gastos por categoria em dezembro” mostra viagem 270, alimentação 100 e transporte 100, total 470 USD.
3. “Quanto gastei com alimentação?” mostra 100 USD.
4. “Quanto devo no cartão?” mostra 320 USD de dívida.
5. Perguntas sem dados recebem orientação sobre o que pode ser consultado.

## Etapa 2 futura

Descreva como um backend autenticado poderia consultar o provedor com segredos no servidor e consentimento. Não implemente acesso a contas reais nesta etapa.
