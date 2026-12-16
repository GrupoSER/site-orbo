import { Radar } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Ouvir } from "../../lib/pecas";
import { esperar, falar, type Fala } from "../../lib/voz";
import { Gravada, Titulo, type Ctx, type NovaAtividade } from "./base";

const TIPOS = ["A receber", "Economia", "Tese", "Risco a evitar"] as const;
type Tipo = (typeof TIPOS)[number];
type Op = { id: string; tipo: Tipo; titulo: string; cliente: string; valor: string; texto: string; provas: string[]; acao: string; tarefa?: NovaAtividade };

const OPS: Op[] = [
  { id: "prescricao", tipo: "Economia", titulo: "Execução fiscal parada pode ter prescrito", cliente: "Distribuidora Ipê", valor: "R$ 1,3 mi", texto: "Essa execução está sem encontrar bens há mais de seis anos, e ninguém interrompeu o prazo. Cabe analisar um pedido de prescrição intercorrente, que pode encerrar a cobrança.", provas: ["Última busca de bens sem resultado há 6 anos e 4 meses", "Processo suspenso desde então, sem penhora", "Nenhum ato que interrompa o prazo nos andamentos lidos"], acao: "Criar tarefa", tarefa: { titulo: "Analisar pedido de prescrição intercorrente", quem: "Renata", prazo: "sexta", origem: "Distribuidora Ipê" } },
  { id: "deposito", tipo: "A receber", titulo: "Depósito esquecido em processo encerrado", cliente: "Rede Bom Grão", valor: "R$ 212 mil", texto: "O processo foi baixado em março, com vitória do cliente, mas o depósito judicial continua na conta. Falta só pedir o alvará para levantar o dinheiro.", provas: ["Baixa definitiva registrada em março", "Guia de depósito no acervo, sem alvará expedido", "Nenhuma petição de levantamento encontrada"], acao: "Criar tarefa", tarefa: { titulo: "Pedir alvará do depósito judicial", quem: "Lívia", prazo: "amanhã", origem: "Rede Bom Grão" } },
  { id: "honorarios", tipo: "A receber", titulo: "Honorários que ninguém cobrou", cliente: "Escritório Modelo", valor: "R$ 64 mil", texto: "A sentença fixou honorários de dez por cento para o escritório e já transitou em julgado. Até agora, ninguém começou a cobrança.", provas: ["Trânsito em julgado certificado há 5 meses", "Condenação em honorários de 10% na sentença", "Nenhum cumprimento de sentença aberto"], acao: "Criar tarefa", tarefa: { titulo: "Iniciar cobrança dos honorários", quem: "Caio", prazo: "segunda", origem: "Escritório Modelo" } },
  { id: "tese", tipo: "Tese", titulo: "Três clientes cabem na mesma tese", cliente: "Horizonte, Bom Grão e Ipê", valor: "a calcular", texto: "Três clientes recolhem PIS e COFINS com o ICMS dentro da base de cálculo, e nenhum deles tem ação sobre isso. A tese já foi decidida pelo Supremo.", provas: ["Guias de recolhimento dos três clientes no acervo", "Nenhuma ação sobre o tema cadastrada", "Tese pesquisada, com fontes lidas"], acao: "Abrir a tese" },
  { id: "clausula", tipo: "Risco a evitar", titulo: "A mesma cláusula já perdeu duas vezes", cliente: "14 contratos ativos", valor: "14 contratos", texto: "A multa por rescisão do nosso modelo foi reduzida pelo juiz em dois casos da carteira, e quatorze contratos ainda usam o mesmo texto.", provas: ["Sentença no caso da Transportes Araucária", "Acordo no caso da Distribuidora Ipê", "Modelo em uso em 14 contratos"], acao: "Criar tarefa", tarefa: { titulo: "Revisar cláusula de multa do modelo", quem: "Caio", prazo: "próxima semana", origem: "Contratos" } },
  { id: "carga", tipo: "Risco a evitar", titulo: "Renata tem 11 prazos na mesma semana", cliente: "Equipe", valor: "11 prazos", texto: "A Renata está com onze prazos na mesma semana. O Caio tem a mesma especialidade e só quatro. Passar três para ele equilibra a equipe.", provas: ["Carga da semana: Renata 11, Caio 4, Lívia 6", "Os dois atuam em recursos tributários", "Caio sem férias nem ausência marcada"], acao: "Redistribuir", tarefa: { titulo: "Assumir três prazos da Renata", quem: "Caio", prazo: "segunda", origem: "Equipe" } },
];
const RESULTADO = "Pronto. Li os quatrocentos e doze processos da carteira e encontrei seis pontos. O maior é uma execução fiscal contra a Distribuidora Ipê, que pode ter prescrito.";
export const FALAS_OPORTUNIDADES: Fala[] = [["orbita", RESULTADO], ...OPS.map((o) => ["orbita", o.texto] as const)];
const TOTAL = 412;

