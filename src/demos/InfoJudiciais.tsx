import { ArrowUp, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Rolagem } from "../lib/pecas";
import type { PropsDemo } from "../lib/produtos";
import { medir } from "../lib/medicao";
import { calar, esperar, falar, type Fala } from "../lib/voz";

type Duvida = { p: string; chaves: RegExp; r: string };
type Mov = { id: string; nome: string; oficial: string; aviso: string; audio: string; duvidas: Duvida[] };

const MOVS: Mov[] = [
  { id: "conclusos", nome: "Conclusos para despacho", oficial: "Autos conclusos para despacho. Certifico que, nesta data, faço os presentes autos conclusos ao MM. Juízo.", aviso: "Oi, Dona Helena! Saiu uma novidade no seu processo da aposentadoria. Ele foi para a mesa do juiz.", audio: "Oi, Dona Helena, é a Ana. Esse “concluso para despacho” quer dizer que o processo foi para a mesa do juiz, e agora ele vai ler e dizer qual é o próximo passo. Por enquanto, a senhora não precisa fazer nada.", duvidas: [
    { p: "Isso é bom ou ruim?", chaves: /bom|ruim|mau|boa/i, r: "Nem bom nem ruim. É uma etapa normal. Significa que o processo andou e está esperando o juiz." },
    { p: "Quanto tempo demora?", chaves: /tempo|demora|quando|prazo|dias/i, r: "Não tem um prazo certo, depende da vara. Assim que o juiz decidir e a movimentação aparecer, eu aviso a senhora aqui." },
    { p: "O que pergunto ao meu advogado?", chaves: /advogad|pergunt/i, r: "Pode perguntar assim: o que o juiz vai decidir agora, e falta algum documento meu? É uma pergunta curta que resolve." },
  ] },
  { id: "pericia", nome: "Perícia designada", oficial: "Designo perícia médica para o dia 14, às 9h. Intime-se a parte autora para comparecer munida de documento de identificação e exames.", aviso: "Oi, Dona Helena! Marcaram a sua perícia médica. É importante não faltar.", audio: "Oi, Dona Helena, é a Ana. Marcaram a sua perícia para o dia quatorze, às nove da manhã. É quando um médico indicado pelo juiz examina a senhora. Leve um documento com foto e todos os exames e laudos que tiver.", duvidas: [
    { p: "O que eu preciso levar?", chaves: /levar|document|exame/i, r: "Um documento com foto, os laudos, os exames e a lista dos remédios que a senhora toma. Se tiver exame antigo, leve também." },
    { p: "E se eu não puder ir?", chaves: /falt|não pud|nao pud|remarc|ir\b/i, r: "Fale com o seu advogado o quanto antes, para ele avisar o juiz e pedir outra data. Faltar sem avisar pode prejudicar o processo." },
    { p: "Posso ir acompanhada?", chaves: /acompanh|filh|junto/i, r: "Pode ir com alguém até o local, sim. Na hora do exame, quem decide se a pessoa entra é o perito." },
  ] },
  { id: "rpv", nome: "Expedida RPV", oficial: "Expedida requisição de pequeno valor (RPV) em favor da parte autora. Aguarde-se o pagamento.", aviso: "Dona Helena, notícia boa! O juiz mandou pedir o pagamento do seu processo.", audio: "Dona Helena, é a Ana, com notícia boa. RPV é o pedido de pagamento que a Justiça manda para o governo. Quer dizer que o valor do seu processo entrou na fila para ser pago. E guarde isto: ninguém pode cobrar nada para liberar esse dinheiro.", duvidas: [
    { p: "Quando o dinheiro cai?", chaves: /quando|cai|dinheiro|receb|tempo|prazo/i, r: "Na Justiça Federal, o prazo da lei é de sessenta dias depois que o pedido é entregue. O seu advogado confirma a data e o banco." },
    { p: "Me pediram um Pix para liberar. É verdade?", chaves: /pix|golpe|pagar|liber|taxa/i, r: "Não faça! Isso é golpe. A Justiça não cobra Pix nem taxa para liberar pagamento. Não responda e avise o seu advogado." },
    { p: "Preciso ir a algum lugar?", chaves: /ir\b|lugar|banco|onde/i, r: "Agora não. Quando o valor estiver disponível, o seu advogado explica como sacar e quais documentos levar." },
  ] },
];
const NAO_SEI = "Boa pergunta. Nesta demonstração eu só sei falar desta movimentação. No serviço de verdade, eu olho o seu processo para responder.";

export const FALAS_INFOJUDICIAIS: Fala[] = [...MOVS.flatMap((m) => [m.audio, ...m.duvidas.map((d) => d.r)]), NAO_SEI].map((t) => ["ana", t] as const);

