import { Check, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Ouvir } from "../lib/pecas";
import { medir, medirUmaVez } from "../lib/medicao";
import { Whats } from "../lib/Whats";
import { esperar, type Fala } from "../lib/voz";

const EXPLICA = "Num sistema comum, você procura, clica, preenche e confere. Num sistema AI First, você diz o que precisa. A inteligência encontra a informação, prepara o trabalho e mostra de onde tirou. E quem decide continua sendo você.";
export const FALAS_AIFIRST: Fala[] = [["orbita", EXPLICA]];

const COMUM = ["Abrir o site do diário", "Procurar a publicação", "Descobrir qual é o processo", "Ler e entender o que o juiz pediu", "Contar o prazo no calendário", "Ver quem está livre na equipe", "Cadastrar a tarefa", "Anexar o documento", "Avisar o cliente"];
const FIRST = ["A publicação chega já ligada ao processo", "A inteligência lê e explica o pedido", "O plano vem com prazo e responsável", "Você confere e aprova"];

const CRITERIOS = [
  { p: "Você conversa com o sistema?", d: "A conversa é a porta de entrada. Dá para pedir em português comum, por texto ou por voz." },
  { p: "A IA respeita o acesso de cada pessoa?", d: "Ela só enxerga o que quem perguntou pode ver. Nunca mais do que isso." },
  { p: "A IA propõe e uma pessoa decide?", d: "Nada é gravado sem confirmação, e a IA não exclui." },
  { p: "A resposta vira trabalho pronto?", d: "O resultado é uma tarefa, um documento ou uma página. Não precisa copiar e colar." },
  { p: "Dá para ver de onde veio cada informação?", d: "Toda afirmação mostra a origem, para alguém conferir." },
  { p: "Na dúvida, o sistema pergunta?", d: "Nome repetido ou pedido vago vira pergunta, em vez de uma resposta errada dita com confiança." },
];
const ETAPAS = [
  ["Diagnóstico", "Olhamos o sistema que você já usa e testamos os seis critérios na prática."],
  ["Plano", "Você recebe o que falta, em ordem do que mais destrava o seu dia."],
  ["Adequação", "A nossa equipe, ou a sua com o nosso apoio, coloca a inteligência para trabalhar."],
  ["Selo", "O sistema passa pela prova dos seis critérios e recebe o selo Órbo AI First."],
];

function Corrida() {
  const [c, setC] = useState(0);
  const [f, setF] = useState(0);
  const [rodando, setRodando] = useState(false);
  const vivo = useRef(true);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; }; }, []);
  async function correr() {
    medir("corrida_ai_first");
    setC(0); setF(0); setRodando(true);
    for (let i = 1; i <= COMUM.length; i++) {
      await esperar(720);
      if (!vivo.current) return;
      setC(i); setF(Math.min(i, FIRST.length));
    }
    setRodando(false);
  }
  const lista = (itens: string[], n: number) => <ol>{itens.map((t, i) => <li key={t} className={i < n ? "ok" : i === n && rodando ? "agora" : ""}><span aria-hidden>{i < n && <Check size={13} strokeWidth={3.5} />}</span>{t}</li>)}</ol>;
  return (
    <div className="corrida">
      <div className="corrida-cabeca"><p>Saiu uma publicação no processo do seu cliente. Veja o caminho até a tarefa certa estar com a pessoa certa.</p>
        <button type="button" className="botao botao-forte" disabled={rodando} onClick={() => void correr()}>{c ? <RotateCcw size={17} aria-hidden /> : <Play size={17} aria-hidden />}{rodando ? "Correndo…" : c ? "Correr de novo" : "Começar"}</button></div>
      <div className="corrida-pistas">
        <section><h4>Sistema comum</h4>{lista(COMUM, c)}<p className="corrida-fim">{c === COMUM.length ? "9 passos, todos seus." : ""}</p></section>
        <section className="first"><h4>Sistema AI First</h4>{lista(FIRST, f)}<p className="corrida-fim">{f === FIRST.length ? "1 decisão sua. O resto já veio pronto." : ""}</p></section>
      </div>
    </div>
  );
}

