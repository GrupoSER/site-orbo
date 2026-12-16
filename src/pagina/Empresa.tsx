import { Globe, Mail, MessageCircle, Phone } from "lucide-react";
import { Logo } from "../lib/pecas";
import { CONTATO, PRODUTOS } from "../lib/produtos";
import { OI, Whats } from "../lib/Whats";
import { BotaoPreferencias } from "./Cookies";

const ETAPAS = [
  { nome: "Processos", cor: "#2350a5", texto: "Imersão e escuta para entender como a empresa trabalha e chegar nos objetivos certos.", sai: "Sai daqui: o fluxo de melhorias e o escopo do projeto validados." },
  { nome: "Tecnologia", cor: "#4069cb", texto: "Desenvolvimento, teste e implantação, com treinamento de quem vai usar a plataforma.", sai: "Sai daqui: processos e indicadores dentro do sistema." },
  { nome: "Controladoria", cor: "#4fd2f7", texto: "Suporte ativo ao funcionamento, segurança das informações e controle dos prazos.", sai: "Sai daqui: uma operação que continua evoluindo com novas soluções." },
];

export function Empresa() {
  return (
    <section id="empresa" className="empresa" aria-labelledby="t-emp">
      <div className="faixa">
        <h2 id="t-emp">Uma empresa feita por pessoas, que começa ouvindo</h2>
        <p className="lide">A tecnologia só traz benefício quando serve às necessidades e aos objetivos do negócio. Por isso, todo projeto da Órbo passa por três esferas que se encaixam.</p>
        <ol className="esferas">
          {ETAPAS.map((e) => <li key={e.nome} style={{ "--cor": e.cor } as React.CSSProperties}><div><h3>{e.nome}</h3><p>{e.texto}</p></div><p className="esfera-sai">{e.sai}</p></li>)}
        </ol>
      </div>
    </section>
  );
}

export function Contato() {
  return (
    <section id="contato" className="contato" aria-labelledby="t-con">
      <div className="faixa contato-grade">
        <div><h2 id="t-con">Conte o que a sua empresa precisa</h2><p>Uma conversa basta para saber se um produto pronto resolve ou se vale construir o seu.</p><Whats className="botao botao-luz" texto={OI}>Chamar no WhatsApp</Whats></div>
        <ul>
          <li><MessageCircle size={20} aria-hidden /><Whats texto={OI}>{CONTATO.whatsappTexto}</Whats></li>
          <li><Phone size={20} aria-hidden /><a href="tel:+5551996517270">{CONTATO.telefone}</a></li>
          <li><Mail size={20} aria-hidden /><a href={`mailto:${CONTATO.email}`}>{CONTATO.email}</a></li>
          <li><Globe size={20} aria-hidden /><span>Atendimento 100% online</span></li>
        </ul>
      </div>
    </section>
  );
}

export function Rodape() {
  return (
    <footer className="rodape" data-lugar="rodape">
      <div className="faixa">
        <Logo />
        <p>{PRODUTOS.map((p) => p.nome).join(", ")} são produtos da {CONTATO.razao}, empresa do Grupo SER. CNPJ {CONTATO.cnpj}.</p>
        <nav aria-label="Rodapé">
          <a href="https://www.instagram.com/orbo.adv/" target="_blank" rel="noreferrer">Instagram</a>
          <a href="https://www.linkedin.com/company/orbovcaocentro/" target="_blank" rel="noreferrer">LinkedIn</a>
          <a href="https://www.ogruposer.com.br/" target="_blank" rel="noreferrer">Grupo SER</a>
          <a href="/privacidade.html">Privacidade</a>
          <BotaoPreferencias />
        </nav>
      </div>
    </footer>
  );
}
