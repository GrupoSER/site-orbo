import { Check, FileText } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Ouvir } from "../../lib/pecas";
import { esperar, falar, type Fala } from "../../lib/voz";
import { Titulo, type Ctx } from "./base";

type Natureza = "Fato" | "Fundamento" | "Interpretação" | "Hipótese" | "Conclusão";
const NATUREZAS: Natureza[] = ["Fato", "Fundamento", "Interpretação", "Hipótese", "Conclusão"];
const DEGRAUS = ["Citada", "Lida", "Conferida"] as const;
// As fontes 1 a 3 existem; a conferência mostrada na tela é simulada.
const FONTES = [
  { titulo: "STF, RE 574.706, Tema 69 da repercussão geral", texto: "O ICMS não compõe a base de cálculo do PIS e da COFINS. Precedente vinculante, julgado em 15/03/2017.", degrau: 3 },
  { titulo: "STF, embargos de declaração no RE 574.706", texto: "Limita os efeitos ao período posterior a 15/03/2017, salvo quem já tinha ação ou pedido até essa data. Julgado em 13/05/2021.", degrau: 3 },
  { titulo: "Lei 14.592/2023", texto: "Trata do ICMS na base e nos créditos do PIS e da COFINS. Conferir a redação vigente.", degrau: 2 },
  { titulo: "Artigo de doutrina (exemplo)", texto: "O endereço foi citado na busca, mas a página não abriu. Não sustenta nenhuma afirmação.", degrau: 1 },
];
const ITENS: { n: Natureza; texto: string; fonte?: number }[] = [
  { n: "Fato", texto: "As guias da Metalúrgica Horizonte no acervo mostram PIS e COFINS recolhidos com o ICMS na base." },
  { n: "Fundamento", texto: "O STF decidiu, com efeito vinculante, que o ICMS não compõe a base do PIS e da COFINS.", fonte: 1 },
  { n: "Fundamento", texto: "Os efeitos valem a partir de 15/03/2017, com exceção de quem já discutia o tema.", fonte: 2 },
  { n: "Interpretação", texto: "Como não há ação anterior cadastrada, a recuperação tende a ficar no período posterior à decisão." },
  { n: "Hipótese", texto: "Pode haver valores a compensar dentro do prazo de cinco anos, a depender das guias completas." },
  { n: "Conclusão", texto: "A tese se aplica em princípio. Falta confirmar o regime de apuração antes de propor a medida." },
];
const ETAPAS = ["Tirando do pedido o nome do cliente", "Pesquisando em fontes oficiais", "Abrindo e lendo cada documento", "Cruzando com a carteira do escritório"];
const VOZ = {
  icms: "A tese se aplica em princípio. O Supremo já decidiu que o ICMS fica fora da base do PIS e da COFINS, e três clientes nossos podem aproveitar. Só falta confirmar o regime de apuração de cada um.",
  nova: "Não encontrei elementos suficientes para confirmar essa tese. Prefiro dizer o que falta a escrever um texto convincente e errado.",
};
export const FALAS_TESES: Fala[] = [["orbita", VOZ.icms], ["orbita", VOZ.nova]];

