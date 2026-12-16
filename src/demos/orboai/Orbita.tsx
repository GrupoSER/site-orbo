import { ArrowRight, ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Ouvir, Rolagem } from "../../lib/pecas";
import { medir } from "../../lib/medicao";
import { esperar, falar, type Fala as FalaVoz } from "../../lib/voz";
import { Gravada, Pensando, type Ctx, type NovaAtividade, type Tela } from "./base";

type Resposta = { texto: string; bloco?: "semana" | "carteira" | "quem" | "ficha" | "confirmar" | "hoje" | "oportunidades" };

const R = {
  hoje: { texto: "Hoje entraram duas publicações, quatro processos novos e trinta e oito andamentos. Desses andamentos, só quatro pedem a sua atenção. Já deixei tudo lido.", bloco: "hoje" },
  semana: { texto: "São três prazos até sexta. O mais urgente é o recurso da Metalúrgica Horizonte, que ainda está sem revisão.", bloco: "semana" },
  oportunidades: { texto: "Tem, sim. Encontrei seis pontos na carteira, e o maior é uma execução fiscal que pode ter prescrito. Quer ver de onde eu tirei isso?", bloco: "oportunidades" },
  carteira: { texto: "São dezoito milhões e quatrocentos mil reais em discussão. A perda é provável em dois milhões e cem mil, quase tudo trabalhista.", bloco: "carteira" },
  quem: { texto: "Encontrei dois clientes com esse nome. Qual deles você quer ver?", bloco: "quem" },
  metalurgica: { texto: "Na Metalúrgica Horizonte, a sentença já saiu e o recurso vence na quinta. A minuta existe, só falta a revisão.", bloco: "ficha" },
  alimentos: { texto: "A Horizonte Alimentos tem um processo só, arquivado no ano passado. Não há nada pendente." },
  criar: { texto: "Preparei a atividade para a Renata. Confira e, se estiver certo, é só confirmar.", bloco: "confirmar" },
  naoSei: { texto: "Nesta demonstração eu falo sobre o que entrou hoje, prazos, oportunidades, risco da carteira e o cliente Horizonte. No sistema real, consulto tudo o que o seu acesso permite ver." },
} satisfies Record<string, Resposta>;
export const FALAS_ORBITA: FalaVoz[] = Object.values(R).map((r) => ["orbita", r.texto] as const);

const PERGUNTAS: { pergunta: string; chaves: RegExp; passos: string; r: Resposta }[] = [
  { pergunta: "O que entrou hoje?", chaves: /entrou|hoje|public|andament|novo|novidade/i, passos: "Lendo diários, tribunais e distribuições…", r: R.hoje },
  { pergunta: "Tem alguma oportunidade na carteira?", chaves: /oportun|sacada|ganhar|receber|recuper/i, passos: "Cruzando 412 processos…", r: R.oportunidades },
  { pergunta: "O que vence esta semana?", chaves: /vence|prazo|semana|urgente|amanh/i, passos: "Consultando atividades e prazos…", r: R.semana },
  { pergunta: "Quanto a carteira tem em risco?", chaves: /carteira|risco|valor|quanto|progn/i, passos: "Somando valores e prognósticos…", r: R.carteira },
  { pergunta: "Como está o processo da Horizonte?", chaves: /horizonte|processo|cliente/i, passos: "Procurando clientes com esse nome…", r: R.quem },
  { pergunta: "Peça para a Renata revisar o recurso até quinta", chaves: /cri(e|ar)|atividade|tarefa|renata|agend|revis|pe[çc]a/i, passos: "Conferindo a agenda da Renata…", r: R.criar },
];
/** Do pedido mais específico para o mais geral. */
const ORDEM = [5, 1, 4, 3, 2, 0].map((i) => PERGUNTAS[i]);
const REVISAR: NovaAtividade = { titulo: "Revisar recurso de apelação", quem: "Renata", prazo: "quinta", origem: "Metalúrgica Horizonte" };
const ENTRADAS: [Tela, string, string][] = [["publicacoes", "2", "publicações"], ["novos", "4", "processos novos"], ["andamentos", "4 de 38", "andamentos que importam"]];

type Fala = { de: "voce"; texto: string } | { de: "orbita"; resp: Resposta };

