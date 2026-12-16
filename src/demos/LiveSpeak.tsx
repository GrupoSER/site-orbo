import { Captions, Check, Mic, MicOff, PhoneOff, ThumbsUp, Video, VideoOff } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Ondas, Rolagem } from "../lib/pecas";
import type { PropsDemo } from "../lib/produtos";
import { calar, esperar, falar, type Fala } from "../lib/voz";

type Lingua = "pt" | "en" | "es";
const LINGUAS: Record<Lingua, string> = { pt: "Português", en: "English", es: "Español" };
type Quem = "marina" | "james";
const GENTE: Record<Quem, { nome: string; foto: string; fala: Lingua }> = {
  marina: { nome: "Marina Alves", foto: "/img/marina.jpg", fala: "pt" },
  james: { nome: "James Carter", foto: "/img/james.jpg", fala: "en" },
};

type Tipo = "Decisão" | "Tarefa" | "Risco" | "Objeção" | "Momento";
type Captura = { tipo: Tipo; texto: string; dica?: string; quem?: string; prazo?: string };
type Linha = { quem: Quem; pt: string; en: string; es: string; captura?: Captura; roteiro?: number; pausa?: "enquete" | "assumir" };

const CENA: Linha[] = [
  { quem: "marina", pt: "Então, retomando. Hoje o maior gargalo é o tempo entre a demonstração e a proposta.", en: "So, picking up again. Today the biggest bottleneck is the time between the demo and the proposal.", es: "Entonces, retomando. Hoy el mayor cuello de botella es el tiempo entre la demostración y la propuesta.", roteiro: 0 },
  { quem: "james", en: "Right. It takes us almost two weeks, and we lose deals in the meantime.", pt: "Isso. Levamos quase duas semanas, e perdemos negócios nesse meio tempo.", es: "Así es. Tardamos casi dos semanas, y perdemos negocios mientras tanto.", captura: { tipo: "Risco", texto: "Negócios perdidos enquanto a proposta demora quase duas semanas." }, roteiro: 1 },
  { quem: "marina", pt: "A ideia é começar com um piloto de trinta dias, só com o time comercial.", en: "The idea is to start with a thirty-day pilot, with the sales team only.", es: "La idea es empezar con un piloto de treinta días, solo con el equipo comercial.", captura: { tipo: "Momento", texto: "Proposta de piloto: 30 dias, só o time comercial." } },
  { quem: "james", en: "I like it, but my concern is the price. It looks high for a pilot.", pt: "Gostei, mas o que me preocupa é o preço. Parece alto para um piloto.", es: "Me gusta, pero me preocupa el precio. Parece alto para un piloto.", captura: { tipo: "Objeção", texto: "James achou o preço alto para um piloto.", dica: "Compare com o que se perde em duas semanas de espera por proposta." }, roteiro: 2 },
  { quem: "marina", pt: "Entendo. Mas pense em quanto custa cada negócio perdido nessas duas semanas. Vou abrir uma enquete: quando a gente começa?", en: "I understand. But think about the cost of each deal lost in those two weeks. Let me open a poll: when do we start?", es: "Entiendo. Pero piense en cuánto cuesta cada negocio perdido en esas dos semanas. Abro una encuesta: ¿cuándo empezamos?", pausa: "enquete" },
  { quem: "james", en: "Fair enough. Let's go ahead with the pilot.", pt: "Justo. Vamos em frente com o piloto.", es: "Me parece justo. Sigamos adelante con el piloto.", captura: { tipo: "Decisão", texto: "Piloto de 30 dias aprovado com o time comercial." }, roteiro: 3 },
  { quem: "marina", pt: "Fechado. James, você me manda a lista de usuários até quarta?", en: "Done. James, can you send me the user list by Wednesday?", es: "Cerrado. James, ¿me envías la lista de usuarios antes del miércoles?" },
  { quem: "james", en: "Sure, you'll have it by Wednesday.", pt: "Claro, até quarta você recebe.", es: "Claro, la tendrás antes del miércoles.", captura: { tipo: "Tarefa", texto: "Enviar a lista de usuários do piloto.", quem: "James Carter", prazo: "quarta" } },
  { quem: "marina", pt: "Falta alguém para revisar a proposta final. Quem pode assumir?", en: "We still need someone to review the final proposal. Who can take it?", es: "Falta alguien que revise la propuesta final. ¿Quién puede asumirlo?", pausa: "assumir" },
  { quem: "marina", pt: "Perfeito, já ficou registrado. Acho que fechamos por hoje. Obrigada, pessoal!", en: "Perfect, it's already on record. I think that's it for today. Thank you all!", es: "Perfecto, ya quedó registrado. Creo que terminamos por hoy. ¡Gracias a todos!" },
];
export const FALAS_LIVESPEAK: Fala[] = CENA.map((l) => [l.quem, l[GENTE[l.quem].fala]] as const);
const ROTEIRO = ["Cenário atual", "Impacto no negócio", "Objeções", "Próximo passo"];
const OPCOES = ["Segunda que vem", "Começo do mês"];

