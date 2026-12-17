export type ProdutoId = "orboai" | "livespeak" | "officeroom" | "localiza" | "infojudiciais";

export type Produto = {
  id: ProdutoId;
  nome: string;
  /** O que é, em poucas palavras. */
  oque: string;
  frase: string;
  icone: string;
  /** Produto que leva o logo da Órbo: o complemento escrito junto dele. */
  orbo?: string;
  site?: { url: string; rotulo: string };
  tarefas: { id: string; texto: string }[];
};

export const PRODUTOS: Produto[] = [
  {
    id: "orboai",
    nome: "Órbo AI",
    oque: "Sistema jurídico AI First",
    frase: "O escritório inteiro numa conversa. A Órbita lê publicações e andamentos, avisa de processos novos, encontra oportunidades na carteira e prepara o trabalho. Quem decide é você.",
    icone: "/img/orbo.svg",
    orbo: "AI",
    tarefas: [
      { id: "oportunidades", texto: "Mande varrer a carteira atrás de oportunidades" },
      { id: "publicacao", texto: "Transforme uma publicação em tarefas" },
      { id: "projecao", texto: "Percorra um caminho da projeção" },
    ],
  },
  {
    id: "livespeak",
    nome: "LiveSpeak",
    oque: "Reuniões que saem documentadas",
    frase: "Entre numa reunião em andamento. Enquanto as pessoas falam, o assistente anota decisões, tarefas e riscos. No fim, a ata está pronta.",
    icone: "/img/livespeak.png",
    site: { url: "https://livespeak.com.br", rotulo: "livespeak.com.br" },
    tarefas: [
      { id: "entrar", texto: "Entre na reunião" },
      { id: "participar", texto: "Vote e assuma uma tarefa" },
      { id: "ata", texto: "Encerre e leia a ata" },
    ],
  },
  {
    id: "officeroom",
    nome: "Office Room",
    oque: "Escritório digital para equipes",
    frase: "Veja quem está por perto, clique numa sala e entre na conversa. De casa ou da empresa, todo mundo no mesmo lugar.",
    icone: "/img/office-room.png",
    site: { url: "https://officeroom.com.br", rotulo: "officeroom.com.br" },
    tarefas: [
      { id: "sala", texto: "Entre numa sala com gente" },
      { id: "chamar", texto: "Chame um colega para uma sala vazia" },
      { id: "agente", texto: "Converse com a Paula, agente de IA" },
    ],
  },
  {
    id: "localiza",
    nome: "Órbo Localiza",
    oque: "Localização de pessoas e herdeiros",
    frase: "Comece por um número de processo ou um CPF. O Localiza encontra as partes, os contatos e, quando a pessoa faleceu, os possíveis herdeiros.",
    icone: "/img/localiza.svg",
    site: { url: "https://localiza.orbo.com.br/", rotulo: "localiza.orbo.com.br" },
    tarefas: [
      { id: "consultar", texto: "Clique em Consultar" },
      { id: "herdeiros", texto: "Abra quem faleceu e veja os herdeiros" },
      { id: "contato", texto: "Prepare um primeiro contato" },
    ],
  },
  {
    id: "infojudiciais",
    nome: "InfoJudiciais",
    oque: "Processo explicado no WhatsApp",
    frase: "O tribunal publica em juridiquês. A Ana avisa no WhatsApp e explica em português simples, por texto ou por áudio.",
    icone: "/img/infojudiciais.svg",
    site: { url: "https://infojudiciais.com.br", rotulo: "infojudiciais.com.br" },
    tarefas: [
      { id: "aviso", texto: "Receba uma movimentação" },
      { id: "ouvir", texto: "Ouça a Ana explicar" },
      { id: "perguntar", texto: "Tire uma dúvida com ela" },
    ],
  },
];

export const produto = (id: ProdutoId) => PRODUTOS.find((p) => p.id === id)!;

export type PropsDemo = {
  feito: (tarefa: string) => void;
  abrir: (id: ProdutoId, modo?: string) => void;
  modo?: string;
};

/** Contato comercial publicado no site atual. */
export const CONTATO = {
  whatsapp: "555132852000",
  whatsappTexto: "(51) 3285-2000",
  telefone: "(51) 99651-7270",
  email: "contato@orbo.com.br",
  razao: "Orbo Gestão e Tecnologia Ltda.",
  cnpj: "30.701.208/0001-07",
};
