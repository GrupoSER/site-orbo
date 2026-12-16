import { Square, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { medir } from "./medicao";
import { calar, chave, falar, useFalaAtual, useSom, type Pessoa } from "./voz";

/** O logotipo da Órbo, traçado sobre o arquivo original da marca. */
const O1 = "M89 213.500a105 105 0 1 0 210 0a105 105 0 1 0-210 0ZM130 213.500a64.500 66 0 1 1 129 0a64.500 66 0 1 1-129 0Z";
export function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="89 33 904 305" role="img" aria-label="Órbo" fill="currentColor" fillRule="evenodd">
      <path d={O1} />
      <circle cx="276" cy="63" r="29" />
      <path d="M329 303V190A79 79 0 0 1 408 111H469A66 66 0 0 1 476 243L519 303H472L425 238V208H466A30.500 30.500 0 0 0 466 147H408A39 39 0 0 0 369 186V303Z" />
      <path d="M564 303V190A79 79 0 0 1 643 111H693A62 62 0 0 1 738 218A68 68 0 0 1 697 336H652V299H696A30 30 0 0 0 696 239H652V207H688A30 30 0 0 0 688 147H643A39 39 0 0 0 604 186V303Z" />
      <path d={O1} transform="translate(694 0)" />
    </svg>
  );
}

export function BotaoSom({ className = "" }: { className?: string }) {
  const [som, trocar] = useSom();
  return (
    <button type="button" className={`botao-som ${className}`} aria-pressed={som} onClick={() => { medir("som", { ligado: !som }); trocar(); }}>
      {som ? <Volume2 size={17} aria-hidden /> : <VolumeX size={17} aria-hidden />}
      {som ? "Som ligado" : "Som desligado"}
    </button>
  );
}

/** Toca uma fala programada. Clicar de novo interrompe. */
export function Ouvir({ texto, pessoa = "orbita", rotulo = "Ouvir" }: { texto: string; pessoa?: Pessoa; rotulo?: string }) {
  const tocando = useFalaAtual() === chave(pessoa, texto);
  return (
    <button type="button" className={`ouvir ${tocando ? "on" : ""}`} onClick={() => { if (tocando) return calar(); medir("audio", { pessoa }); void falar(texto, pessoa); }}>
      {tocando ? <Square size={14} fill="currentColor" aria-hidden /> : <Volume2 size={16} aria-hidden />}{tocando ? "Parar" : rotulo}<Ondas ativo={tocando} />
    </button>
  );
}

/** Ondinhas de quem está falando. */
export const Ondas = ({ ativo }: { ativo: boolean }) => (
  <span className={`ondas ${ativo ? "ondas-on" : ""}`} aria-hidden>{[0, 1, 2, 3].map((i) => <i key={i} />)}</span>
);

/** Rola a lista até o fim quando chega item novo, sem mexer na página. */
export function Rolagem({ gatilho, className, children }: { gatilho: unknown; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const e = ref.current; if (e) e.scrollTo({ top: e.scrollHeight, behavior: "smooth" }); }, [gatilho]);
  return <div ref={ref} className={className} tabIndex={0}>{children}</div>;
}

/* Retratos ilustrados: pessoas inventadas, sem foto de ninguém. */
export type Cara = { pele: string; cabelo: string; corte: "curto" | "longo" | "coque" | "cacho" | "careca"; roupa: string; fundo: string };

export function Rosto({ cara: c, nome }: { cara: Cara; nome: string }) {
  return (
    <svg viewBox="0 0 80 80" role="img" aria-label={nome} className="rosto">
      <rect width="80" height="80" fill={c.fundo} />
      {c.corte === "longo" && <path d="M20 36a20 20 0 0 1 40 0v26H20Z" fill={c.cabelo} />}
      {c.corte === "coque" && <circle cx="40" cy="12" r="8" fill={c.cabelo} />}
      {c.corte === "cacho" && <g fill={c.cabelo}><circle cx="24" cy="30" r="10" /><circle cx="56" cy="30" r="10" /><circle cx="30" cy="20" r="10" /><circle cx="50" cy="20" r="10" /><circle cx="40" cy="17" r="11" /><circle cx="22" cy="41" r="7" /><circle cx="58" cy="41" r="7" /></g>}
      <path d="M12 82c0-17 12-24 28-24s28 7 28 24Z" fill={c.roupa} />
      <path d="M33 48h14v10a7 7 0 0 1-14 0Z" fill={c.pele} />
      <path d="M33 53q7 5 14 0v4q-7 5-14 0Z" fill="#000" opacity=".1" />
      <ellipse cx="40" cy="37" rx="15" ry="17" fill={c.pele} />
      {c.corte !== "careca" && <path d={c.corte === "curto" ? "M24 35c-2-16 8-20 17-20s17 6 15 20c-2-7-5-9-9-10-8 1-16 0-19 1-2 2-3 5-4 9Z" : "M24 37c-1-15 7-21 16-21s17 6 16 21c-3-8-8-11-13-13-4 5-12 6-19 13Z"} fill={c.cabelo} />}
      <g fill="#1d2233"><circle cx="34" cy="38" r="1.7" /><circle cx="46" cy="38" r="1.7" /></g>
      <path d="M34.500 45q5.500 4.500 11 0" fill="none" stroke="#1d2233" strokeWidth="1.700" strokeLinecap="round" />
    </svg>
  );
}
