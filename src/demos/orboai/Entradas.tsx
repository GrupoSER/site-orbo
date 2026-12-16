import { useState } from "react";
import { Ouvir } from "../../lib/pecas";
import { esperar, falar, type Fala } from "../../lib/voz";
import { Gravada, Pensando, Titulo, type Ctx, type NovaAtividade } from "./base";

/* ------------------------------------------------------------------ */
/* Publicações                                                         */
/* ------------------------------------------------------------------ */

type Pub = { id: string; titulo: string; cliente: string; partes: (string | { m: string })[]; leitura: string; prazo: string; quem: string; motivo: string; plano: { t: string; q: string; p: string }[] };
const PUBS: Pub[] = [
  { id: "a", titulo: "Intimação para contrarrazões", cliente: "Metalúrgica Horizonte", partes: ["Processo 0004004-00.2024.8.21.0000. Vistos. Interposta apelação pela parte ré, ", { m: "intime-se a parte autora para apresentar contrarrazões" }, ", ", { m: "no prazo de 15 (quinze) dias" }, ". Após, remetam-se os autos ao Tribunal. Intimem-se."], leitura: "A outra parte recorreu. Temos quinze dias úteis para responder, antes de o processo subir ao Tribunal. Sugiro a Renata, que fez a inicial deste caso.", prazo: "15 dias úteis", quem: "Renata", motivo: "atua em recursos tributários e já fez a inicial deste caso", plano: [{ t: "Avisar o cliente sobre o recurso", q: "Lívia", p: "hoje" }, { t: "Redigir contrarrazões", q: "Renata", p: "dia útil 8" }, { t: "Revisar e protocolar", q: "Caio", p: "dia útil 13" }] },
  { id: "b", titulo: "Designação de perícia contábil", cliente: "Rede Bom Grão", partes: ["Processo 0005005-00.2023.8.21.0000. ", { m: "Nomeio perito contador" }, ". Faculto às partes ", { m: "a indicação de assistente técnico e a apresentação de quesitos em 15 (quinze) dias" }, ". Intimem-se."], leitura: "O juiz nomeou um perito. É a hora de indicar um assistente técnico e mandar as perguntas que interessam ao cliente. O Caio está com a semana mais leve.", prazo: "15 dias úteis", quem: "Caio", motivo: "conduziu duas perícias contábeis este ano e está com a semana leve", plano: [{ t: "Pedir ao cliente a indicação do assistente", q: "Lívia", p: "amanhã" }, { t: "Preparar os quesitos", q: "Caio", p: "dia útil 7" }, { t: "Protocolar a manifestação", q: "Caio", p: "dia útil 12" }] },
];

export function PublicacoesTela({ criar, ir, feito }: Ctx) {
  const [sel, setSel] = useState(PUBS[0]);
  const [fase, setFase] = useState<Record<string, "lendo" | "lida" | "aprovada">>({});
  const [fora, setFora] = useState<string[]>([]);
  const f = fase[sel.id];
  const mudar = (v: "lendo" | "lida" | "aprovada", id = sel.id) => setFase((x) => ({ ...x, [id]: v }));
  const analisar = async () => { const p = sel; mudar("lendo"); await esperar(1500); mudar("lida", p.id); void falar(p.leitura, "orbita"); };
  const plano = sel.plano.filter((p) => !fora.includes(p.t));
  return <div className="oa-rola"><Titulo t="Publicações">Escolha uma publicação e peça a leitura. O plano só vira tarefa quando você aprova.</Titulo>
    <div className="pubs">
      <div className="pubs-lista">{PUBS.map((p) => <button key={p.id} type="button" aria-pressed={p.id === sel.id} onClick={() => setSel(p)}><strong>{p.titulo}</strong><span>{p.cliente}</span><em>{fase[p.id] === "aprovada" ? "Plano aprovado" : fase[p.id] === "lida" ? "Lida pela Órbita" : "Aguardando leitura"}</em></button>)}</div>
      <div>
        <blockquote className={f === "lida" || f === "aprovada" ? "marcada" : ""}>{sel.partes.map((x, i) => (typeof x === "string" ? x : <mark key={i}>{x.m}</mark>))}</blockquote>
        {!f && <button type="button" className="oa-b1" onClick={() => void analisar()}>Pedir leitura da Órbita</button>}
        {f === "lendo" && <Pensando>Lendo a publicação e procurando prazos…</Pensando>}
        {(f === "lida" || f === "aprovada") && <div className="surge leitura">
          <div className="voz-linha"><p>{sel.leitura}</p><Ouvir texto={sel.leitura} /></div>
          <p><b className="selo selo-alto">{sel.prazo}</b> <strong>{sel.quem}</strong> pode assumir: {sel.motivo}.</p>
          <ul className="plano">{sel.plano.map((p) => <li key={p.t}><label><input type="checkbox" disabled={f === "aprovada"} checked={!fora.includes(p.t)} onChange={() => setFora((x) => (x.includes(p.t) ? x.filter((y) => y !== p.t) : [...x, p.t]))} /><span>{p.t}<small>{p.q}, {p.p}</small></span></label></li>)}</ul>
          {f === "lida" ? <button type="button" className="oa-b1" disabled={!plano.length} onClick={() => { criar(plano.map((p) => ({ titulo: p.t, quem: p.q, prazo: p.p, origem: sel.cliente }))); mudar("aprovada"); feito("publicacao"); }}>Aprovar plano e criar {plano.length} {plano.length === 1 ? "tarefa" : "tarefas"}</button>
            : <Gravada ver={() => ir("atividades")} texto="Plano aprovado." />}
        </div>}
      </div>
    </div></div>;
}

