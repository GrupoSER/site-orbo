import { ArrowLeft, Car, Check, Eye, FileText, Home, Mail, MessageCircle, Phone, Search, Users } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Logo } from "../lib/pecas";
import type { PropsDemo } from "../lib/produtos";
import { esperar } from "../lib/voz";

/*
 * Pessoas fictícias do protótipo do Localiza. CPFs e processos têm dígito
 * verificador errado de propósito, e os telefones usam o DDD 00, que não existe.
 */
type Canal = { tipo: "whatsapp" | "telefone" | "email" | "endereco"; valor: string; visto: string };
type Parente = { nome: string; laco: string; prova: "Comprovado" | "A comprovar" | "Em conflito"; detalhe: string; contato?: string };
type Ficha = {
  id: string; nome: string; cpf: string; nascimento: string; idade: string; mae: string; situacao: "Viva" | "Vivo" | "Faleceu" | "A conferir";
  frase: string; contatos: Canal[]; veiculos: string[]; empresas: string[]; processos: string[];
  obito?: { data: string; cartorio: string; inventario: string }; parentes?: Parente[];
};
const N1 = "0001001-00.2004.8.26.0000";
const FICHAS: Ficha[] = [
  { id: "osvaldo", nome: "Osvaldo Modelo Pires", cpf: "900.000.102-00", nascimento: "02/08/1941", idade: "faleceu aos 71 anos", mae: "Ercília Modelo", situacao: "Faleceu", frase: "Faleceu em 2013. Há três possíveis herdeiros e nenhum inventário encontrado.", contatos: [], veiculos: [], empresas: [], processos: [N1], obito: { data: "18/06/2013", cartorio: "Registro Civil Fictício de Santos", inventario: "Nenhum inventário encontrado nas fontes consultadas" }, parentes: [
    { nome: "Lourdes Modelo Pires", laco: "Cônjuge", prova: "Comprovado", detalhe: "Citada na certidão de óbito e na certidão de casamento.", contato: "(00) 90000-0201" },
    { nome: "Rita Modelo Pires", laco: "Filha", prova: "Comprovado", detalhe: "Citada na certidão de óbito. Nascimento confere.", contato: "(00) 90000-0202" },
    { nome: "Sérgio Modelo Pires", laco: "Filho", prova: "Em conflito", detalhe: "A certidão de nascimento traz outro pai declarado. Um advogado precisa decidir.", contato: "(00) 90000-0203" },
  ] },
  { id: "benedita", nome: "Benedita Exemplo Rocha", cpf: "900.000.101-00", nascimento: "14/03/1952", idade: "74 anos", mae: "Alzira Exemplo", situacao: "Viva", frase: "Encontrada, com WhatsApp confirmado em abril.", contatos: [{ tipo: "whatsapp", valor: "(00) 90000-0101", visto: "abril de 2026" }, { tipo: "telefone", valor: "(00) 0000-9101", visto: "junho de 2021" }, { tipo: "email", valor: "benedita@exemplo.invalid", visto: "dezembro de 2025" }, { tipo: "endereco", valor: "Rua Fictícia, 40, Guarulhos/SP", visto: "junho de 2024" }], veiculos: ["Hatch prata, 2018, placa DEM-0A01"], empresas: ["Ateliê Exemplo, sócia até 2019"], processos: [N1], parentes: [{ nome: "Paulo Exemplo Rocha", laco: "Filho", prova: "A comprovar", detalhe: "Mesmo endereço e sobrenome. Falta a certidão." }] },
  { id: "neide", nome: "Neide Amostra Falcão", cpf: "900.000.103-00", nascimento: "30/11/1955", idade: "71 anos", mae: "Jandira Amostra", situacao: "A conferir", frase: "Há duas pessoas com este nome. O nascimento e a mãe batem com os do processo.", contatos: [{ tipo: "whatsapp", valor: "(00) 90000-0103", visto: "abril de 2026" }, { tipo: "endereco", valor: "Travessa Imaginária, 8, Osasco/SP", visto: "junho de 2024" }], veiculos: [], empresas: [], processos: [N1] },
  { id: "rubens", nome: "Rubens Ficção Tavares", cpf: "900.000.104-00", nascimento: "05/05/1948", idade: "78 anos", mae: "Noêmia Ficção", situacao: "Vivo", frase: "O telefone antigo não serve mais. A segunda busca achou um WhatsApp de fevereiro.", contatos: [{ tipo: "whatsapp", valor: "(00) 90000-0114", visto: "fevereiro de 2026" }, { tipo: "telefone", valor: "(00) 0000-0104", visto: "setembro de 2008" }], veiculos: ["Sedã branco, 2012, placa DEM-0B02"], empresas: [], processos: [N1] },
  { id: "valdir", nome: "Valdir Teste Queiroz", cpf: "900.000.106-00", nascimento: "19/07/1946", idade: "80 anos", mae: "Zilda Teste", situacao: "Vivo", frase: "Sem telefone nas fontes. Há e-mail e endereço para o primeiro contato.", contatos: [{ tipo: "email", valor: "valdir@exemplo.invalid", visto: "outubro de 2025" }, { tipo: "endereco", valor: "Rua Suposta, 15, Campinas/SP", visto: "junho de 2024" }], veiculos: [], empresas: [], processos: [N1] },
];
const ANDAMENTOS = [["março de 2026", "Expedido ofício para atualização dos beneficiários"], ["novembro de 2025", "Homologado o cálculo da contadoria"], ["agosto de 2025", "Juntada de petição do sindicato"]];