export function Oportunidades({ criar, ir, feito }: Ctx) {
  const [lidos, setLidos] = useState<number | null>(null);
  const [tipo, setTipo] = useState<Tipo | null>(null);
  const [feitas, setFeitas] = useState<string[]>([]);
  const vivo = useRef(true);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; }; }, []);
  const pronto = lidos === TOTAL;

  async function varrer() {
    setTipo(null);
    for (let i = 0; i <= 40; i++) { if (!vivo.current) return; setLidos(Math.round((TOTAL * i) / 40)); await esperar(60); }
    feito("oportunidades");
    void falar(RESULTADO, "orbita");
  }
  const achadas = lidos === null ? 0 : Math.floor((lidos / TOTAL) * OPS.length);

  return <div className="oa-rola">
    <Titulo t="Oportunidades" extra={pronto && <Ouvir texto={RESULTADO} rotulo="Ouvir o resumo" />}>A Órbita cruza processos, andamentos, contratos e horas, e aponta o que ninguém pediu para ver.</Titulo>
    {!pronto && <div className="radar">
      <div className="radar-tela" aria-hidden><i className={lidos === null ? "" : "gira"} />{OPS.map((o, i) => <span key={o.id} className={i < achadas ? "on" : ""} style={{ left: `${[68, 30, 55, 22, 76, 44][i]}%`, top: `${[28, 34, 68, 62, 58, 20][i]}%` }} />)}</div>
      <div>{lidos === null
        ? <><h5>412 processos na carteira</h5><p>Dinheiro parado, prazos que correram a favor, teses que servem a mais de um cliente. Mande procurar.</p><button type="button" className="oa-b1" onClick={() => void varrer()}><Radar size={18} aria-hidden />Varrer a carteira</button></>
        : <><h5 className="radar-n">{lidos} de {TOTAL}</h5><p role="status">Lendo processos e cruzando com contratos, guias e horas…</p></>}</div>
    </div>}
    {pronto && <>
      <div className="op-placar surge"><p><strong>R$ 276 mil</strong>a receber</p><p><strong>R$ 1,3 mi</strong>em cobrança que pode cair</p><p><strong>3 clientes</strong>na mesma tese</p></div>
      <div className="chips op-filtros" role="group" aria-label="Filtrar">{TIPOS.map((t) => <button key={t} type="button" aria-pressed={tipo === t} onClick={() => setTipo(tipo === t ? null : t)}>{t}</button>)}</div>
      <div className="sacadas">{OPS.filter((o) => !tipo || o.tipo === tipo).map((o) => <article key={o.id} data-tipo={o.tipo}>
        <header><span>{o.tipo}</span><strong>{o.valor}</strong></header>
        <h5>{o.titulo}</h5><small>{o.cliente}</small><p>{o.texto}</p>
        <details><summary>De onde ela tirou isso</summary><ul>{o.provas.map((p) => <li key={p}>{p}</li>)}</ul></details>
        <div className="linha-botoes">{feitas.includes(o.id) ? <Gravada ver={() => ir("atividades")} />
          : <button type="button" className="oa-b1" onClick={() => { if (!o.tarefa) return ir("teses"); criar(o.tarefa); setFeitas((f) => [...f, o.id]); }}>{o.acao}</button>}<Ouvir texto={o.texto} /></div>
      </article>)}</div>
      <small className="oa-nota">São pontos para um advogado analisar. A Órbita mostra as provas e não promete resultado.</small>
    </>}
  </div>;
}
