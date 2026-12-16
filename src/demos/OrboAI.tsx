import { BookOpen, GitBranch, Gavel, Inbox, ListChecks, Radar, Route, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Logo } from "../lib/pecas";
import type { PropsDemo } from "../lib/produtos";
import { medir } from "../lib/medicao";
import { calar } from "../lib/voz";
import { Titulo, type Atividade, type Coluna, type Ctx, type Tela } from "./orboai/base";
import { Andamentos, PublicacoesTela } from "./orboai/Entradas";
import { NovosProcessos } from "./orboai/Novos";
import { Oportunidades } from "./orboai/Oportunidades";
import { Orbita } from "./orboai/Orbita";
import { Projecao } from "./orboai/Projecao";
import { Teses } from "./orboai/Teses";

const INICIAIS: Atividade[] = [
  { id: 1, titulo: "Enviar cálculo ao perito", quem: "Caio", prazo: "quarta", origem: "Rede Bom Grão", coluna: "Fazendo" },
  { id: 2, titulo: "Protocolar procuração", quem: "Lívia", prazo: "segunda", origem: "Transportes Araucária", coluna: "Feito" },
];

const TELAS: { id: Tela; nome: string; icone: LucideIcon | null; aviso?: number }[] = [
  { id: "orbita", nome: "Órbita", icone: null },
  { id: "oportunidades", nome: "Oportunidades", icone: Radar },
  { id: "publicacoes", nome: "Publicações", icone: Gavel, aviso: 2 },
  { id: "andamentos", nome: "Andamentos", icone: Route, aviso: 4 },
  { id: "novos", nome: "Novos processos", icone: Inbox, aviso: 4 },
  { id: "teses", nome: "Teses", icone: BookOpen },
  { id: "projecao", nome: "Projeção", icone: GitBranch },
  { id: "atividades", nome: "Atividades", icone: ListChecks },
];

export function OrboAI({ feito }: PropsDemo) {
  const [tela, setTela] = useState<Tela>("orbita");
  const [vistas, setVistas] = useState<Tela[]>(["orbita"]);
  const [atividades, setAtividades] = useState(INICIAIS);
  const novas = atividades.filter((a) => a.nova).length;

  const ctx: Ctx = {
    feito,
    ir: (t) => { calar(); medir("demo_tela", { tela: t }); setTela(t); setVistas((v) => (v.includes(t) ? v : [...v, t])); },
    criar: (a) => { medir("tarefa_criada", { tela, quantidade: Array.isArray(a) ? a.length : 1 }); setAtividades((l) => [...(Array.isArray(a) ? a : [a]).map((x, i) => ({ ...x, id: l.length + i + 1, coluna: "A fazer" as const, nova: true })), ...l]); },
  };

  const conteudo: Record<Tela, ReactNode> = {
    orbita: <Orbita {...ctx} />,
    oportunidades: <Oportunidades {...ctx} />,
    publicacoes: <PublicacoesTela {...ctx} />,
    andamentos: <Andamentos {...ctx} />,
    novos: <NovosProcessos {...ctx} />,
    teses: <Teses {...ctx} />,
    projecao: <Projecao {...ctx} />,
    atividades: <Atividades lista={atividades} mover={(id) => setAtividades((l) => l.map((a) => (a.id === id ? { ...a, nova: false, coluna: a.coluna === "A fazer" ? "Fazendo" : "Feito" } : a)))} />,
  };

  return (
    <div className="oa">
      <nav className="oa-menu" aria-label="Menu do Órbo AI">
        <p aria-label="Órbo AI"><Logo /><strong aria-hidden>AI</strong></p>
        {TELAS.map((t) => {
          const n = t.id === "atividades" ? novas : vistas.includes(t.id) ? 0 : t.aviso;
          return (
            <button key={t.id} type="button" aria-current={t.id === tela ? "page" : undefined} onClick={() => ctx.ir(t.id)}>
              {t.icone ? <t.icone size={18} aria-hidden /> : <img src="/img/orbo-o.svg" alt="" width={18} height={18} />}
              {t.nome}{!!n && <b>{n}</b>}
            </button>
          );
        })}
        <small>Escritório Modelo (fictício)</small>
      </nav>
      {/* Todas ficam montadas para a conversa e as análises não se perderem ao trocar de tela. */}
      {TELAS.map((t) => <div key={t.id} className="oa-tela" hidden={t.id !== tela}>{conteudo[t.id]}</div>)}
    </div>
  );
}

function Atividades({ lista, mover }: { lista: Atividade[]; mover: (id: number) => void }) {
  const colunas: Coluna[] = ["A fazer", "Fazendo", "Feito"];
  return <div className="oa-rola"><Titulo t="Atividades">Tudo o que você aprovou nas outras telas chega aqui, com responsável e prazo.</Titulo>
    <div className="kanban">{colunas.map((c) => { const itens = lista.filter((a) => a.coluna === c); return <section key={c}><h5>{c} <span>{itens.length}</span></h5>
      {!itens.length && <p className="vazio">{c === "A fazer" ? "Aprove uma publicação ou uma oportunidade para ver a tarefa nascer aqui." : "Nada por enquanto."}</p>}
      {itens.map((a) => <article key={a.id} className={a.nova ? "nova surge" : ""}><strong>{a.titulo}</strong><small>{a.origem}</small><footer><span>{a.quem}, {a.prazo}</span>{c !== "Feito" && <button type="button" onClick={() => mover(a.id)}>{c === "A fazer" ? "Começar" : "Concluir"}</button>}</footer></article>)}
    </section>; })}</div></div>;
}