type Busca = "processo" | "cpf";
const PRONTO: Record<Busca, { rotulo: string; valor: string; passos: string[] }> = {
  processo: { rotulo: "Número do processo", valor: N1, passos: ["Abrindo a capa do processo", "Separando partes e advogados", "Procurando CPF e nascimento de cada parte", "Conferindo óbitos e inventários", "Buscando contatos recentes"] },
  cpf: { rotulo: "CPF", valor: "900.000.101-00", passos: ["Confirmando nome, nascimento e mãe", "Conferindo óbito", "Buscando telefones, e-mails e endereços", "Procurando veículos, empresas e processos"] },
};
const ICONE = { whatsapp: MessageCircle, telefone: Phone, email: Mail, endereco: Home };
const mascarar = (c: string) => `***.***.${c.slice(8)}`;

export function Localiza({ feito }: PropsDemo) {
  const [tipo, setTipo] = useState<Busca>("processo");
  const [passo, setPasso] = useState<number | null>(null);
  const [vista, setVista] = useState<"busca" | "processo" | string>("busca");
  const [contatadas, setContatadas] = useState<string[]>([]);
  const vivo = useRef(true);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; }; }, []);
  const p = PRONTO[tipo];

  async function consultar() {
    setPasso(0);
    for (let i = 1; i <= p.passos.length; i++) { await esperar(650); if (!vivo.current) return; setPasso(i); }
    await esperar(350);
    if (!vivo.current) return;
    feito("consultar"); setPasso(null); setVista(tipo === "cpf" ? "benedita" : "processo");
  }
  const abrirFicha = (id: string) => { setVista(id); if (id === "osvaldo") feito("herdeiros"); };
  const ficha = FICHAS.find((f) => f.id === vista);

  return (
    <div className="lo">
      <header className="lo-topo"><span aria-label="Órbo Localiza"><Logo /><strong aria-hidden>Localiza</strong></span>{vista !== "busca" && <button type="button" onClick={() => setVista("busca")}><Search size={16} aria-hidden />Nova consulta</button>}</header>

      {vista === "busca" && <div className="lo-busca">
        <h4>O que vamos localizar?</h4>
        <div className="lo-tipos" role="group" aria-label="Tipo de busca">{(["processo", "cpf"] as const).map((t) => <button key={t} type="button" disabled={passo !== null} aria-pressed={t === tipo} onClick={() => setTipo(t)}>{t === "cpf" ? "Por CPF" : "Por processo"}</button>)}</div>
        <form onSubmit={(e) => { e.preventDefault(); void consultar(); }}>
          <label htmlFor="lo-campo">{p.rotulo}</label>
          <div><input id="lo-campo" readOnly value={p.valor} /><button type="submit" disabled={passo !== null}><Search size={18} aria-hidden />{passo === null ? "Consultar" : "Consultando…"}</button></div>
          <small>Já deixamos um exemplo preenchido. O número não existe.</small>
        </form>
        {passo !== null && <ol className="etapas" aria-live="polite">{p.passos.map((t, i) => <li key={t} className={i < passo ? "ok" : i === passo ? "agora" : ""}>{i < passo && <Check size={15} aria-hidden />}{t}</li>)}</ol>}
      </div>}

      {vista === "processo" && <div className="lo-corpo surge">
        <div className="lo-cabeca"><h4>Ação coletiva, cumprimento de sentença</h4><p>{N1}</p></div>
        <dl className="lo-capa"><div><dt>Vara</dt><dd>1ª Vara Fictícia da Fazenda Pública</dd></div><div><dt>Réu</dt><dd>Fazenda Pública Fictícia</dd></div><div><dt>Beneficiários</dt><dd>{FICHAS.length} localizados</dd></div><div><dt>Faleceram</dt><dd>1, com 3 possíveis herdeiros</dd></div></dl>
        <h5>Beneficiários</h5>
        <ul className="lo-partes">{FICHAS.map((f) => <li key={f.id}><button type="button" onClick={() => abrirFicha(f.id)}><strong>{f.nome}</strong><b className={`lo-sit ${f.situacao === "Faleceu" ? "obito" : f.situacao === "A conferir" ? "duvida" : ""}`}>{f.situacao}</b><span>{contatadas.includes(f.id) ? "Contato simulado feito agora" : f.frase}</span></button></li>)}</ul>
        <h5>Últimos andamentos</h5>
        <ul className="lo-and">{ANDAMENTOS.map(([d, t]) => <li key={t}><span>{d}</span>{t}</li>)}</ul>
      </div>}

      {ficha && <Pessoa key={ficha.id} f={ficha} voltar={() => setVista("processo")} contatou={() => { setContatadas((c) => [...c, ficha.id]); feito("contato"); }} />}
    </div>
  );
}

