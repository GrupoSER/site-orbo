import { AlertTriangle, Clock3, GitBranch, Landmark, MapPin, Play, RefreshCw, Scale, Square } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Ouvir } from "../../lib/pecas";
import { calar, esperar, falar, type Fala } from "../../lib/voz";
import { Gravada, Pensando, type Ctx } from "./base";

/* Mesma estrutura da Projeção do Processo no Órbo AI, com um caso inventado. */

type Passo = { titulo: string; horizonte: string; descricao: string; condicao: string };
const LEITURA = "Este processo está no ponto em que a prova decide. A cobrança depende de um cálculo, e o perito acabou de ser nomeado. Se as nossas perguntas forem boas, o laudo pode derrubar a maior parte do débito. O cuidado é não deixar a garantia parada por anos.";
const TRONCO: Passo[] = [
  { titulo: "Distribuição da ação anulatória", horizonte: "registrado em 12/03/2023", descricao: "A Rede Bom Grão pediu a anulação de um auto de infração.", condicao: "Fato confirmado na capa do processo." },
  { titulo: "Contestação e réplica", horizonte: "registrado em 08/11/2023", descricao: "O Estado defendeu o cálculo. O cliente respondeu e pediu perícia.", condicao: "Fato confirmado em duas publicações." },
  { titulo: "Perícia contábil", horizonte: "registrado nesta semana", descricao: "O juiz nomeou o perito e abriu prazo para as perguntas das partes.", condicao: "Publicação de hoje, lida pela Órbita." },
];
const ATUAL = 2;
type Caminho = { titulo: string; tom: "favoravel" | "alternativo" | "complexo"; gatilho: string; voz: string; passos: Passo[] };
const CAMINHOS: Caminho[] = [
  { titulo: "Solução mais direta", tom: "favoravel", gatilho: "O laudo confirma o cálculo do cliente.", voz: "No caminho mais direto, o laudo confirma o nosso cálculo e a sentença anula o débito. Pode haver revisão do Tribunal mesmo sem recurso. Depois vem o trânsito em julgado e, por fim, a garantia volta para o cliente.", passos: [
    { titulo: "Sentença favorável", horizonte: "hipótese: após o laudo", descricao: "O juiz anula o auto de infração.", condicao: "Depende de laudo favorável e de boa manifestação." },
    { titulo: "Remessa necessária", horizonte: "depende do valor e do caso", descricao: "Contra o poder público, o Tribunal pode rever a sentença mesmo sem recurso.", condicao: "Só quando a lei exigir." },
    { titulo: "Trânsito em julgado", horizonte: "hipótese: após o acórdão", descricao: "A decisão se torna definitiva.", condicao: "Sem novos recursos." },
    { titulo: "Baixa e devolução da garantia", horizonte: "depende de pedido do cliente", descricao: "O escritório pede o levantamento do depósito.", condicao: "Não é automático: alguém precisa pedir." },
  ] },
  { titulo: "Discussão no Tribunal", tom: "alternativo", gatilho: "O laudo é parcial e os dois lados recorrem.", voz: "Se o laudo vier pela metade, a sentença deve ser parcial e os dois lados recorrem. O Tribunal decide, e o processo volta para acertar os valores. Neste caminho, vale simular um acordo sobre a parte que ninguém discute.", passos: [
    { titulo: "Procedência parcial", horizonte: "hipótese: após o laudo", descricao: "O juiz reduz o débito, sem anular tudo.", condicao: "Laudo com conclusões divididas." },
    { titulo: "Apelação das duas partes", horizonte: "depende das partes", descricao: "Cada lado tenta melhorar o resultado.", condicao: "Se houver interesse em recorrer." },
    { titulo: "Acórdão", horizonte: "hipótese: após o julgamento", descricao: "O Tribunal mantém ou muda a sentença.", condicao: "Pode haver novos recursos." },
    { titulo: "Cumprimento e baixa", horizonte: "depende dos cálculos", descricao: "Acerto do valor final e encerramento.", condicao: "Após a decisão definitiva." },
  ] },
  { titulo: "Tribunais superiores", tom: "complexo", gatilho: "A tese passa a depender de um julgamento em Brasília.", voz: "No caminho mais longo, o processo para e espera um julgamento em Brasília. Quando o tema for decidido, ele volta para uma nova decisão. Aqui, o ponto de atenção é a garantia: trocar o depósito por um seguro libera o caixa do cliente.", passos: [
    { titulo: "Suspensão do processo", horizonte: "depende de ordem do tribunal", descricao: "O caso aguarda a definição de um tema repetitivo.", condicao: "Só se o tema for afetado." },
    { titulo: "Julgamento do tema", horizonte: "sem data previsível", descricao: "A decisão vale para todos os casos iguais.", condicao: "Fora do controle das partes." },
    { titulo: "Retorno e nova decisão", horizonte: "hipótese: após o tema", descricao: "O juiz aplica o que foi decidido.", condicao: "Pode exigir nova manifestação." },
    { titulo: "Encerramento e efeitos", horizonte: "depende do resultado", descricao: "Baixa do processo e destino da garantia.", condicao: "Após a decisão definitiva." },
  ] },
];
const CENARIOS = [["Mais breve", 10, 16, "Laudo favorável e revisão rápida do Tribunal."], ["Intermediário", 18, 30, "Recurso dos dois lados e acerto de valores."], ["Prolongado", 36, 60, "Suspensão até um julgamento em Brasília."]] as const;
const RISCOS = [
  { titulo: "Laudo contra o cliente", motivo: "O cálculo do Estado usa notas que o cliente ainda não explicou.", sinal: "perguntas do perito sobre essas notas", providencia: "Separar as notas e o parecer do contador antes da perícia." },
  { titulo: "Garantia presa por muito tempo", motivo: "Há um depósito em dinheiro vinculado ao processo.", sinal: "qualquer aviso de suspensão", providencia: "Avaliar a troca por seguro garantia." },
];
const PROVIDENCIAS = ["Indicar assistente técnico", "Enviar os quesitos", "Pedir as notas ao cliente"];