export function Orbita({ criar, ir }: Ctx) {
  const [falas, setFalas] = useState<Fala[]>([]);
  const [pensando, setPensando] = useState("");
  const [texto, setTexto] = useState("");
  const vivo = useRef(true);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; }; }, []);

  const responder = (r: Resposta) => { setFalas((f) => [...f, { de: "orbita", resp: r }]); void falar(r.texto, "orbita"); };
  async function perguntar(p: string) {
    if (!p.trim() || pensando) return;
    const achada = PERGUNTAS.find((x) => x.pergunta === p) ?? ORDEM.find((x) => x.chaves.test(p));
    setTexto("");
    setFalas((f) => [...f, { de: "voce", texto: p }]);
    medir("orbita_pergunta", { assunto: achada?.pergunta ?? "fora do roteiro", digitada: achada?.pergunta !== p });
    setPensando(achada?.passos ?? "Entendendo o pedido…");
    await esperar(1200);
    if (!vivo.current) return;
    setPensando("");
    responder(achada?.r ?? R.naoSei);
  }

  return (
    <div className="orbita">
      <Rolagem gatilho={`${falas.length}${pensando}`} className="orbita-conversa">
        {!falas.length && <div className="orbita-oi"><img src="/img/orbo-o.svg" alt="" width={76} height={76} /><h4>Bom dia. O que vamos resolver hoje?</h4><p>Pergunte como perguntaria a um colega. Eu consulto o escritório, respondo em voz alta e deixo o trabalho pronto para você decidir.</p></div>}
        {falas.map((f, i) => f.de === "voce"
          ? <p key={i} className="fala-voce surge">{f.texto}</p>
          : <div key={i} className="fala-orbita surge">
              <p>{f.resp.texto}</p>
              {f.resp.bloco === "hoje" && <ul className="entradas">{ENTRADAS.map(([t, n, o]) => <li key={t}><button type="button" onClick={() => ir(t)}><strong>{n}</strong>{o}<ArrowRight size={16} aria-hidden /></button></li>)}</ul>}
              {f.resp.bloco === "oportunidades" && <button type="button" className="oa-b1" onClick={() => ir("oportunidades")}>Ver as oportunidades</button>}
              {f.resp.bloco === "semana" && <table><thead><tr><th>Prazo</th><th>Tarefa</th><th>Com quem</th></tr></thead><tbody><tr><td><b className="selo selo-alto">quinta</b></td><td>Recurso, Metalúrgica Horizonte</td><td>sem revisão</td></tr><tr><td><b className="selo">quarta</b></td><td>Cálculo ao perito, Rede Bom Grão</td><td>Caio</td></tr><tr><td><b className="selo">sexta</b></td><td>Réplica, Transportes Araucária</td><td>Lívia</td></tr></tbody></table>}
              {f.resp.bloco === "carteira" && <Carteira />}
              {f.resp.bloco === "quem" && <div className="chips"><button type="button" onClick={() => responder(R.metalurgica)}>Metalúrgica Horizonte</button><button type="button" onClick={() => responder(R.alimentos)}>Horizonte Alimentos</button></div>}
              {f.resp.bloco === "ficha" && <button type="button" className="oa-b2" onClick={() => void perguntar(PERGUNTAS[5].pergunta)}>Pedir a revisão para a Renata</button>}
              {f.resp.bloco === "confirmar" && <Confirmar ok={() => criar(REVISAR)} ver={() => ir("atividades")} />}
              <Ouvir texto={f.resp.texto} />
            </div>)}
        {pensando && <Pensando>{pensando}</Pensando>}
      </Rolagem>
      <div className="orbita-pe">
        <div className="chips">{PERGUNTAS.filter((p) => !falas.some((f) => f.de === "voce" && f.texto === p.pergunta)).slice(0, 4).map((p) => <button key={p.pergunta} type="button" disabled={!!pensando} onClick={() => void perguntar(p.pergunta)}>{p.pergunta}</button>)}</div>
        <form onSubmit={(e) => { e.preventDefault(); void perguntar(texto); }}>
          <input aria-label="Pergunte à Órbita" placeholder="Pergunte à Órbita…" value={texto} onChange={(e) => setTexto(e.target.value)} />
          <button type="submit" aria-label="Enviar" disabled={!texto.trim() || !!pensando}><ArrowUp size={20} aria-hidden /></button>
        </form>
      </div>
    </div>
  );
}

const PROGNOSTICO = [["Perda provável", 2.1, "#a83252"], ["Perda possível", 6.8, "#4069cb"], ["Perda remota", 9.5, "#a5b8d6"]] as const;
const milhoes = (v: number) => `R$ ${v.toFixed(1).replace(".", ",")} mi`;
function Carteira() {
  return <div className="carteira"><div className="carteira-barra" aria-hidden>{PROGNOSTICO.map(([n, v, c]) => <i key={n} style={{ flex: v, background: c }} />)}</div><ul>{PROGNOSTICO.map(([n, v, c]) => <li key={n}><i style={{ background: c }} />{n}<b>{milhoes(v)}</b></li>)}</ul><small>Apoio à decisão. O prognóstico exige revisão profissional.</small></div>;
}

function Confirmar({ ok, ver }: { ok: () => void; ver: () => void }) {
  const [estado, setEstado] = useState<"espera" | "gravada" | "nao">("espera");
  if (estado === "gravada") return <Gravada ver={ver} />;
  if (estado === "nao") return <p>Tudo bem, nada foi gravado.</p>;
  return <div className="confirmar"><dl><dt>Tarefa</dt><dd>{REVISAR.titulo}</dd><dt>Responsável</dt><dd>{REVISAR.quem}</dd><dt>Prazo</dt><dd>{REVISAR.prazo}</dd></dl><div><button type="button" className="oa-b1" onClick={() => { ok(); setEstado("gravada"); }}>Confirmar</button><button type="button" className="oa-b2" onClick={() => setEstado("nao")}>Cancelar</button></div></div>;
}
