import { Building2, Check, Hash, IdCard, Search, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Ouvir } from "../../lib/pecas";
import { calar, esperar, falar, type Fala } from "../../lib/voz";
import { Gravada, Titulo, type Ctx, type NovaAtividade } from "./base";

type VigiaId = "empresa" | "oab" | "cnj";
type Novo = { id: string; titulo: string; cliente: string; quando: string; achado: string; capa: [string, string][]; plano: NovaAtividade[] };
type Vigia = { id: VigiaId; nome: string; icone: LucideIcon; rotulo: string; valor: string; explica: string; achou: Novo[] };

const tarefas = (origem: string, t: [string, string, string][]): NovaAtividade[] => t.map(([titulo, quem, prazo]) => ({ titulo, quem, prazo, origem }));

// CNPJ, OAB e números de processo são inválidos de propósito.
const VIGIAS: Vigia[] = [
  { id: "empresa", nome: "Nome da empresa", icone: Building2, rotulo: "Nome ou CNPJ", valor: "Distribuidora Ipê, 00.000.000/0001-00", explica: "Acha ações novas contra ou a favor do cliente, muitas vezes antes da citação.", achou: [
    { id: "cobranca", titulo: "Ação de cobrança", cliente: "Distribuidora Ipê", quando: "distribuída hoje, ainda sem citação", achado: "Encontrei este processo antes de o cliente ser citado. A dívida cobrada venceu há seis anos, e o prazo comum para esse tipo de contrato é de cinco. A cobrança pode estar prescrita.", capa: [["Cliente", "Distribuidora Ipê (ré)"], ["Quem cobra", "Gráfica Ponto"], ["Vara", "2ª Vara Cível Fictícia"], ["Valor", "R$ 186.000"], ["Assunto", "Contrato de prestação de serviços"], ["Primeira linha de defesa", "Prescrição"], ["Responsável sugerido", "Renata, cível e contratos"]], plano: tarefas("Distribuidora Ipê", [["Avisar o cliente sobre a ação nova", "Lívia", "hoje"], ["Pedir contrato e comprovantes", "Lívia", "amanhã"], ["Preparar defesa com prescrição", "Renata", "sexta"]]) },
    { id: "trabalhista", titulo: "Reclamação trabalhista", cliente: "Transportes Araucária", quando: "distribuída hoje, audiência marcada", achado: "Chegou uma reclamação de horas extras. No ano passado, um pedido igual foi julgado a favor deste cliente, e a defesa daquele caso serve de ponto de partida.", capa: [["Cliente", "Transportes Araucária (ré)"], ["Quem pede", "Ex-motorista"], ["Vara", "5ª Vara Fictícia do Trabalho"], ["Valor", "R$ 92.400"], ["Assunto", "Horas extras"], ["Caso parecido", "Defesa vencedora no acervo"], ["Responsável sugerido", "Caio, trabalhista"]], plano: tarefas("Transportes Araucária", [["Pedir controles de jornada ao cliente", "Lívia", "amanhã"], ["Adaptar a defesa do caso parecido", "Caio", "quinta"]]) },
  ] },
  { id: "oab", nome: "OAB do advogado", icone: IdCard, rotulo: "Número da OAB", valor: "OAB/RS 000.000, Renata", explica: "Acha processos em que o advogado aparece na capa, mesmo os que nunca entraram no sistema.", achou: [
    { id: "execucao", titulo: "Execução que voltou a andar", cliente: "Construtora Pilar", quando: "encontrada hoje, fora do sistema", achado: "Este processo saiu na OAB da Renata e ainda não estava no nosso sistema. É uma execução antiga que voltou a andar. Sugiro cadastrar hoje, porque já existe prazo correndo.", capa: [["Cliente", "Construtora Pilar (autora)"], ["Contra", "Loteadora Vale"], ["Advogada na capa", "Renata, OAB/RS 000.000"], ["Vara", "7ª Vara Cível Fictícia"], ["Valor", "R$ 318.000"], ["Situação", "Prazo correndo"], ["Responsável sugerido", "Renata"]], plano: tarefas("Construtora Pilar", [["Conferir o prazo em andamento", "Renata", "hoje"], ["Atualizar o cálculo da dívida", "Caio", "quinta"]]) },
  ] },
  { id: "cnj", nome: "Número CNJ", icone: Hash, rotulo: "Número do processo", valor: "0005005-00.2023.8.21.0000", explica: "Acompanha o processo e acha o que nasce dele: recursos, agravos e incidentes.", achou: [
    { id: "agravo", titulo: "Agravo contra a liminar", cliente: "Rede Bom Grão", quando: "distribuído hoje no Tribunal", achado: "O processo que você acompanha ganhou um recurso no Tribunal. A outra parte entrou com um agravo contra a liminar, e nós ainda não fomos intimados. Dá tempo de preparar a resposta com calma.", capa: [["Cliente", "Rede Bom Grão"], ["Quem recorreu", "Fazenda Pública Fictícia"], ["Processo de origem", "0005005-00.2023.8.21.0000"], ["Tribunal", "2ª Câmara Fictícia"], ["Assunto", "Liminar que suspendeu a cobrança"], ["Situação", "Sem intimação ainda"], ["Responsável sugerido", "Renata, tributário"]], plano: tarefas("Rede Bom Grão", [["Avisar o cliente sobre o recurso", "Lívia", "hoje"], ["Preparar resposta ao agravo", "Renata", "próxima semana"]]) },
  ] },
];
const TRIBUNAIS = ["TJRS", "TJSC", "TJPR", "TJSP", "TJRJ", "TJMG", "TRF1", "TRF3", "TRF4", "TRT2", "TRT4", "TST", "STJ", "STF"];

