import { Armchair, BellRing, Briefcase, Code2, Coffee, Headphones, Lightbulb, LogOut, Mic, MicOff, Phone, Presentation, Rocket, Sparkles, Video, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Ondas, Rosto, type Cara } from "../lib/pecas";
import type { PropsDemo } from "../lib/produtos";
import { calar, esperar, falar, type Fala, type Pessoa } from "../lib/voz";

type Colega = { id: string; nome: string; cargo: string; voz: Pessoa; cara: Cara; ia?: boolean };
const COLEGAS: Colega[] = [
  { id: "bia", nome: "Bia", cargo: "Comercial", voz: "bia", cara: { pele: "#8d5a3b", cabelo: "#241611", corte: "cacho", roupa: "#f2b134", fundo: "#f7dcc0" } },
  { id: "caua", nome: "Cauã", cargo: "Comercial", voz: "caua", cara: { pele: "#e2ab83", cabelo: "#3a2417", corte: "curto", roupa: "#2d6a4f", fundo: "#cfe8d8" } },
  { id: "noemi", nome: "Noemi", cargo: "Produto", voz: "noemi", cara: { pele: "#f0c6a4", cabelo: "#7b2d1d", corte: "longo", roupa: "#33415c", fundo: "#d5def5" } },
  { id: "igor", nome: "Igor", cargo: "Desenvolvimento", voz: "igor", cara: { pele: "#5f3b26", cabelo: "#120c09", corte: "curto", roupa: "#d1495b", fundo: "#f6d3d8" } },
  { id: "lena", nome: "Lena", cargo: "Suporte", voz: "lena", cara: { pele: "#f3cfb1", cabelo: "#c9a15a", corte: "coque", roupa: "#6a4c93", fundo: "#e4d8f2" } },
  { id: "otto", nome: "Otto", cargo: "Financeiro", voz: "otto", cara: { pele: "#d99f78", cabelo: "#888", corte: "careca", roupa: "#1d3557", fundo: "#d3e4ee" } },
  { id: "paula", nome: "Paula", cargo: "Diretora, agente de IA", voz: "paula", ia: true, cara: { pele: "#c98d66", cabelo: "#1b1b2f", corte: "longo", roupa: "#4868ff", fundo: "#c9f2dc" } },
];
const EU: Colega = { id: "eu", nome: "Você", cargo: "Visitante", voz: "bia", cara: { pele: "#e8b892", cabelo: "#12236b", corte: "curto", roupa: "#2350a5", fundo: "#fff" } };
const colega = (id: string) => (id === "eu" ? EU : COLEGAS.find((c) => c.id === id)!);

type SalaId = "comercial" | "dev" | "reuniao" | "suporte" | "diretoria" | "cafe" | "inovacao" | "recepcao" | "projetos" | "lounge";
type Sala = { id: SalaId; nome: string; icone: LucideIcon; x: number; y: number; conversa?: [string, string][] };
/** x e y em % sobre a planta real do Office Room. */
const SALAS: Sala[] = [
  { id: "dev", nome: "Desenvolvimento", icone: Code2, x: 24, y: 17, conversa: [["igor", "Opa, chegou na hora boa. Acabei de subir a correção do login."], ["noemi", "Testei aqui e entrou de primeira. Pode publicar à tarde."], ["igor", "Fechado. Se quiser ver a tela, eu compartilho agora."]] },
  { id: "reuniao", nome: "Sala de reunião", icone: Presentation, x: 47.8, y: 17 },
  { id: "comercial", nome: "Comercial", icone: Briefcase, x: 73, y: 17, conversa: [["bia", "Oi! Entra aí. A gente está vendo a proposta da Padaria Aurora."], ["caua", "Eles abriram a proposta duas vezes ontem. Acho que hoje fecha."], ["bia", "Então liga para eles agora, e eu já deixo o contrato pronto."]] },
  { id: "suporte", nome: "Suporte", icone: Headphones, x: 20.5, y: 38, conversa: [["lena", "Que bom que você veio. A fila está tranquila, só dois chamados."], ["lena", "Um deles é dúvida de acesso. Resolvo em dois minutos."]] },
  { id: "diretoria", nome: "Agentes de IA", icone: Sparkles, x: 79, y: 37 },
  { id: "cafe", nome: "Café", icone: Coffee, x: 18.5, y: 60, conversa: [["otto", "Aqui ninguém fala de planilha, hein? Senta aí."], ["otto", "Você viu que sexta é aniversário da Lena?"]] },
  { id: "inovacao", nome: "Inovação", icone: Rocket, x: 80, y: 59 },
  { id: "recepcao", nome: "Recepção", icone: BellRing, x: 20.5, y: 80 },
  { id: "projetos", nome: "Projetos", icone: Lightbulb, x: 50, y: 80 },
  { id: "lounge", nome: "Área comum", icone: Armchair, x: 49, y: 50 },
];

