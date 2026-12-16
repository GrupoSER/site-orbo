import { BarChart3, Bot, CalendarClock, Check, FileText, MapPin, MessageCircle, Plug, Users, Wallet, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { medir, medirUmaVez } from "../lib/medicao";
import { Whats } from "../lib/Whats";

type Area = { id: string; nome: string; sistema: string; registro: string; linhas: [string, string][]; numeros: [string, string][]; pergunta: string; resposta: string };

const AREAS: Area[] = [
  { id: "juridico", nome: "Jurídico", sistema: "Controladoria 360", registro: "Processos", linhas: [["Recurso da Metalúrgica Horizonte", "vence sexta"], ["Acordo da Rede Bom Grão", "aguarda cliente"], ["Perícia da Transportes Araucária", "marcada"]], numeros: [["Processos ativos", "412"], ["Prazos na semana", "9"]], pergunta: "O que vence até sexta?", resposta: "Três prazos. O mais urgente é o recurso da Horizonte." },
  { id: "saude", nome: "Saúde", sistema: "Clínica Integrada", registro: "Atendimentos", linhas: [["Retorno de cardiologia, 14h", "confirmado"], ["Primeira consulta, 14h40", "na recepção"], ["Exame de imagem, 15h20", "falta o pedido"]], numeros: [["Consultas hoje", "38"], ["Faltas evitadas no mês", "21"]], pergunta: "Quem ainda não confirmou amanhã?", resposta: "Quatro pacientes. Posso mandar o lembrete agora?" },
  { id: "comercial", nome: "Comercial", sistema: "Central de Vendas", registro: "Propostas", linhas: [["Proposta da Padaria Aurora", "lida ontem"], ["Renovação da Construtora Pilar", "em negociação"], ["Novo contato: Studio Maré", "sem resposta"]], numeros: [["Propostas abertas", "27"], ["Fechadas no mês", "11"]], pergunta: "Com quem eu falo primeiro hoje?", resposta: "Com a Padaria Aurora. Abriram a proposta duas vezes ontem." },
  { id: "campo", nome: "Operação em campo", sistema: "Ordens na Rua", registro: "Ordens de serviço", linhas: [["Instalação na Zona Sul", "equipe a caminho"], ["Manutenção do elevador 3", "em execução"], ["Vistoria no galpão", "falta a foto"]], numeros: [["Ordens de hoje", "16"], ["No prazo", "14"]], pergunta: "Qual equipe está mais perto do galpão?", resposta: "A equipe 2, a doze minutos. Quer mandar a ordem?" },
  { id: "financeiro", nome: "Financeiro", sistema: "Caixa Claro", registro: "Contas a receber", linhas: [["Mensalidade da Escola Trilhas", "paga"], ["Parcela 3 da Oficina do Vale", "vence amanhã"], ["Serviço da Gráfica Ponto", "atrasada"]], numeros: [["A receber na semana", "R$ 48.200"], ["Conciliado", "96%"]], pergunta: "Quem está atrasado há mais tempo?", resposta: "A Gráfica Ponto, há doze dias. A cobrança está pronta para revisão." },
];

type PecaId = "painel" | "prazos" | "agente" | "whatsapp" | "documentos" | "pessoas" | "financeiro" | "mapa" | "integracoes";
const PECAS: { id: PecaId; nome: string; icone: LucideIcon }[] = [
  { id: "painel", nome: "Indicadores", icone: BarChart3 }, { id: "prazos", nome: "Prazos e agenda", icone: CalendarClock },
  { id: "agente", nome: "Agente de IA", icone: Bot }, { id: "whatsapp", nome: "WhatsApp", icone: MessageCircle },
  { id: "documentos", nome: "Documentos", icone: FileText }, { id: "pessoas", nome: "Equipe e acessos", icone: Users },
  { id: "financeiro", nome: "Cobrança", icone: Wallet }, { id: "mapa", nome: "Mapa", icone: MapPin },
  { id: "integracoes", nome: "Integrações", icone: Plug },
];

function Bloco({ id, a }: { id: PecaId; a: Area }) {
  const peca = PECAS.find((p) => p.id === id)!;
  const corpo = {
    painel: <div className="sm-numeros">{a.numeros.map(([n, v]) => <p key={n}><strong>{v}</strong>{n}</p>)}</div>,
    prazos: <div className="sm-semana">{["S", "T", "Q", "Q", "S"].map((d, i) => <span key={i}>{d}<i style={{ height: [18, 34, 12, 26, 42][i] }} /></span>)}</div>,
    agente: <div className="sm-fala"><p>{a.pergunta}</p><p>{a.resposta}</p></div>,
    whatsapp: <div className="sm-zap"><p>Oi! Aqui é do {a.sistema}. Temos uma novidade para você.</p><small>enviada às 9h12</small></div>,
    documentos: <ul className="sm-docs"><li>Contrato assinado.pdf</li><li>Relatório do mês.xlsx</li></ul>,
    pessoas: <div className="sm-gente">{["AM", "RS", "JT", "LP"].map((x) => <span key={x}>{x}</span>)}<small>4 pessoas, 2 níveis de acesso</small></div>,
    financeiro: <div className="sm-barra"><i style={{ width: "72%" }} /><small>72% recebido no mês</small></div>,
    mapa: <svg viewBox="0 0 200 70" className="sm-mapa" aria-hidden><path d="M0 50 60 22l50 24 90-34M40 70 75 0M130 70l14-70" /><circle cx="60" cy="22" r="6" /><circle cx="144" cy="30" r="6" /></svg>,
    integracoes: <ul className="sm-docs"><li>ERP da empresa: conectado</li><li>Planilha antiga: importada</li></ul>,
  }[id];
  return <section className="sm-bloco surge"><h4><peca.icone size={15} aria-hidden />{peca.nome}</h4>{corpo}</section>;
}

export function SobMedida() {
  const [area, setArea] = useState(AREAS[0]);
  const [nome, setNome] = useState("");
  const [pecas, setPecas] = useState<PecaId[]>(["painel", "prazos", "agente"]);
  const trocar = (id: PecaId) => { medirUmaVez("sob_medida_inicio"); setPecas((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])); };
  const titulo = nome.trim() || area.sistema;
  const mensagem = `Oi! Montei um sistema no site da Órbo e quero conversar sobre ele.\n\nNome: ${titulo}\nÁrea: ${area.nome}\nPeças: ${pecas.map((id) => PECAS.find((p) => p.id === id)!.nome).join(", ") || "ainda vou definir"}`;

  return (
    <section id="sob-medida" className="sobmedida" aria-labelledby="t-sm" onChange={() => medirUmaVez("sob_medida_inicio")}>
      <div className="faixa">
        <h2 id="t-sm">Não achou o que precisa? Monte o seu.</h2>
        <p className="lide">Escolha a área, ligue as peças e veja o sistema tomar forma. Nosso papel é ouvir, entender, explorar e, aí sim, construir sob medida.</p>
        <div className="sm-grade">
          <div className="sm-controles">
            <fieldset><legend>Área da empresa</legend><div className="chips">{AREAS.map((a) => <button key={a.id} type="button" aria-pressed={a.id === area.id} onClick={() => { medirUmaVez("sob_medida_inicio"); medir("sob_medida_area", { area: a.id }); setArea(a); }}>{a.nome}</button>)}</div></fieldset>
            <fieldset><legend>Peças do sistema</legend><div className="chips">{PECAS.map((p) => <button key={p.id} type="button" aria-pressed={pecas.includes(p.id)} onClick={() => trocar(p.id)}>{pecas.includes(p.id) ? <Check size={15} aria-hidden /> : <p.icone size={15} aria-hidden />}{p.nome}</button>)}</div></fieldset>
            <label htmlFor="sm-nome">Nome do sistema<input id="sm-nome" maxLength={32} placeholder={area.sistema} value={nome} onChange={(e) => setNome(e.target.value)} /></label>
            <Whats className="botao botao-luz" dados={{ area: area.id, pecas: pecas.join(",") }} texto={mensagem}>Levar este desenho para o WhatsApp</Whats>
          </div>
          <div className="sm-janela" aria-live="polite">
            <header><i aria-hidden /><strong>{titulo}</strong><span>simulação</span></header>
            <div className="sm-corpo">
              <section className="sm-bloco sm-largo"><h4>{area.registro}</h4><ul className="sm-linhas">{area.linhas.map(([t, s]) => <li key={t}>{t}<span>{s}</span></li>)}</ul></section>
              {pecas.map((id) => <Bloco key={id} id={id} a={area} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
