import { Check, ExternalLink, Maximize2, Minimize2, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useState, type ComponentType } from "react";
import type { Feitos } from "../App";
import { InfoJudiciais } from "../demos/InfoJudiciais";
import { LiveSpeak } from "../demos/LiveSpeak";
import { Localiza } from "../demos/Localiza";
import { OfficeRoom } from "../demos/OfficeRoom";
import { OrboAI } from "../demos/OrboAI";
import { BotaoSom } from "../lib/pecas";
import { PRODUTOS, produto, type ProdutoId, type PropsDemo } from "../lib/produtos";
import { medir, medirUmaVez } from "../lib/medicao";
import { calar } from "../lib/voz";
import { Whats } from "../lib/Whats";
import { Sistema } from "./Sistema";

const DEMOS: Record<ProdutoId, ComponentType<PropsDemo>> = {
  orboai: OrboAI, livespeak: LiveSpeak, officeroom: OfficeRoom, localiza: Localiza, infojudiciais: InfoJudiciais,
};

type Props = {
  atual: ProdutoId; modo?: string; rodada: number; feitos: Feitos;
  abrir: (id: ProdutoId, modo?: string, rolar?: boolean, origem?: string) => void;
  feito: (id: ProdutoId, tarefa: string) => void;
};

export function Playground({ atual, modo, rodada, feitos, abrir, feito }: Props) {
  const p = produto(atual);
  // Até o primeiro clique, a órbita e o texto passeiam pelos produtos. A demonstração
  // de baixo só muda quando a pessoa escolhe, para a página não pular sozinha.
  const [vitrine, setVitrine] = useState<ProdutoId | null>(atual);
  const naFrente = produto(vitrine ?? atual);
  useEffect(() => { if (rodada > 0) setVitrine(null); }, [rodada]);
  const escolher = (id: ProdutoId) => { setVitrine(null); if (id !== atual) abrir(id, undefined, false, "orbita"); };
  const Demo = DEMOS[atual];
  const [cheio, setCheio] = useState(false);
  const marcar = useCallback((t: string) => feito(atual, t), [atual, feito]);
  const completo = (id: ProdutoId) => (feitos[id]?.length ?? 0) >= produto(id).tarefas.length;
  useEffect(() => () => calar(), [atual]);
  const tudo = completo(atual);
  useEffect(() => { if (tudo) medirUmaVez("demo_completa", { produto: atual }); }, [tudo, atual]);
  useEffect(() => {
    if (!cheio) return;
    const sair = (e: KeyboardEvent) => { if (e.key === "Escape") setCheio(false); };
    document.body.style.overflow = "hidden";
    addEventListener("keydown", sair);
    return () => { document.body.style.overflow = ""; removeEventListener("keydown", sair); };
  }, [cheio]);

  return (
    <section id="playground" className="playground" aria-labelledby="t-play">
      <div className="faixa">
        <h2 id="t-play">Escolha um produto e entre</h2>
        <div onClick={() => { if (vitrine) escolher(vitrine); }}><Sistema atual={naFrente.id} escolher={escolher} girar={vitrine ? setVitrine : undefined} /></div>

        <div className="play-ficha" key={naFrente.id}>
          <h3>{naFrente.nome}</h3>
          <p>{naFrente.frase}</p>
          <div>
            <a className="botao botao-luz" href="#demonstracao" onClick={() => escolher(naFrente.id)}>Usar a demonstração</a>
            {naFrente.site && <a className="botao botao-vidro" href={naFrente.site.url} target="_blank" rel="noreferrer">{naFrente.site.rotulo} <ExternalLink size={15} aria-hidden /></a>}
          </div>
        </div>

        <div id="demonstracao" className="play-barra">
          <div className="abas" role="group" aria-label="Escolha o produto">
            {PRODUTOS.map((x) => (
              <button key={x.id} type="button" aria-pressed={x.id === atual} onClick={() => abrir(x.id, undefined, false, "aba")}>
                <img src={x.icone} alt="" width={24} height={24} />{x.nome}
                {completo(x.id) && <Check size={16} aria-label="demonstração completa" />}
              </button>
            ))}
          </div>
          <ul className="tarefas" aria-label="Para experimentar">
            {p.tarefas.map((t) => {
              const ok = feitos[atual]?.includes(t.id);
              return <li key={t.id} className={ok ? "ok" : ""}><span aria-hidden>{ok && <Check size={13} strokeWidth={3.5} />}</span>{t.texto}{ok && <em className="so-leitor"> (feito)</em>}</li>;
            })}
          </ul>
        </div>

        <div className={`palco palco-${atual} ${cheio ? "cheio" : ""}`} onClickCapture={(e) => { setVitrine(null); if (!(e.target as Element).closest(".palco-faixa")) medirUmaVez("demo_inicio", { produto: atual }); }}>
          <div className="palco-faixa">
            <p><strong>Demonstração</strong> com dados inventados. Nada é salvo.</p>
            <div>
              <BotaoSom />
              <button type="button" className="botao-som" onClick={() => { medir("demo_recomecar", { produto: atual }); abrir(atual, undefined, false, "recomecar"); }}><RotateCcw size={16} aria-hidden />Recomeçar</button>
              <button type="button" className="botao-som so-grande" onClick={() => { if (!cheio) medir("demo_ampliar", { produto: atual }); setCheio(!cheio); }}>{cheio ? <Minimize2 size={16} aria-hidden /> : <Maximize2 size={16} aria-hidden />}{cheio ? "Reduzir" : "Ampliar"}</button>
            </div>
          </div>
          <Demo key={`${atual}-${rodada}`} feito={marcar} abrir={abrir} modo={modo} />
        </div>

        <div className="play-pe">
          {/* Produto com site próprio leva para o site; sem site, a conversa é no WhatsApp. */}
          {p.site
            ? <a className="botao botao-claro" href={p.site.url} target="_blank" rel="noreferrer">Quero o {p.nome} na minha empresa</a>
            : <Whats className="botao botao-claro" dados={{ produto: atual }} texto={`Oi! Testei a demonstração do ${p.nome} no site da Órbo e quero saber mais.`}>Quero o {p.nome} na minha empresa</Whats>}
        </div>
      </div>
    </section>
  );
}