/** O selo é o anel da marca em seis arcos: cada critério atendido acende um. */
function Selo({ ligados }: { ligados: boolean[] }) {
  const n = ligados.filter(Boolean).length;
  const ponto = (g: number, r: number) => { const a = ((g - 90) * Math.PI) / 180; return `${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`; };
  return (
    <svg className={`selo-first ${n === 6 ? "completo" : ""}`} viewBox="0 0 200 200" role="img" aria-label={`Selo AI First: ${n} de 6 critérios`}>
      <defs><linearGradient id="g-selo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8fe6ff" /><stop offset=".45" stopColor="#4fd2f7" /><stop offset="1" stopColor="#4069cb" /></linearGradient></defs>
      <circle cx="100" cy="100" r="95" className="selo-fio" />
      {ligados.map((on, i) => <path key={i} d={`M${ponto(i * 60 + 4, 76)}A76 76 0 0 1 ${ponto(i * 60 + 56, 76)}`} className={on ? "on" : ""} />)}
      <text x="100" y="98" className="selo-n">{n === 6 ? "AI First" : `${n} de 6`}</text>
      <text x="100" y="121" className="selo-t">{n === 6 ? "pronto para a prova" : "critérios"}</text>
    </svg>
  );
}

export function AiFirst() {
  const [sim, setSim] = useState<boolean[]>(Array(6).fill(false));
  const [sistema, setSistema] = useState("");
  const n = sim.filter(Boolean).length;
  const leitura = n === 0 ? "Marque o que o seu sistema já faz hoje. Pode ser qualquer sistema, mesmo que não seja nosso."
    : n <= 2 ? "Hoje o sistema guarda as informações, mas quase todo o trabalho ainda é seu. É onde há mais para destravar."
    : n <= 5 ? `Tem uma boa base. ${6 - n === 1 ? "Falta um ponto" : `Faltam ${6 - n} pontos`} para a inteligência trabalhar de verdade.`
    : "Os seis critérios estão aí. O próximo passo é a prova, com o sistema funcionando.";
  const faltam = CRITERIOS.filter((_, i) => !sim[i]).map((c) => `- ${c.p}`).join("\n");
  const mensagem = `Oi! Quero garantir a minha vaga na certificação Órbo AI First.\n\nSistema: ${sistema.trim() || "quero contar na conversa"}\nAtende hoje: ${n} de 6 critérios${n && n < 6 ? `\nAinda falta:\n${faltam}` : ""}`;

  return (
    <>
      <section id="ai-first" className="aifirst" aria-labelledby="t-ai">
        <div className="faixa">
          <div className="aifirst-topo">
            <h2 id="t-ai">O que é um sistema AI First</h2>
            <div><p>{EXPLICA}</p><Ouvir texto={EXPLICA} rotulo="Ouvir a Órbita explicar" /></div>
          </div>
          <Corrida />
        </div>
      </section>

      <section id="certificacao" className="certifica" aria-labelledby="t-cert">
        <div className="faixa">
          <h2 id="t-cert">O seu sistema pode render muito mais. A certificação mostra como.</h2>
          <p className="lide">Certificamos como AI First o sistema que a sua empresa já usa. Faça o teste rápido e veja o selo acender.</p>
          <div className="cert-grade">
            <div className="cert-selo">
              <Selo ligados={sim} />
              <p aria-live="polite">{leitura}</p>
            </div>
            <ul className="cert-lista">{CRITERIOS.map((c, i) => <li key={c.p}><label><input type="checkbox" checked={sim[i]} onChange={() => { medirUmaVez("certificacao_teste"); setSim((s) => s.map((x, j) => (j === i ? !x : x))); }} /><span><strong>{c.p}</strong>{c.d}</span></label></li>)}</ul>
          </div>
          <ol className="cert-etapas">{ETAPAS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
          <div className="cert-vaga">
            <div><h3>Garanta a sua vaga na certificação</h3><p>O resultado do teste vai junto na mensagem, e a conversa já começa no que falta.</p></div>
            <div><label htmlFor="cert-sistema" className="so-leitor">Qual sistema você usa?</label><input id="cert-sistema" maxLength={60} placeholder="Qual sistema você usa hoje?" value={sistema} onChange={(e) => setSistema(e.target.value)} /><Whats className="botao botao-luz" dados={{ atendidos: n }} texto={mensagem}>Garantir minha vaga</Whats></div>
          </div>
        </div>
      </section>
    </>
  );
}
