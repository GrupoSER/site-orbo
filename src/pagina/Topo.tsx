import { ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "../lib/pecas";
import { PRODUTOS, type ProdutoId } from "../lib/produtos";
import { OI, Whats } from "../lib/Whats";

const LINKS = [["#ai-first", "AI First"], ["#certificacao", "Certificação"], ["#sob-medida", "Sob medida"], ["#empresa", "Sobre a Órbo"]];

export function Topo({ abrir }: { abrir: (id: ProdutoId, modo?: string, rolar?: boolean, origem?: string) => void }) {
  const [lista, setLista] = useState(false);
  const [menu, setMenu] = useState(false);
  const raiz = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!lista && !menu) return;
    const fora = (e: Event) => { if (!raiz.current?.contains(e.target as Node)) { setLista(false); setMenu(false); } };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setLista(false); setMenu(false); } };
    addEventListener("pointerdown", fora);
    addEventListener("keydown", esc);
    return () => { removeEventListener("pointerdown", fora); removeEventListener("keydown", esc); };
  }, [lista, menu]);

  const ir = (id: ProdutoId) => { setLista(false); setMenu(false); abrir(id, undefined, true, "menu"); };
  const produtos = <ul className="topo-produtos">{PRODUTOS.map((p) => <li key={p.id}><button type="button" onClick={() => ir(p.id)}><img src={p.icone} alt="" width={34} height={34} /><span><strong>{p.nome}</strong>{p.oque}</span></button></li>)}</ul>;

  return (
    <header className="topo" ref={raiz} data-lugar="topo">
      <div className="faixa">
        <a href="#titulo" className="topo-logo" aria-label="Órbo, início"><Logo /></a>
        <nav aria-label="Principal">
          <div className="topo-grupo"><button type="button" aria-expanded={lista} onClick={() => setLista(!lista)}>Produtos<ChevronDown size={16} aria-hidden /></button>{lista && produtos}</div>
          {LINKS.map(([h, t]) => <a key={h} href={h}>{t}</a>)}
        </nav>
        <Whats className="botao botao-vidro topo-falar" texto={OI}>Falar com a gente</Whats>
        <a className="botao botao-luz" href="#playground">Experimentar</a>
        <button type="button" className="topo-menu" aria-label={menu ? "Fechar menu" : "Abrir menu"} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={24} /> : <Menu size={24} />}</button>
      </div>
      {menu && <nav className="topo-gaveta" aria-label="Menu">{produtos}{LINKS.map(([h, t]) => <a key={h} href={h} onClick={() => setMenu(false)}>{t}</a>)}<Whats texto={OI}>Falar com a gente</Whats></nav>}
    </header>
  );
}