const PERGUNTAS: [string, string][] = [
  ["Como está a semana?", "A semana está boa. Entraram onze propostas, quatro fecharam, e o suporte responde em menos de cinco minutos."],
  ["O que precisa de mim hoje?", "Só uma decisão: aprovar o desconto da Padaria Aurora. O Cauã já deixou a conta pronta."],
  ["Peça ao Cauã para ligar para a Aurora", "Combinado. Passei para o Cauã e cobro o retorno dele até as dezesseis horas."],
];

const OI_PAULA = "Oi, eu sou a Paula, agente de IA do escritório. Pode me perguntar sobre a semana.";
const CHEGUEI = "Vi o seu chamado. Cheguei! No que eu ajudo?";
const PODEM_VIR = ["bia", "igor", "lena"];
export const FALAS_OFFICEROOM: Fala[] = [
  ...SALAS.flatMap((s) => (s.conversa ?? []).map(([q, t]) => [colega(q).voz, t] as const)),
  ["paula", OI_PAULA], ...PERGUNTAS.map(([, r]) => ["paula", r] as const),
  ...PODEM_VIR.map((id) => [colega(id).voz, CHEGUEI] as const),
];

const INICIO: Record<string, SalaId> = { bia: "comercial", caua: "comercial", noemi: "dev", igor: "dev", lena: "suporte", otto: "cafe", paula: "diretoria", eu: "recepcao" };