const Parte = ({ t, icone: I, children }: { t: string; icone: typeof Car; children: ReactNode }) => <section className="lo-parte"><h5><I size={17} aria-hidden />{t}</h5>{children}</section>;

function Pessoa({ f, voltar, contatou }: { f: Ficha; voltar: () => void; contatou: () => void }) {
  const [aberto, setAberto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [pedindo, setPedindo] = useState(false);
  const [msg, setMsg] = useState<{ nome: string; valor: string } | null>(null);
  const [enviada, setEnviada] = useState(false);
  const preparar = (nome: string, valor: string) => { setMsg({ nome, valor }); setEnviada(false); };
  const herdeiro = msg && msg.nome !== f.nome;

  return <div className="lo-corpo surge">
    <button type="button" className="lo-voltar" onClick={voltar}><ArrowLeft size={17} aria-hidden />Ver o processo e as outras partes</button>
    <div className="lo-cabeca"><h4>{f.nome}</h4><p>{f.frase}</p></div>
    <dl className="lo-capa"><div><dt>Nascimento</dt><dd>{f.nascimento}, {f.idade}</dd></div><div><dt>Mãe</dt><dd>{f.mae}</dd></div>
      <div><dt>CPF</dt><dd>{aberto ? f.cpf : mascarar(f.cpf)} {!aberto && !pedindo && <button type="button" onClick={() => setPedindo(true)}><Eye size={15} aria-hidden />Mostrar</button>}</dd></div></dl>
    {pedindo && !aberto && <form className="lo-motivo surge" onSubmit={(e) => { e.preventDefault(); setAberto(true); }}><label htmlFor="lo-motivo">Por que precisa ver o CPF? O motivo fica registrado.</label><div><input id="lo-motivo" autoFocus required value={motivo} placeholder="Ex.: conferir com a procuração" onChange={(e) => setMotivo(e.target.value)} /><button type="submit">Mostrar CPF</button></div></form>}

    <div className="lo-partes-grade">
      {f.obito && <Parte t="Óbito" icone={FileText}><p>Faleceu em {f.obito.data}. {f.obito.cartorio}.</p><p>{f.obito.inventario}.</p></Parte>}
      {f.contatos.length > 0 && <Parte t="Como falar" icone={Phone}><ul className="lo-contatos">{f.contatos.map((c) => { const I = ICONE[c.tipo]; return <li key={c.valor}><I size={17} aria-hidden /><div>{c.valor}<small>visto em {c.visto}</small></div>{c.tipo !== "endereco" && c.tipo !== "telefone" && <button type="button" onClick={() => preparar(f.nome, c.valor)}>Preparar contato</button>}</li>; })}</ul></Parte>}
      {f.parentes && <section className={`lo-parte ${f.obito ? "lo-familia" : ""}`}><h5><Users size={17} aria-hidden />{f.obito ? "Possíveis herdeiros" : "Família"}</h5>
        {f.obito && <div className="lo-raiz">{f.nome}</div>}
        <ul className="lo-herdeiros">{f.parentes.map((p) => <li key={p.nome} data-p={p.prova}><strong>{p.nome}</strong><span>{p.laco}</span><b>{p.prova}</b><p>{p.detalhe}</p>{p.contato && <button type="button" onClick={() => preparar(p.nome, p.contato!)}>Preparar contato</button>}</li>)}</ul>
        <small>O sistema mostra as provas. Quem decide o direito é o advogado.</small></section>}
      {f.veiculos.length > 0 && <Parte t="Veículos" icone={Car}>{f.veiculos.map((v) => <p key={v}>{v}</p>)}</Parte>}
      {f.empresas.length > 0 && <Parte t="Empresas" icone={Home}>{f.empresas.map((v) => <p key={v}>{v}</p>)}</Parte>}
      <Parte t="Processos" icone={FileText}>{f.processos.map((v) => <p key={v}>{v}</p>)}</Parte>
    </div>

    {msg && <section className="lo-msg surge" ref={(e) => { e?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }}><h5>Mensagem para {msg.nome}, {msg.valor}</h5>
      <p>Olá, {msg.nome.split(" ")[0]}. Aqui é do Escritório Modelo. {herdeiro ? `Estamos procurando a família de ${f.nome} sobre um processo antigo.` : "Estamos procurando você sobre um processo antigo em que o seu nome aparece."} Não pedimos senha nem pagamento. Podemos explicar por aqui ou por telefone?</p>
      {enviada ? <p className="gravada"><Check size={17} aria-hidden />Contato registrado na ficha. Nenhuma mensagem foi enviada de verdade.</p> : <button type="button" onClick={() => { setEnviada(true); contatou(); }}>Simular envio</button>}</section>}
  </div>;
}