export const FALAS_PROJECAO: Fala[] = [["orbita", LEITURA], ...CAMINHOS.map((c) => ["orbita", c.voz] as const)];

function No({ p, origem, atual, aceso }: { p: Passo; origem?: boolean; atual?: boolean; aceso?: boolean }) {
  const [aberto, setAberto] = useState(false);
  return <button type="button" className={`pj-no ${origem ? "origem" : ""} ${atual ? "atual" : ""} ${aceso ? "aceso" : ""}`} aria-expanded={aberto} onClick={() => setAberto(!aberto)}>
    {atual && <span className="pj-pin"><MapPin size={15} aria-hidden />O processo parece estar aqui</span>}
    <strong>{origem ? <Landmark size={16} aria-hidden /> : <Scale size={16} aria-hidden />}{p.titulo}</strong>
    <em>{p.horizonte}</em><span>{p.descricao}</span>{aberto && <small>{p.condicao}</small>}
  </button>;
}

export function Projecao({ criar, ir, feito }: Ctx) {
  const [sel, setSel] = useState<number | null>(null);
  const [passo, setPasso] = useState(-1);
  const [andando, setAndando] = useState(false);
  const [gerando, setGerando] = useState(false);
  const [criada, setCriada] = useState(false);
  const vez = useRef(0);
  useEffect(() => () => { vez.current = -1; }, []);

  function parar() { vez.current++; calar(); setAndando(false); setPasso(-1); }
  /** Acende os passos do caminho no ritmo da narração. */
  async function percorrer(i: number) {
    const v = ++vez.current;
    setSel(i); setPasso(0); setAndando(true); feito("projecao");
    const fala = falar(CAMINHOS[i].voz, "orbita");
    void (async () => { for (let p = 1; p < 4; p++) { await esperar(CAMINHOS[i].voz.length * 14); if (vez.current !== v) return; setPasso(p); } })();
    await fala;
    if (vez.current !== v) return;
    setPasso(3); setAndando(false);
  }
  async function regerar() { parar(); setSel(null); setGerando(true); await esperar(2400); setGerando(false); }

  return <div className="oa-rola pj">
    <header className="pj-topo"><div><h4>Projeção do processo</h4><p>Rede Bom Grão, ação anulatória fiscal, Justiça Estadual</p></div><button type="button" className="oa-b2" disabled={gerando} onClick={() => void regerar()}><RefreshCw size={16} className={gerando ? "gira" : ""} aria-hidden />Gerar de novo</button></header>
    {gerando ? <div className="pj-gerando"><Pensando>A Órbita está analisando este processo: classe, tribunal, tempo decorrido e atos disponíveis…</Pensando></div> : <div className="surge">
      <section className="pj-leitura"><h5><img src="/img/orbo-o.svg" alt="" width={22} height={22} />Leitura estratégica da Órbita</h5><p>{LEITURA}</p><Ouvir texto={LEITURA} /></section>

      <div className="pj-grade">
        <aside>
          <section><h5><Landmark size={16} aria-hidden />Nascimento do processo</h5><dl><dt>Distribuição</dt><dd>12/03/2023</dd><dt>Tempo já decorrido</dt><dd>3 anos e 9 meses</dd><dt>Matéria</dt><dd>Tributário, ICMS</dd></dl></section>
          <section><h5><Scale size={16} aria-hidden />Situação atual</h5><p><strong>Perícia contábil</strong></p><p>O perito foi nomeado e corre o prazo para as perguntas.</p><button type="button" className="pj-link" onClick={() => ir("publicacoes")}>Conferir a publicação</button></section>
          <section><h5><Clock3 size={16} aria-hidden />Horizontes de planejamento</h5><ul className="pj-cenarios">{CENARIOS.map(([n, a, b, t], i) => <li key={n} className={sel === i ? "on" : ""} style={{ "--de": `${(a / 60) * 100}%`, "--ate": `${((b - a) / 60) * 100}%` } as CSSProperties}><span>{n}</span><strong>{a} a {b} meses</strong><i aria-hidden /><small>{t}</small></li>)}</ul></section>
          <section><h5>Próximas providências</h5><ol>{PROVIDENCIAS.map((p) => <li key={p}>{p}</li>)}</ol>{criada ? <Gravada ver={() => ir("atividades")} texto="Tarefas criadas." /> : <button type="button" className="oa-b2" onClick={() => { criar(PROVIDENCIAS.map((p, i) => ({ titulo: p, quem: ["Caio", "Caio", "Lívia"][i], prazo: ["amanhã", "dia útil 7", "hoje"][i], origem: "Rede Bom Grão" }))); setCriada(true); }}>Criar as três tarefas</button>}</section>
        </aside>

        <div className="pj-mapa">
          <h5><GitBranch size={18} aria-hidden />A vida possível deste processo</h5>
          <div className="pj-tronco">{TRONCO.map((p, i) => <No key={p.titulo} p={p} origem={i === 0} atual={i === ATUAL} />)}</div>
          <div className="pj-ramos">{CAMINHOS.map((c, i) => <section key={c.titulo} data-tom={c.tom} className={sel === null ? "" : sel === i ? "on" : "fora"}>
            <div className="pj-cabeca"><h6>{c.titulo}</h6><p>{c.gatilho}</p>
              {andando && sel === i ? <button type="button" onClick={parar}><Square size={13} fill="currentColor" aria-hidden />Parar</button> : <button type="button" onClick={() => void percorrer(i)}><Play size={14} fill="currentColor" aria-hidden />Percorrer</button>}</div>
            {c.passos.map((p, j) => <No key={p.titulo} p={p} aceso={sel === i && j <= passo} />)}
          </section>)}</div>
          <p className="pj-aviso">Os ramos são alternativas para planejar. Não são previsão de êxito nem prazo legal.</p>
        </div>
      </div>

      <section className="pj-riscos"><h5><AlertTriangle size={18} aria-hidden />Complicações que podem mudar o caminho</h5><div>{RISCOS.map((r) => <article key={r.titulo}><strong>{r.titulo}</strong><p>{r.motivo}</p><p><b>Acompanhar:</b> {r.sinal}.</p><p><b>Providência:</b> {r.providencia}</p></article>)}</div></section>
      <details className="pj-limites"><summary>Limites e informações a conferir</summary><ul><li>Os arquivos do processo não foram lidos, só a capa e as publicações.</li><li>Não foram usadas médias do tribunal. Os intervalos são estimativas de planejamento.</li><li>Caso inventado para demonstração.</li></ul></details>
    </div>}
  </div>;
}
