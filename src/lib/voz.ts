import { useSyncExternalStore } from "react";
import { AUDIOS } from "./audios";

/**
 * A voz das demonstrações.
 *
 * Toda fala é fixa, está em `falas.ts` e tem um arquivo gravado na ElevenLabs.
 * A voz do navegador é só reserva, para o caso de um arquivo faltar. Com o som
 * desligado, a cena espera o tempo de leitura.
 */

export type Pessoa = "orbita" | "ana" | "marina" | "james" | "paula" | "bia" | "caua" | "noemi" | "igor" | "lena" | "otto";
export type Fala = readonly [Pessoa, string];
export const chave = (p: Pessoa, texto: string) => `${p}|${texto}`;

const HOMENS: Pessoa[] = ["james", "caua", "igor", "otto"];
const MASC = /antonio|daniel|donato|fabio|humberto|julio|nicolau|valerio|guy|christopher|eric|roger|david|mark|alex|fred/i;
const temFala = () => typeof window !== "undefined" && "speechSynthesis" in window;

function escolherVoz(p: Pessoa): SpeechSynthesisVoice | undefined {
  const lang = p === "james" ? "en-US" : "pt-BR";
  const homem = HOMENS.includes(p);
  const pontos = (v: SpeechSynthesisVoice) => (v.lang.replace("_", "-") === lang ? 4 : 0) + (MASC.test(v.name) === homem ? 3 : 0) + (/natural|neural|premium|google/i.test(v.name) ? 2 : 0);
  return speechSynthesis.getVoices().filter((v) => v.lang.slice(0, 2) === lang.slice(0, 2)).sort((a, b) => pontos(b) - pontos(a))[0];
}

/** A lista de vozes chega depois da página em vários navegadores. */
function vozesProntas(): Promise<void> {
  if (!temFala() || speechSynthesis.getVoices().length) return Promise.resolve();
  return new Promise((r) => {
    const t = setTimeout(r, 900);
    speechSynthesis.addEventListener("voiceschanged", () => { clearTimeout(t); r(); }, { once: true });
  });
}

/* Som ligado ou desligado, e o que está tocando: igual na página inteira. */
let som = true;
let atual: string | null = null;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());
const assinar = (f: () => void) => (ouvintes.add(f), () => void ouvintes.delete(f));

export function useSom(): [boolean, () => void] {
  const ligado = useSyncExternalStore(assinar, () => som, () => true);
  return [ligado, () => { som = !som; if (!som) pararSom(); avisar(); }];
}
/** A chave da fala que está tocando agora, ou `null`. */
export const useFalaAtual = () => useSyncExternalStore(assinar, () => atual, () => null);

let encerrar: (() => void) | null = null;
let tocando: HTMLAudioElement | null = null;

function pararSom() {
  if (temFala()) speechSynthesis.cancel();
  tocando?.pause();
  tocando = null;
}

/** Interrompe a fala atual. Quem esperava por ela recebe `false`. */
export function calar() {
  pararSom();
  encerrar?.();
  encerrar = null;
}

export const tempoDeLeitura = (t: string) => Math.max(1600, t.length * 52);

/* Em desenvolvimento, avisa quando uma fala não está na lista gravada. */
let conhecidas: Set<string> | null = null;
export const registrarFalas = (f: readonly Fala[]) => { conhecidas = new Set(f.map(([p, t]) => chave(p, t))); };

/** Fala e devolve `true` quando terminou, `false` quando foi interrompida. */
export function falar(texto: string, pessoa: Pessoa): Promise<boolean> {
  calar();
  const id = chave(pessoa, texto);
  if (conhecidas && !conhecidas.has(id)) console.error("Fala fora da lista gravada:", id);
  return new Promise((resolver) => {
    let acabou = false;
    let limite = 0;
    const fim = (completo: boolean) => {
      if (acabou) return;
      acabou = true;
      clearTimeout(limite);
      if (encerrar === parar) encerrar = null;
      if (atual === id) { atual = null; avisar(); }
      resolver(completo);
    };
    const parar = () => fim(false);
    encerrar = parar;
    atual = id;
    avisar();
    const ler = () => { clearTimeout(limite); if (!acabou) limite = window.setTimeout(() => fim(true), tempoDeLeitura(texto)); };

    if (!som) return ler();

    const reserva = () => void vozesProntas().then(() => {
      if (acabou) return;
      const voz = som && temFala() ? escolherVoz(pessoa) : undefined;
      if (!voz) return ler();
      const f = new SpeechSynthesisUtterance(texto);
      f.voice = voz;
      f.lang = voz.lang;
      f.rate = 1.08;
      // Sem saída de áudio, há navegador que encerra a fala na hora: aí vale o tempo de leitura.
      const inicio = performance.now();
      f.onend = () => (performance.now() - inicio < texto.length * 22 ? ler() : fim(true));
      f.onerror = ler;
      limite = window.setTimeout(() => fim(true), texto.length * 105 + 4000);
      speechSynthesis.speak(f);
    });

    const arquivo = AUDIOS[id];
    if (!arquivo) return reserva();
    const a = new Audio(arquivo);
    tocando = a;
    a.onended = () => fim(true);
    a.onerror = reserva;
    a.onpause = () => { if (!a.ended) ler(); };
    a.play().catch(() => { if (!a.error) ler(); });
  });
}

export const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