type Fase = "porta" | "sala" | "ata";
type Voto = { minha: number } | null;

export function LiveSpeak({ feito, modo }: PropsDemo) {
  const [fase, setFase] = useState<Fase>(modo === "direto" ? "sala" : "porta");
  const [nome, setNome] = useState("Visitante");
  const [ditas, setDitas] = useState(0);
  const [capturas, setCapturas] = useState<Captura[]>([]);
  const [voto, setVoto] = useState<Voto>(null);
  const entrar = useCallback(() => { feito("entrar"); setFase("sala"); }, [feito]);
  useEffect(() => { if (modo === "direto") feito("entrar"); }, [modo, feito]);

  if (fase === "porta") return <Porta nome={nome} setNome={setNome} entrar={entrar} />;
  if (fase === "ata") return <Ata nome={nome} capturas={capturas} ditas={ditas} voto={voto} />;
  return <Sala {...{ nome, ditas, setDitas, capturas, setCapturas, voto, setVoto, feito }} sair={() => { calar(); feito("ata"); setFase("ata"); }} />;
}

function Porta({ nome, setNome, entrar }: { nome: string; setNome: (n: string) => void; entrar: () => void }) {
  const [aceite, setAceite] = useState(false);
  return (
    <div className="ls ls-porta">
      <div className="ls-espia"><img src="/img/marina.jpg" alt="Marina Alves na reunião" /><img src="/img/james.jpg" alt="James Carter na reunião" /><p><i aria-hidden />Em andamento há 12 minutos</p></div>
      <form onSubmit={(e) => { e.preventDefault(); entrar(); }}>
        <h4>Reunião comercial, Grupo Atlas</h4>
        <p>Marina e James já estão na sala.</p>
        <label htmlFor="ls-nome">Como quer aparecer?</label>
        <input id="ls-nome" value={nome} maxLength={24} required onChange={(e) => setNome(e.target.value)} />
        <label className="ls-aceite"><input type="checkbox" checked={aceite} onChange={(e) => setAceite(e.target.checked)} /><span>Sei que esta reunião é transcrita pelo assistente</span></label>
        <button type="submit" className="ls-botao" disabled={!aceite || !nome.trim()}>Entrar na reunião</button>
      </form>
    </div>
  );
}

type PropsSala = {
  nome: string; ditas: number; setDitas: (n: number) => void; capturas: Captura[]; setCapturas: React.Dispatch<React.SetStateAction<Captura[]>>;
  voto: Voto; setVoto: (v: Voto) => void; feito: PropsDemo["feito"]; sair: () => void;
};

