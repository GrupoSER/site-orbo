import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Logo } from "../lib/pecas";
import { PRODUTOS, type ProdutoId } from "../lib/produtos";

const N = PRODUTOS.length;
/** De quanto em quanto tempo a órbita anda sozinha. */
const PASSO = 2000;
/** Inclinação do plano da órbita. */
const QUEDA = -0.13;

/**
 * A Órbo no centro e os produtos em órbita. Quem é escolhido viaja até a
 * frente: cresce, ganha foco e passa na frente do logo; os outros recuam.
 * A posição é calculada quadro a quadro, direto no estilo, sem passar pelo React.
 */
export function Sistema({ atual, escolher, girar }: {
  atual: ProdutoId;
  escolher: (id: ProdutoId) => void;
  /** Presente enquanto ninguém escolheu: a órbita anda sozinha e avisa por aqui. */
  girar?: (id: ProdutoId) => void;
}) {
  const caixa = useRef<HTMLDivElement>(null);
  const corpos = useRef<(HTMLButtonElement | null)[]>([]);
  const rastro = useRef<HTMLElement>(null);
  const indice = PRODUTOS.findIndex((p) => p.id === atual);
  const m = useRef({ giro: indice, alvo: indice, vel: 0, arrasto: null as null | { x: number; giro: number; moveu: boolean }, sel: indice });

  useEffect(() => {
    const s = m.current;
    s.sel = indice;
    // Vai pelo lado mais curto.
    s.alvo += ((((indice - s.alvo) % N) + N * 1.5) % N) - N / 2;
  }, [indice]);

  useEffect(() => {
    const el = caixa.current!;
    const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = m.current;
    let quadro = 0, antes = performance.now(), visivel = true, L = el.clientWidth, A = el.clientHeight;
    const medir = new ResizeObserver(() => { L = el.clientWidth; A = el.clientHeight; });
    medir.observe(el);

    const desenhar = (agora: number) => {
      const dt = Math.min(0.033, (agora - antes) / 1000);
      antes = agora;
      if (calmo) { s.giro = s.alvo; s.vel = 0; }
      else if (!s.arrasto) { s.vel += ((s.alvo - s.giro) * 34 - s.vel * 9.5) * dt; s.giro += s.vel * dt; }
      const deriva = calmo || s.arrasto ? 0 : Math.sin(agora / 2100) * 0.035;
      const rx = Math.min(L * 0.39, 500), ry = Math.min(A * 0.33, rx * (L < 600 ? 0.74 : 0.5));
      el.style.setProperty("--rx", `${rx}px`);
      el.style.setProperty("--achata", String(ry / rx));
      corpos.current.forEach((b, i) => {
        if (!b) return;
        const f = ((i - s.giro + deriva) * 2 * Math.PI) / N;
        const x = Math.sin(f) * rx, z = Math.cos(f), perto = (z + 1) / 2;
        const y = z * ry + x * QUEDA;
        b.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(0.5 + 0.5 * perto ** 1.4).toFixed(3)})`;
        b.style.zIndex = z > 0 ? String(20 + Math.round(z * 10)) : String(5 + Math.round(z * 4));
        b.style.opacity = (0.55 + 0.45 * perto).toFixed(3);
        b.style.filter = perto < 0.62 ? `blur(${((0.62 - perto) * 3.2).toFixed(2)}px)` : "none";
      });
      if (rastro.current) {
        // No círculo do CSS, 0 grau fica em cima; a frente da órbita é 180.
        const a = 180 - (((s.sel - s.giro + deriva) * 360) / N);
        const forca = Math.min(1, 0.5 + Math.abs(s.vel) * 0.5);
        rastro.current.style.transform = `scaleY(var(--achata)) rotate(${a}deg) scaleX(${s.vel < -0.02 ? -1 : 1})`;
        rastro.current.style.opacity = forca.toFixed(2);
      }
      if (visivel) quadro = requestAnimationFrame(desenhar);
    };
    quadro = requestAnimationFrame(desenhar);
    // Fora da tela, não gasta bateria.
    const olho = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !visivel) { visivel = true; antes = performance.now(); quadro = requestAnimationFrame(desenhar); }
      if (!e.isIntersecting) visivel = false;
    });
    olho.observe(el);
    return () => { visivel = false; cancelAnimationFrame(quadro); olho.disconnect(); medir.disconnect(); };
  }, []);

  useEffect(() => {
    const el = caixa.current!;
    if (!girar || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let naTela = false;
    const olho = new IntersectionObserver(([e]) => { naTela = e.isIntersecting; }, { threshold: 0.5 });
    olho.observe(el);
    const relogio = setInterval(() => {
      // Espera quem está arrastando, navegando pelo teclado ou prestes a clicar num botão.
      if (!naTela || document.hidden || m.current.arrasto || el.querySelector(":focus-visible") || document.querySelector(".play-ficha a:is(:hover, :focus-visible)")) return;
      girar(PRODUTOS[(indice + 1) % N].id);
    }, PASSO);
    return () => { clearInterval(relogio); olho.disconnect(); };
  }, [girar, indice]);

  const passo = (d: number) => escolher(PRODUTOS[(indice + d + N) % N].id);
  const pegar = (e: PointerEvent) => { if (e.button === 0) m.current.arrasto = { x: e.clientX, giro: m.current.giro, moveu: false }; };
  const mover = (e: PointerEvent) => {
    const a = m.current.arrasto;
    if (!a) return;
    const dx = e.clientX - a.x;
    if (!a.moveu && Math.abs(dx) < 7) return;
    if (!a.moveu) { a.moveu = true; caixa.current!.setPointerCapture(e.pointerId); }
    m.current.giro = a.giro - dx / (caixa.current!.clientWidth * 0.24);
  };
  const soltar = () => {
    const s = m.current, a = s.arrasto;
    s.arrasto = null;
    if (!a?.moveu) return;
    s.alvo = Math.round(s.giro);
    s.vel = 0;
    escolher(PRODUTOS[((s.alvo % N) + N) % N].id);
  };
  const tecla = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") passo(1);
    else if (e.key === "ArrowLeft") passo(-1);
    else return;
    e.preventDefault();
  };

  return (
    <div className="sistema" ref={caixa} role="group" aria-label="Produtos da Órbo. Arraste ou use as setas." onPointerDown={pegar} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar} onKeyDown={tecla}>
      <div className="sistema-plano" aria-hidden><i className="aro aro-3" /><i className="aro aro-2" /><i className="aro aro-1" /><i className="sistema-rastro" ref={rastro} /></div>
      <div className="sistema-centro" aria-hidden><Logo /></div>
      {PRODUTOS.map((p, i) => (
        <button key={p.id} type="button" ref={(e) => { corpos.current[i] = e; }} className={`corpo ${i === indice ? "on" : ""}`} aria-pressed={i === indice} aria-label={`${p.nome}: ${p.oque}`} draggable={false}
          style={{ "--i": i } as CSSProperties} onClick={() => escolher(p.id)}>
          <span className={`corpo-marca corpo-${p.id}`}>{p.orbo ? <><Logo /><em>{p.orbo}</em></> : <img src={p.icone} alt="" draggable={false} />}</span>
        </button>
      ))}
      <button type="button" className="sistema-seta esq" aria-label="Produto anterior" onClick={() => passo(-1)}><ChevronLeft size={22} aria-hidden /></button>
      <button type="button" className="sistema-seta dir" aria-label="Próximo produto" onClick={() => passo(1)}><ChevronRight size={22} aria-hidden /></button>
    </div>
  );
}
