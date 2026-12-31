import { createFileRoute } from "@tanstack/react-router";

import { Chat } from "@/components/chat/Chat";

const TITLE = "Assistente Financeiro Rota — saldo e gastos da sua viagem";
const DESCRIPTION =
  "Pergunte sobre saldo, dívida do cartão e gastos por categoria, conta e período ao planejar sua viagem. Demonstração com dados fictícios em USD.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <Chat />;
}
