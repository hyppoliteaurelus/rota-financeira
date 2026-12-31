import { RotateCcw, SendHorizontal, Wallet } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { answer, replyToText, SUGGESTIONS, type Reply } from "@/lib/finance/assistant";

import { DataPanel } from "./DataPanel";
import { ReplyCard } from "./ReplyCard";
import { RotaMark } from "./RotaMark";

type Message =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "assistant"; reply: Reply };

const WELCOME: Reply = {
  kind: "orientacao",
  title: "Olá! Vamos planejar sua viagem?",
  paragraphs: [
    "Sou o Assistente Financeiro Rota. Consulto saldo, dívida do cartão e gastos de dezembro de 2026, sempre em USD.",
    "Todos os dados são fictícios e as respostas são calculadas aqui no seu navegador: nenhuma pergunta é enviada a serviços externos.",
  ],
};

const INITIAL: Message[] = [{ id: 0, role: "assistant", reply: WELCOME }];

export function Chat() {
  const [messages, setMessages] = useState<Message[]>(INITIAL);
  const [draft, setDraft] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const nextId = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length > 1) endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  function ask(question: string) {
    const text = question.trim();
    if (text.length === 0) return;
    const reply = answer(text);
    const id = nextId.current;
    nextId.current += 2;
    setMessages((current) => [
      ...current,
      { id, role: "user", text },
      { id: id + 1, role: "assistant", reply },
    ]);
    setAnnouncement(`Resposta do assistente: ${replyToText(reply)}`);
    setDraft("");
    inputRef.current?.focus();
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(draft);
  }

  function reset() {
    setMessages(INITIAL);
    setAnnouncement("Conversa reiniciada.");
    setDraft("");
    inputRef.current?.focus();
  }

  return (
    <div className="flex h-dvh flex-col">
      <a
        href="#pergunta"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Pular para o campo de pergunta
      </a>

      <header className="border-b border-border bg-card">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <RotaMark className="size-9 shrink-0 sm:size-10" />
            <div className="min-w-0">
              <h1 className="font-display text-base leading-tight font-semibold sm:text-xl">
                Assistente Financeiro Rota
              </h1>
              <p className="hidden truncate text-sm text-muted-foreground sm:block">
                Saldo e gastos para planejar sua viagem
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden" aria-label="Ver dados">
                  <Wallet aria-hidden="true" />
                  <span className="hidden sm:inline">Ver dados</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
                <SheetHeader>
                  <SheetTitle className="font-display">Dados da demonstração</SheetTitle>
                  <SheetDescription>
                    Valores fictícios em USD usados nas respostas.
                  </SheetDescription>
                </SheetHeader>
                <div className="px-4 pb-6">
                  <DataPanel />
                </div>
              </SheetContent>
            </Sheet>
            <Button
              variant="ghost"
              onClick={reset}
              disabled={messages.length === 1}
              aria-label="Reiniciar conversa"
            >
              <RotateCcw aria-hidden="true" />
              <span className="hidden sm:inline">Reiniciar</span>
            </Button>
          </div>
        </div>
      </header>

      <p
        role="note"
        className="border-b border-notice-border bg-notice px-4 py-2 text-center text-sm font-medium text-notice-foreground"
      >
        Demonstração: todos os dados são fictícios. Nenhuma conta real é consultada.
      </p>

      <div className="mx-auto grid min-h-0 w-full max-w-6xl flex-1 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_22rem]">
        <main className="flex min-h-0 min-w-0 flex-col">
          <div
            role="log"
            aria-live="off"
            aria-label="Histórico da conversa"
            className="paper-grid min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6"
          >
            <ol className="mx-auto flex max-w-2xl flex-col gap-4">
              {messages.map((message) =>
                message.role === "user" ? (
                  <li key={message.id} className="animate-message-in flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 wrap-break-word text-primary-foreground shadow-soft">
                      <span className="sr-only">Você perguntou: </span>
                      {message.text}
                    </div>
                  </li>
                ) : (
                  <li key={message.id} className="animate-message-in flex justify-start">
                    <article
                      aria-label="Resposta do assistente"
                      className="w-full max-w-[92%] rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-3.5 shadow-soft sm:max-w-[85%]"
                    >
                      <ReplyCard reply={message.reply} />
                    </article>
                  </li>
                ),
              )}
            </ol>
            <div ref={endRef} />
          </div>

          <div className="border-t border-border bg-card px-4 py-3 sm:px-6">
            <div className="mx-auto max-w-2xl">
              <h2 id="sugestoes-titulo" className="text-sm font-medium text-muted-foreground">
                Sugestões de pergunta
              </h2>
              <ul
                aria-labelledby="sugestoes-titulo"
                className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0"
              >
                {SUGGESTIONS.map((suggestion) => (
                  <li key={suggestion} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => ask(suggestion)}
                      className="min-h-10 cursor-pointer rounded-full border border-input bg-background px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors hover:bg-accent hover:text-accent-foreground"
                    >
                      {suggestion}
                    </button>
                  </li>
                ))}
              </ul>

              <form onSubmit={onSubmit} className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                <div className="min-w-0">
                  <label htmlFor="pergunta" className="sr-only">
                    Sua pergunta
                  </label>
                  <input
                    id="pergunta"
                    ref={inputRef}
                    type="text"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="Pergunte sobre saldo ou gastos"
                    autoComplete="off"
                    maxLength={300}
                    aria-describedby="pergunta-ajuda"
                    className="h-12 w-full rounded-xl border border-input bg-background px-4 text-base placeholder:text-muted-foreground"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={draft.trim().length === 0}
                  className="h-12 rounded-xl bg-coral px-5 text-base text-coral-foreground hover:bg-coral/90"
                >
                  <SendHorizontal aria-hidden="true" />
                  <span className="hidden sm:inline">Enviar</span>
                  <span className="sr-only sm:hidden">Enviar</span>
                </Button>
                <p id="pergunta-ajuda" className="col-span-2 text-sm text-muted-foreground">
                  Pressione Enter para enviar. Dados de 01/12/2026 a 31/12/2026, em USD.
                </p>
              </form>
            </div>
          </div>
          <div aria-live="polite" className="sr-only">
            {announcement}
          </div>
        </main>

        <aside
          aria-label="Dados da demonstração"
          className="hidden overflow-y-auto border-l border-border bg-secondary/50 p-6 lg:block"
        >
          <DataPanel />
        </aside>
      </div>
    </div>
  );
}
