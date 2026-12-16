import { useState } from "react";
import { medirUmaVez } from "../lib/medicao";

const TERMOS = ["homônimo", "edital", "pauta administrativa"] as const;
const CHEGARAM: { texto: string; diario: string; termo?: (typeof TERMOS)[number] }[] = [
  { texto: "Intimação para contrarrazões. Metalúrgica Horizonte.", diario: "Diário fictício, caderno judicial" },
  { texto: "José da Silva, comerciante, outro CPF. Aviso de audiência.", diario: "Diário fictício, interior", termo: "homônimo" },
  { texto: "Sentença publicada. Rede Bom Grão.", diario: "Diário fictício, capital" },
  { texto: "Edital de convocação de credores de terceiros.", diario: "Diário fictício, editais", termo: "edital" },
  { texto: "Pauta administrativa da sessão de quinta-feira.", diario: "Diário fictício, administrativo", termo: "pauta administrativa" },
  { texto: "Perícia designada. Transportes Araucária.", diario: "Diário fictício, caderno judicial" },
];

/** O "Publicações 4.0" do site antigo, agora com a blacklist funcionando. */
export function Publicacoes() {
  const [ligados, setLigados] = useState<string[]>(["homônimo"]);
  const visiveis = CHEGARAM.filter((p) => !p.termo || !ligados.includes(p.termo));
  return (
    <section id="publicacoes" className="publicacoes" aria-labelledby="t-pub">
      <div className="faixa pub-grade">
        <div>
          <h2 id="t-pub">Publicações e andamentos sem o que não interessa</h2>
          <p>Cobertura dos diários oficiais e dos processos eletrônicos de todo o Brasil, numa plataforma só. A blacklist filtra o que é ruído e a publicação chega no dia em que sai.</p>
          <p>Ligue os filtros e veja a lista encolher:</p>
          <div className="chips">{TERMOS.map((t) => <button key={t} type="button" aria-pressed={ligados.includes(t)} onClick={() => { medirUmaVez("filtro_publicacoes"); setLigados((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t])); }}>Sem {t}</button>)}</div>
        </div>
        <div className="pub-lista">
          <p aria-live="polite"><strong>{visiveis.length}</strong> de {CHEGARAM.length} publicações para ler <small>exemplo fictício</small></p>
          <ul>{CHEGARAM.map((p) => <li key={p.texto} className={visiveis.includes(p) ? "" : "fora"} aria-hidden={!visiveis.includes(p)}><div><span>{p.texto}</span><small>{p.diario}</small></div></li>)}</ul>
        </div>
      </div>
    </section>
  );
}