export const FALAS_NOVOS: Fala[] = VIGIAS.flatMap((v) => v.achou.map((n) => ["orbita", n.achado] as const));

export function NovosProcessos({ criar, ir }: Ctx) {
  const [v, setV] = useState(VIGIAS[0]);
  // A busca por empresa já chega feita: é a da manhã.
  const [lidos, setLidos] = useState<Partial<Record<VigiaId, number>>>({ empresa: TRIBUNAIS.length });
  const [caso, setCaso] = useState<Novo | null>(null);
  const [preenchido, setPreenchido] = useState<Record<string, number>>({});
  const [feitas, setFeitas] = useState<string[]>([]);
  const vivo = useRef(true);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; }; }, []);

  const n = lidos[v.id];
  const pronto = n === TRIBUNAIS.length;
  const campos = caso ? preenchido[caso.id] ?? 0 : 0;
  const trocar = (x: Vigia) => { calar(); setV(x); setCaso(null); };

  async function procurar() {
    const id = v.id;
    setCaso(null);
    for (let i = 0; i <= TRIBUNAIS.length; i++) { if (!vivo.current) return; setLidos((l) => ({ ...l, [id]: i })); await esperar(150); }
  }
  async function abrir(p: Novo) {
    setCaso(p);
    void falar(p.achado, "orbita");
    for (let i = preenchido[p.id] ?? 0; i <= p.capa.length; i++) { if (!vivo.current) return; setPreenchido((x) => ({ ...x, [p.id]: i })); await esperar(380); }
  }

  return <div className="oa-rola"><Titulo t="Novos processos">A Órbita vigia os tribunais pelo nome da empresa, pela OAB dos advogados e pelo número CNJ. Processo novo aparece aqui sozinho.</Titulo>
    <div className="vigias" role="group" aria-label="O que a Órbita vigia">{VIGIAS.map((x) => <button key={x.id} type="button" aria-pressed={x.id === v.id} onClick={() => trocar(x)}><x.icone size={20} aria-hidden /><strong>{x.nome}</strong><span>{lidos[x.id] === TRIBUNAIS.length ? `${x.achou.length} ${x.achou.length === 1 ? "encontrado" : "encontrados"} hoje` : "pronto para procurar"}</span></button>)}</div>

    <div className="vigia-busca">
      <p>{v.explica}</p>
      <form onSubmit={(e) => { e.preventDefault(); void procurar(); }}><label htmlFor="vigia-campo">{v.rotulo}</label><div><input id="vigia-campo" readOnly value={v.valor} /><button type="submit" className="oa-b1" disabled={n !== undefined && !pronto}><Search size={17} aria-hidden />{n === undefined ? "Procurar nos tribunais" : pronto ? "Procurar de novo" : "Procurando…"}</button></div></form>
      <ul className="tribunais" aria-label={`Tribunais lidos: ${n ?? 0} de ${TRIBUNAIS.length}`}>{TRIBUNAIS.map((t, i) => <li key={t} className={n !== undefined && i < n ? "on" : i === n ? "agora" : ""}>{t}</li>)}</ul>
    </div>

    {pronto && <div className="achados surge" key={v.id}>{v.achou.map((p) => <article key={p.id} className={caso?.id === p.id ? "on" : ""}>
      <header><div><h5>{p.titulo}</h5><p>{p.cliente}, {p.quando}</p></div>
        {feitas.includes(p.id) ? <b className="selo"><Check size={14} aria-hidden /> Cadastrado</b> : caso?.id !== p.id && <button type="button" className="oa-b2" onClick={() => void abrir(p)}>Montar o caso</button>}</header>
      {caso?.id === p.id && <div className="surge">
        <div className="voz-linha"><p>{p.achado}</p><Ouvir texto={p.achado} /></div>
        <dl className="novo-capa">{p.capa.map(([c, x], i) => <div key={c} className={i < campos ? "on" : ""}><dt>{c}</dt><dd>{i < campos ? x : "…"}</dd></div>)}</dl>
        {campos === p.capa.length && <div className="leitura surge"><h5>Plano sugerido</h5><ul className="novo-plano">{p.plano.map((t) => <li key={t.titulo}>{t.titulo}<span>{t.quem}, {t.prazo}</span></li>)}</ul>
          {feitas.includes(p.id) ? <Gravada ver={() => ir("atividades")} texto="Processo cadastrado e tarefas criadas." /> : <button type="button" className="oa-b1" onClick={() => { criar(p.plano); setFeitas((f) => [...f, p.id]); }}>Conferi, pode cadastrar</button>}</div>}
      </div>}
    </article>)}</div>}
  </div>;
}