/* ------------------------------------------------------------------ */
/* Andamentos                                                          */
/* ------------------------------------------------------------------ */

type And = { id: string; hora: string; cliente: string; bruto: string; leitura?: string; titulo?: string; tarefa?: NovaAtividade };
const ANDS: And[] = [
  { id: "1", hora: "9h41", cliente: "Transportes Araucária", bruto: "Juntado resultado de ordem de bloqueio via sistema eletrônico: cumprimento parcial.", titulo: "Bloquearam dinheiro da devedora", leitura: "Boa notícia. Bloquearam quarenta e um mil reais na conta da devedora. Agora é pedir a transferência, antes que ela tente liberar.", tarefa: { titulo: "Pedir transferência do valor bloqueado", quem: "Lívia", prazo: "hoje", origem: "Transportes Araucária" } },
  { id: "2", hora: "9h38", cliente: "Rede Bom Grão", bruto: "Ato ordinatório praticado." },
  { id: "3", hora: "9h12", cliente: "Distribuidora Ipê", bruto: "Decorrido prazo de PARTE RÉ em 11/12 sem manifestação.", titulo: "A outra parte perdeu o prazo", leitura: "A outra parte não apresentou defesa e o prazo acabou. Dá para pedir a revelia e o julgamento antecipado.", tarefa: { titulo: "Pedir revelia e julgamento antecipado", quem: "Renata", prazo: "amanhã", origem: "Distribuidora Ipê" } },
  { id: "4", hora: "8h57", cliente: "Construtora Pilar", bruto: "Juntada de petição: laudo pericial.", titulo: "O laudo saiu, e é bom para nós", leitura: "O laudo do perito chegou e confirma oitenta e dois por cento do valor que pedimos. Vale se manifestar logo e propor um acordo a partir desse número.", tarefa: { titulo: "Manifestar sobre o laudo e propor acordo", quem: "Caio", prazo: "quinta", origem: "Construtora Pilar" } },
  { id: "5", hora: "8h50", cliente: "Metalúrgica Horizonte", bruto: "Expedição de certidão. Certidão expedida." },
  { id: "6", hora: "8h31", cliente: "Construtora Pilar", bruto: "Alterado o assunto processual." },
  { id: "7", hora: "8h15", cliente: "Metalúrgica Horizonte", bruto: "Conclusos para decisão.", titulo: "O pedido urgente está com o juiz", leitura: "O nosso pedido urgente está na mesa do juiz. Este é o melhor momento para pedir uma conversa e entregar um resumo de uma página.", tarefa: { titulo: "Agendar despacho com o juiz", quem: "Renata", prazo: "hoje", origem: "Metalúrgica Horizonte" } },
  { id: "8", hora: "8h02", cliente: "Rede Bom Grão", bruto: "Juntada de aviso de recebimento." },
];

export function Andamentos({ criar, ir }: Ctx) {
  const [tudo, setTudo] = useState(false);
  const [aberto, setAberto] = useState<string | null>(null);
  const [feitas, setFeitas] = useState<string[]>([]);
  return <div className="oa-rola"><Titulo t="Andamentos">Chegaram 38 hoje. A Órbita leu todos e separou os 4 que mudam alguma coisa.</Titulo>
    <div className="troca" role="group" aria-label="O que mostrar"><button type="button" aria-pressed={!tudo} onClick={() => setTudo(false)}>O que importa</button><button type="button" aria-pressed={tudo} onClick={() => setTudo(true)}>Como o tribunal manda</button></div>
    <ol className="ands">{ANDS.filter((a) => tudo || a.leitura).map((a) => {
      const on = aberto === a.id && !!a.leitura;
      return <li key={a.id} className={a.leitura ? "vale" : ""}>
        <time>{a.hora}</time>
        <div>
          <button type="button" disabled={!a.leitura} aria-expanded={a.leitura ? on : undefined} onClick={() => { setAberto(on ? null : a.id); if (!on) void falar(a.leitura!, "orbita"); }}><strong>{tudo || !a.titulo ? a.bruto : a.titulo}</strong><span>{a.cliente}</span></button>
          {on && <div className="and-leitura surge"><p>{a.leitura}</p>{!tudo && <small>No tribunal está escrito: “{a.bruto}”</small>}
            <div className="linha-botoes">{feitas.includes(a.id) ? <Gravada ver={() => ir("atividades")} /> : <button type="button" className="oa-b1" onClick={() => { criar(a.tarefa!); setFeitas((f) => [...f, a.id]); }}>{a.tarefa!.titulo}</button>}<Ouvir texto={a.leitura!} /></div></div>}
        </div></li>;
    })}</ol>
    <small className="oa-nota">{tudo ? "Amostra de 8 dos 38 andamentos do dia." : "Os outros 34 são rotina do cartório e ficam guardados no processo."}</small>
  </div>;
}

export const FALAS_ENTRADAS: Fala[] = [...PUBS.map((p) => p.leitura), ...ANDS.flatMap((a) => (a.leitura ? [a.leitura] : []))].map((t) => ["orbita", t] as const);
