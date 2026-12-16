import { ArrowRight, Play } from "lucide-react";
import { PRODUTOS, type ProdutoId } from "../lib/produtos";

export function Abertura({ abrir }: { abrir: (id: ProdutoId, modo?: string, rolar?: boolean, origem?: string) => void }) {
  return (
    <section id="abertura" className="abertura" aria-labelledby="titulo">
      <img className="abertura-foto" src="/img/abertura.jpg" alt="" width={1920} height={1080} fetchPriority="high" />
      <div className="faixa abertura-texto">
        <p className="abertura-linha">Softwares inteligentes</p>
        <h1 id="titulo">A inteligência trabalha. <span>Você decide.</span></h1>
        <p>Sistemas AI First que organizam as informações, preparam o trabalho e esperam a sua decisão. Entre e use cada um agora, sem cadastro.</p>
        <div className="abertura-botoes">
          <a className="botao botao-luz" href="#playground"><Play size={17} aria-hidden />Experimentar agora</a>
          <a className="botao botao-vidro" href="#ai-first">Como funciona o AI First</a>
        </div>
      </div>
      <ul className="faixa abertura-cartoes">
        {PRODUTOS.map((p) => (
          <li key={p.id}><button type="button" onClick={() => abrir(p.id, undefined, true, "abertura")}>
            <img src={p.icone} alt="" width={38} height={38} />
            <strong>{p.nome}</strong><span>{p.oque}</span><ArrowRight size={17} aria-hidden />
          </button></li>
        ))}
      </ul>
    </section>
  );
}