export function Teses({ criar, ir }: Ctx) {
  const [tema, setTema] = useState<"icms" | "nova" | null>(null);
  const [etapa, setEtapa] = useState(0);
  const [filtro, setFiltro] = useState<Natureza | null>(null);
  const [foco, setFoco] = useState(0);
  const [parecer, setParecer] = useState<"nao" | "sim" | "revisao">("nao");
  const vez = useRef(0);
  useEffect(() => () => { vez.current = -1; }, []);

  async function pesquisar(t: "icms" | "nova") {
    const v = ++vez.current;
    setTema(t); setEtapa(0); setFiltro(null); setFoco(0); setParecer("nao");
    for (let i = 1; i <= ETAPAS.length; i++) { await esperar(750); if (vez.current !== v) return; setEtapa(i); }
    void falar(VOZ[t], "orbita");
  }
  const pronto = etapa >= ETAPAS.length;

  return <div className="oa-rola"><Titulo t="Teses jurídicas" extra={tema && pronto && <Ouvir texto={VOZ[tema]} rotulo="Ouvir a conclusão" />}>Cada afirmação mostra o que é e de onde veio. Sem fonte lida, ela não entra como fundamento.</Titulo>
    <div className="chips teses-temas"><button type="button" aria-pressed={tema === "icms"} onClick={() => void pesquisar("icms")}>ICMS fora da base do PIS e da COFINS</button><button type="button" aria-pressed={tema === "nova"} onClick={() => void pesquisar("nova")}>Uma tese nova, com pouca fonte</button></div>
    {tema && !pronto && <ol className="etapas">{ETAPAS.map((e, i) => <li key={e} className={i < etapa ? "ok" : i === etapa ? "agora" : ""}>{i < etapa && <Check size={15} aria-hidden />}{e}</li>)}</ol>}
    {tema === "nova" && pronto && <div className="sem-fonte surge"><h5>Não encontrei elementos suficientes para confirmar</h5><p>A busca simulada trouxe duas referências, e nenhuma passou de “citada”. Prefiro dizer o que falta a escrever um texto convincente e errado.</p><p><strong>O que falta:</strong> uma decisão de tribunal que eu consiga abrir e ler, e o contrato do cliente.</p></div>}
    {tema === "icms" && pronto && <div className="tese surge">
      <div>
        <div className="naturezas" role="group" aria-label="Filtrar afirmações">{NATUREZAS.map((n) => <button key={n} type="button" data-n={n} aria-pressed={filtro === n} onClick={() => setFiltro(filtro === n ? null : n)}>{n}</button>)}</div>
        <ul className="afirmacoes">{ITENS.filter((i) => !filtro || i.n === filtro).map((i) => <li key={i.texto}><b data-n={i.n}>{i.n}</b><p>{i.texto} {i.fonte && <button type="button" onClick={() => setFoco(i.fonte!)}>fonte {i.fonte}</button>}</p></li>)}</ul>
        <div className="linha-botoes">
          <button type="button" className="oa-b1" onClick={() => setParecer("sim")}><FileText size={16} aria-hidden />Transformar em parecer</button>
          <button type="button" className="oa-b2" onClick={() => { criar({ titulo: "Confirmar regime de apuração", quem: "Lívia", prazo: "sexta", origem: "Tese do ICMS" }); ir("atividades"); }}>Criar tarefa do que falta</button>
        </div>
      </div>
      <div><h5>Fontes</h5><ol className="fontes">{FONTES.map((f, i) => <li key={f.titulo} className={foco === i + 1 ? "foco" : ""}><strong>{i + 1}. {f.titulo}</strong><p>{f.texto}</p><span className="degraus" aria-label={`Situação: ${DEGRAUS[f.degrau - 1]}`}>{DEGRAUS.map((d, j) => <i key={d} className={j < f.degrau ? "on" : ""}>{d}</i>)}</span></li>)}</ol></div>
      {parecer !== "nao" && <article className="parecer surge"><header><strong>Parecer, versão 1</strong><span className="selo">{parecer === "sim" ? "Precisa de revisão" : "Enviado para a Renata"}</span></header>
        <p><strong>Consulta.</strong> A Metalúrgica Horizonte pergunta se pode deixar de incluir o ICMS na base do PIS e da COFINS e recuperar o que pagou a mais.</p>
        <p><strong>Análise.</strong> O Supremo Tribunal Federal firmou, no Tema 69, que o ICMS não compõe essa base (fonte 1), com efeitos a partir de 15/03/2017 (fonte 2).</p>
        <p><strong>Conclusão.</strong> A medida é viável em princípio. O valor depende das guias e do regime de apuração.</p>
        <p className="conferir"><strong>Antes de assinar, um advogado precisa conferir:</strong> a redação vigente da lei (fonte 3), o regime de apuração e o prazo para pedir a restituição.</p>
        {parecer === "sim" && <button type="button" className="oa-b1" onClick={() => { criar({ titulo: "Revisar parecer do ICMS", quem: "Renata", prazo: "segunda", origem: "Metalúrgica Horizonte" }); setParecer("revisao"); }}>Enviar para revisão</button>}
      </article>}
    </div>}
  </div>;
}