export function OfficeRoom({ feito, abrir }: PropsDemo) {
  const [onde, setOnde] = useState(INICIO);
  const [dentro, setDentro] = useState<SalaId | null>(null);
  const [falando, setFalando] = useState<string | null>(null);
  const [falas, setFalas] = useState<{ quem: string; texto: string }[]>([]);
  const [mic, setMic] = useState(false);
  const [chamando, setChamando] = useState("");
  const vez = useRef(0);
  const dentroRef = useRef(dentro);
  dentroRef.current = dentro;

  useEffect(() => () => { vez.current = -1; calar(); }, []);

  // O escritório continua vivo: quem está livre circula entre a área comum, o café e os projetos.
  useEffect(() => {
    const rota: [string, SalaId][] = [["otto", "projetos"], ["noemi", "lounge"], ["otto", "cafe"], ["noemi", "dev"]];
    let i = 0;
    const t = setInterval(() => {
      const [quem, para] = rota[i++ % rota.length];
      // Não tira ninguém da sala em que a pessoa está conversando.
      setOnde((o) => (dentroRef.current && (o[quem] === dentroRef.current || para === dentroRef.current) ? o : { ...o, [quem]: para }));
    }, 7000);
    return () => clearInterval(t);
  }, []);

  const nasala = (s: SalaId) => [...COLEGAS.map((c) => c.id), "eu"].filter((id) => onde[id] === s);

  async function dizer(v: number, linhas: [string, string][]) {
    for (const [quem, texto] of linhas) {
      if (vez.current !== v) return;
      setFalando(quem); setFalas((f) => [...f, { quem, texto }]);
      await falar(texto, colega(quem).voz);
      if (vez.current !== v) return;
      setFalando(null);
      await esperar(400);
    }
  }

  async function entrar(id: SalaId) {
    if (dentro === id) return;
    const v = ++vez.current;
    calar();
    setDentro(id); setFalas([]); setFalando(null); setChamando("");
    setOnde((o) => ({ ...o, eu: id }));
    if (id === "reuniao") return;
    const gente = COLEGAS.filter((c) => onde[c.id] === id);
    if (gente.length) feito("sala");
    await esperar(1000);
    if (vez.current !== v) return;
    if (id === "diretoria") return dizer(v, [["paula", OI_PAULA]]);
    // Só fala quem está mesmo na sala.
    const linhas = (SALAS.find((s) => s.id === id)!.conversa ?? []).filter(([q]) => gente.some((g) => g.id === q));
    await dizer(v, linhas);
  }

  function sair() { ++vez.current; calar(); setDentro(null); setFalas([]); setFalando(null); setOnde((o) => ({ ...o, eu: "recepcao" })); }

  async function chamar(id: string) {
    if (!dentro) return;
    const v = vez.current, sala = dentro;
    setChamando(id);
    await esperar(1500);
    if (vez.current !== v) return;
    setChamando("");
    setOnde((o) => ({ ...o, [id]: sala }));
    feito("chamar");
    await esperar(900);
    await dizer(v, [[id, CHEGUEI]]);
  }

  async function perguntar([p, r]: [string, string]) {
    const v = ++vez.current;
    calar();
    feito("agente");
    setFalas((f) => [...f, { quem: "eu", texto: p }]);
    await esperar(700);
    await dizer(v, [["paula", r]]);
  }

  const sala = SALAS.find((s) => s.id === dentro);
  const companhia = dentro ? nasala(dentro).filter((x) => x !== "eu") : [];

  return (
    <div className="or">
      <aside className="or-lista">
        <p className="or-marca"><img src="/img/office-room.png" alt="" width={30} height={30} /><strong>Estúdio Modelo</strong></p>
        <ul>{SALAS.filter((s) => s.id !== "lounge").map((s) => { const g = nasala(s.id); return <li key={s.id}><button type="button" aria-pressed={dentro === s.id} onClick={() => void entrar(s.id)}><s.icone size={16} aria-hidden /><span>{s.nome}</span>{s.id === "reuniao" ? <b className="or-vivo">ao vivo</b> : g.length > 0 && <b>{g.length}</b>}</button></li>; })}</ul>
      </aside>

      <div className="or-planta">
        <div className="or-mapa">
          <img src="/img/planta.jpg" alt="Planta do escritório digital vista de cima" width={1440} height={1024} />
          {SALAS.filter((s) => s.id !== "lounge").map((s) => <button key={s.id} type="button" className={`or-placa ${dentro === s.id ? "on" : ""}`} style={{ left: `${s.x}%`, top: `${s.y - 5}%` }} onClick={() => void entrar(s.id)}><s.icone size={14} aria-hidden /><span>{s.nome}</span><i className={nasala(s.id).length || s.id === "reuniao" ? "cheia" : ""} aria-hidden /></button>)}
          {[...COLEGAS, EU].map((c) => { const s = SALAS.find((x) => x.id === onde[c.id])!; const g = nasala(s.id); const i = g.indexOf(c.id); return <span key={c.id} className={`or-gente ${c.id === "eu" ? "eu" : ""} ${falando === c.id ? "falando" : ""}`} style={{ left: `${s.x + (i - (g.length - 1) / 2) * 4.6}%`, top: `${s.y + 4.5}%` }} title={`${c.nome}, ${c.cargo}`}><Rosto cara={c.cara} nome={c.nome} /></span>; })}
        </div>
      </div>

      <aside className="or-sala">
        {!sala ? <div className="or-convite"><h4>Você está na recepção</h4><p>Clique numa sala da planta para entrar. Onde tem ponto verde, tem gente conversando agora.</p><button type="button" className="or-b1" onClick={() => void entrar("comercial")}>Entrar no Comercial</button></div>
          : <div className="surge" key={sala.id}>
            <header><h4>{sala.nome}</h4><p><i aria-hidden />Conectado</p></header>
            {sala.id === "reuniao" ? <div className="or-convite"><div className="or-fotos"><img src="/img/marina.jpg" alt="Marina Alves" /><img src="/img/james.jpg" alt="James Carter" /></div><p>Marina e James estão numa reunião do LiveSpeak com o assistente ligado. Você pode pegar a conversa andando.</p><button type="button" className="or-b1" onClick={() => { feito("sala"); abrir("livespeak", "direto"); }}><Video size={17} aria-hidden />Entrar na reunião</button></div>
              : <>
                <div className="or-telas">{[...companhia, "eu"].map((id) => <figure key={id} className={falando === id ? "falando" : ""}><Rosto cara={colega(id).cara} nome={colega(id).nome} /><figcaption>{colega(id).nome}{colega(id).ia && <em>IA</em>}<Ondas ativo={falando === id} /></figcaption></figure>)}</div>
                <div className="or-falas" aria-live="polite">{falas.slice(-3).map((f, i) => <p key={`${falas.length}-${i}`}><strong>{colega(f.quem).nome}</strong> {f.texto}</p>)}
                  {!companhia.length && <div><p>Sala vazia. Chame alguém para cá:</p><div className="chips">{PODEM_VIR.map((id) => <button key={id} type="button" disabled={!!chamando} onClick={() => void chamar(id)}>{chamando === id ? <><Phone size={14} aria-hidden />Chamando…</> : colega(id).nome}</button>)}</div></div>}
                </div>
                {sala.id === "diretoria" && <div className="chips or-perguntas">{PERGUNTAS.map((p) => <button key={p[0]} type="button" onClick={() => void perguntar(p)}>{p[0]}</button>)}</div>}
              </>}
            <div className="or-controles"><button type="button" aria-pressed={mic} onClick={() => setMic(!mic)}>{mic ? <Mic size={17} aria-hidden /> : <MicOff size={17} aria-hidden />}{mic ? "Microfone aberto" : "Microfone fechado"}</button><button type="button" onClick={sair}><LogOut size={17} aria-hidden />Sair</button></div>
          </div>}
      </aside>
    </div>
  );
}