type Msg = { id: number; de: "ana" | "voce"; texto: string; audio?: boolean };

export function InfoJudiciais({ feito }: PropsDemo) {
  const [mov, setMov] = useState<Mov | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [digitando, setDigitando] = useState("");
  const [tocando, setTocando] = useState<number | null>(null);
  const [texto, setTexto] = useState("");
  const vez = useRef(0);
  const prox = useRef(1);
  const celular = useRef<HTMLDivElement>(null);
  useEffect(() => () => { vez.current = -1; calar(); }, []);

  const por = (m: Omit<Msg, "id">) => { const id = prox.current++; setMsgs((l) => [...l, { ...m, id }]); return id; };
  async function ouvir(id: number, t: string) {
    if (tocando === id) { calar(); setTocando(null); return; }
    setTocando(id); feito("ouvir"); medir("audio", { pessoa: "ana" });
    await falar(t, "ana");
    setTocando((x) => (x === id ? null : x));
  }
  async function receber(m: Mov) {
    const v = ++vez.current;
    calar(); setTocando(null); setMov(m); setMsgs([]); feito("aviso");
    // Na tela pequena o celular fica abaixo da lista: leva a pessoa até ele.
    if (matchMedia("(max-width: 820px)").matches) celular.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    setDigitando("digitando…"); await esperar(1000); if (vez.current !== v) return;
    por({ de: "ana", texto: m.aviso });
    setDigitando("gravando áudio…"); await esperar(1500); if (vez.current !== v) return;
    por({ de: "ana", texto: m.audio, audio: true });
    setDigitando("");
  }
  async function perguntar(p: string) {
    if (!mov || !p.trim() || digitando) return;
    const v = ++vez.current;
    calar(); setTocando(null); setTexto(""); por({ de: "voce", texto: p }); feito("perguntar");
    const d = mov.duvidas.find((x) => x.p === p) ?? mov.duvidas.find((x) => x.chaves.test(p));
    setDigitando("gravando áudio…"); await esperar(1300); if (vez.current !== v) return;
    setDigitando("");
    const r = d?.r ?? NAO_SEI;
    void ouvir(por({ de: "ana", texto: r, audio: true }), r);
  }
  const restantes = mov?.duvidas.filter((d) => !msgs.some((m) => m.de === "voce" && m.texto === d.p)) ?? [];

  return (
    <div className="ij">
      <div className="ij-tribunal">
        <h4>O que o tribunal publica</h4>
        <p>Escolha uma movimentação. Ela entra no processo e a Ana avisa a Dona Helena, uma cliente inventada, no WhatsApp.</p>
        <ul>{MOVS.map((m) => <li key={m.id}><button type="button" aria-pressed={mov?.id === m.id} onClick={() => void receber(m)}><strong>{m.nome}</strong><span>{m.oficial}</span></button></li>)}</ul>
      </div>
      <div className="ij-celular" ref={celular}>
        <header><img src="/img/infojudiciais.svg" alt="" width={38} height={38} /><div><strong>Ana, do InfoJudiciais</strong><span aria-live="polite">{digitando || "online"}</span></div></header>
        <Rolagem gatilho={msgs.length} className="ij-conversa">
          {!mov && <p className="ij-vazio">O celular está quieto. Toque em uma movimentação para receber o primeiro aviso.</p>}
          {msgs.map((m) => m.audio
            ? <div key={m.id} className="ij-msg ij-audio surge"><button type="button" aria-label={tocando === m.id ? "Parar áudio" : "Ouvir áudio"} onClick={() => void ouvir(m.id, m.texto)}>{tocando === m.id ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}</button><span className={`ij-onda ${tocando === m.id ? "on" : ""}`} aria-hidden>{Array.from({ length: 26 }, (_, i) => <i key={i} style={{ height: `${25 + ((i * 37 + m.id * 13) % 70)}%`, animationDelay: `${i * 45}ms` }} />)}</span><p>{m.texto}</p></div>
            : <p key={m.id} className={`ij-msg surge ${m.de === "voce" ? "ij-eu" : ""}`}>{m.texto}</p>)}
        </Rolagem>
        {mov && msgs.length > 1 && <div className="ij-chips">{restantes.map((d) => <button key={d.p} type="button" disabled={!!digitando} onClick={() => void perguntar(d.p)}>{d.p}</button>)}</div>}
        <form onSubmit={(e) => { e.preventDefault(); void perguntar(texto); }}><input aria-label="Mensagem para a Ana" placeholder={mov ? "Pergunte do seu jeito" : "Aguardando aviso"} disabled={!mov} value={texto} onChange={(e) => setTexto(e.target.value)} /><button type="submit" aria-label="Enviar" disabled={!texto.trim() || !!digitando}><ArrowUp size={20} /></button></form>
      </div>
    </div>
  );
}