function Sala({ nome, ditas, setDitas, capturas, setCapturas, voto, setVoto, feito, sair }: PropsSala) {
  const [falando, setFalando] = useState<Quem | null>(null);
  const [atual, setAtual] = useState<Linha>(CENA[0]);
  const [pausa, setPausa] = useState<Linha["pausa"]>();
  const [lingua, setLingua] = useState<Lingua>("pt");
  const [legenda, setLegenda] = useState(true);
  const [mic, setMic] = useState(false);
  const [camera, setCamera] = useState<MediaStream | null>(null);
  const [avisoCam, setAvisoCam] = useState("");
  const [palmas, setPalmas] = useState(0);
  const [aba, setAba] = useState<"assistente" | "transcricao">("assistente");
  const [seg, setSeg] = useState(12 * 60 + 4);
  const [fim, setFim] = useState(false);
  const continuar = useRef<(() => void) | null>(null);

  useEffect(() => { const t = setInterval(() => setSeg((s) => s + 1), 1000); return () => clearInterval(t); }, []);

  // A conversa anda sozinha e só para quando alguém precisa responder.
  useEffect(() => {
    let vivo = true;
    (async () => {
      await esperar(900);
      for (let i = 0; i < CENA.length && vivo; i++) {
        const l = CENA[i];
        setAtual(l); setFalando(l.quem);
        await falar(l[GENTE[l.quem].fala], l.quem);
        if (!vivo) return;
        setFalando(null); setDitas(i + 1);
        if (l.captura) setCapturas((c) => [...c, l.captura!]);
        if (l.pausa) { setPausa(l.pausa); await new Promise<void>((r) => { continuar.current = r; }); if (!vivo) return; setPausa(undefined); }
        await esperar(650);
      }
      if (vivo) setFim(true);
    })();
    return () => { vivo = false; calar(); continuar.current?.(); };
  }, [setDitas, setCapturas]);

  const video = useCallback((v: HTMLVideoElement | null) => { if (v && camera) v.srcObject = camera; }, [camera]);
  useEffect(() => () => camera?.getTracks().forEach((t) => t.stop()), [camera]);
  async function alternarCamera() {
    if (camera) return setCamera(null);
    try { setAvisoCam(""); setCamera(await navigator.mediaDevices.getUserMedia({ video: { width: 640 } })); }
    catch { setAvisoCam("Não consegui abrir a câmera. A demonstração continua sem ela."); }
  }

  const votar = async (i: number) => { setVoto({ minha: i }); await esperar(1500); continuar.current?.(); };
  const assumir = (eu: boolean) => {
    setCapturas((c) => [...c, { tipo: "Tarefa", texto: "Revisar a proposta final.", quem: eu ? nome : "Marina Alves", prazo: "quinta" }]);
    feito("participar");
    continuar.current?.();
  };
  const faltam = new Set(CENA.slice(0, ditas).map((l) => l.roteiro));
  const tempo = `${String(Math.floor(seg / 60)).padStart(2, "0")}:${String(seg % 60).padStart(2, "0")}`;

  return (
    <div className="ls ls-sala">
      <div className="ls-palco">
        <header><strong>Reunião comercial, Grupo Atlas</strong><span><i aria-hidden />Ao vivo {tempo}</span></header>
        <div className="ls-telas">
          {(Object.keys(GENTE) as Quem[]).map((q) => <figure key={q} className={falando === q ? "falando" : ""}><img src={GENTE[q].foto} alt="" /><figcaption>{GENTE[q].nome}<Ondas ativo={falando === q} /></figcaption></figure>)}
          <figure className="eu">{camera ? <video ref={video} autoPlay muted playsInline aria-label="Sua câmera" /> : <span>{nome.trim().charAt(0).toUpperCase()}</span>}<figcaption>{nome} (você)</figcaption>{palmas > 0 && <b key={palmas} className="ls-palma"><ThumbsUp size={30} aria-label="Você reagiu" /></b>}</figure>
          {pausa === "enquete" && <div className="ls-cartao surge" role="group" aria-label="Enquete"><strong>Quando começamos o piloto?</strong>{OPCOES.map((o, i) => { const votos = voto ? (i === 0 ? 1 : 1) + (voto.minha === i ? 1 : 0) : 0; return <button key={o} type="button" disabled={!!voto} onClick={() => void votar(i)}><i style={{ width: `${(votos / 3) * 100}%` }} /><span>{o}</span>{voto && <b>{votos} {votos === 1 ? "voto" : "votos"}</b>}</button>; })}</div>}
          {pausa === "assumir" && <div className="ls-cartao surge" role="group" aria-label="Sua vez de falar"><strong>Marina perguntou quem revisa a proposta</strong><button type="button" onClick={() => assumir(true)}><span>“Eu reviso e entrego na quinta.”</span></button><button type="button" onClick={() => assumir(false)}><span>“Melhor você revisar, Marina.”</span></button></div>}
        </div>
        {legenda && <div className="ls-legenda" aria-live="polite"><strong>{GENTE[atual.quem].nome}{lingua !== GENTE[atual.quem].fala && <em>traduzido do {LINGUAS[GENTE[atual.quem].fala]}</em>}</strong><p>{atual[lingua]}</p></div>}
        {avisoCam && <p className="ls-aviso">{avisoCam}</p>}
        <div className="ls-controles">
          <button type="button" aria-pressed={mic} onClick={() => setMic(!mic)} aria-label={mic ? "Desligar microfone (simulado)" : "Ligar microfone (simulado)"}>{mic ? <Mic size={20} /> : <MicOff size={20} />}</button>
          <button type="button" aria-pressed={!!camera} onClick={() => void alternarCamera()} aria-label={camera ? "Desligar câmera" : "Ligar câmera (a imagem fica só no seu navegador)"} title="A imagem fica só no seu navegador">{camera ? <Video size={20} /> : <VideoOff size={20} />}</button>
          <button type="button" onClick={() => setPalmas((p) => p + 1)} aria-label="Reagir"><ThumbsUp size={20} /></button>
          <button type="button" aria-pressed={legenda} onClick={() => setLegenda(!legenda)} aria-label="Legendas"><Captions size={20} /></button>
          <label className="ls-lingua"><span className="so-leitor">Ler a legenda em</span><select value={lingua} onChange={(e) => setLingua(e.target.value as Lingua)}>{Object.entries(LINGUAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <button type="button" className={`ls-fim ${fim ? "pulsa" : ""}`} onClick={sair}><PhoneOff size={18} aria-hidden />Gerar ata</button>
        </div>
      </div>

      <aside className="ls-lado">
        <div className="ls-abas" role="group" aria-label="Painel"><button type="button" aria-pressed={aba === "assistente"} onClick={() => setAba("assistente")}>Assistente</button><button type="button" aria-pressed={aba === "transcricao"} onClick={() => setAba("transcricao")}>Transcrição</button></div>
        {aba === "assistente" ? <Rolagem gatilho={capturas.length} className="ls-rola">
          <ul className="ls-roteiro" aria-label="Roteiro da reunião">{ROTEIRO.map((r, i) => <li key={r} className={faltam.has(i) ? "ok" : ""}>{faltam.has(i) && <Check size={13} strokeWidth={3} aria-hidden />}{r}</li>)}</ul>
          {!capturas.length && <p className="ls-vazio">Ouvindo a conversa. O que for importante aparece aqui.</p>}
          {capturas.map((c, i) => <article key={i} data-t={c.tipo} className="surge"><strong>{c.tipo}</strong><p>{c.texto}</p>{c.quem && <small>{c.quem}, até {c.prazo}</small>}{c.dica && <small><b>Sugestão:</b> {c.dica}</small>}</article>)}
        </Rolagem> : <Rolagem gatilho={ditas} className="ls-rola ls-trans">{!ditas && <p className="ls-vazio">A transcrição começa na primeira fala completa.</p>}{CENA.slice(0, ditas).map((l, i) => <p key={i}><strong>{GENTE[l.quem].nome}</strong>{l[lingua]}</p>)}</Rolagem>}
      </aside>
    </div>
  );
}

function Ata({ nome, capturas, ditas, voto }: { nome: string; capturas: Captura[]; ditas: number; voto: Voto }) {
  const [cliente, setCliente] = useState(false);
  const [feitas, setFeitas] = useState<number[]>([]);
  const tem = (t: Tipo) => capturas.filter((c) => c.tipo === t);
  const decisoes = tem("Decisão"), tarefas = tem("Tarefa"), riscos = tem("Risco"), objecoes = tem("Objeção");
  const resumo = !ditas ? "A reunião foi encerrada antes da primeira fala completa. Não há o que resumir."
    : decisoes.length ? "O grupo discutiu a demora entre a demonstração e a proposta, que hoje leva quase duas semanas e custa negócios. Depois de tratar a preocupação com o preço, aprovou um piloto de 30 dias com o time comercial."
    : "O grupo começou a discutir a demora entre a demonstração e a proposta. A reunião foi encerrada antes de uma decisão.";
  return (
    <div className="ls ls-ata">
      <header><div><h4>Ata da reunião comercial, Grupo Atlas</h4><p>Gerada ao encerrar. Participantes: Marina Alves, James Carter e {nome}.</p></div>
        <label><input type="checkbox" checked={cliente} onChange={(e) => setCliente(e.target.checked)} />Ver como o cliente recebe</label></header>
      <div className="ls-ata-grade">
        <section className="larga"><h5>Resumo</h5><p>{resumo}</p></section>
        <section><h5>Decisões</h5>{decisoes.length ? <ul>{decisoes.map((d) => <li key={d.texto}>{d.texto}</li>)}</ul> : <p>Nenhuma decisão registrada.</p>}</section>
        <section><h5>Tarefas</h5>{tarefas.length ? <ul className="ls-tarefas">{tarefas.map((t, i) => <li key={i}><label><input type="checkbox" checked={feitas.includes(i)} onChange={() => setFeitas((f) => (f.includes(i) ? f.filter((x) => x !== i) : [...f, i]))} /><span>{t.texto}<small>{t.quem}, até {t.prazo}</small></span></label></li>)}</ul> : <p>Nenhuma tarefa registrada.</p>}</section>
        {voto && <section><h5>Enquete</h5><p>Quando começamos o piloto?</p><ul>{OPCOES.map((o, i) => <li key={o}>{o}: {voto.minha === i ? "2 votos" : "1 voto"}</li>)}</ul></section>}
        {riscos.length > 0 && <section><h5>Pontos de atenção</h5><ul>{riscos.map((r) => <li key={r.texto}>{r.texto}</li>)}</ul></section>}
        {!cliente && objecoes.length > 0 && <section className="interna"><h5>Só para a equipe</h5><ul>{objecoes.map((o) => <li key={o.texto}>{o.texto} {o.dica}</li>)}</ul><p>Roteiro: {new Set(CENA.slice(0, ditas).map((l) => l.roteiro).filter((x) => x !== undefined)).size} de {ROTEIRO.length} pontos cobertos.</p></section>}
      </div>
      <p className="ls-nota">{cliente ? "Roteiro e objeções saíram: o que é interno fica interno." : "Só entra na ata o que foi dito. Se você encerrar mais cedo, ela fica menor."}</p>
    </div>
  );
}
