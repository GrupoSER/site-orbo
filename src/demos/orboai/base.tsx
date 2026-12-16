import { Check } from "lucide-react";
import type { ReactNode } from "react";
import type { PropsDemo } from "../../lib/produtos";

export type Coluna = "A fazer" | "Fazendo" | "Feito";
export type Atividade = { id: number; titulo: string; quem: string; prazo: string; origem: string; coluna: Coluna; nova?: boolean };
export type NovaAtividade = Omit<Atividade, "id" | "coluna" | "nova">;
export type Tela = "orbita" | "oportunidades" | "publicacoes" | "andamentos" | "novos" | "teses" | "projecao" | "atividades";
export type Ctx = { criar: (a: NovaAtividade | NovaAtividade[]) => void; ir: (t: Tela) => void; feito: PropsDemo["feito"] };

export const Titulo = ({ t, children, extra }: { t: string; children: ReactNode; extra?: ReactNode }) => (
  <header className="oa-titulo"><div><h4>{t}</h4><p>{children}</p></div>{extra}</header>
);

export const Gravada = ({ ver, texto = "Tarefa criada." }: { ver: () => void; texto?: string }) => (
  <p className="gravada"><Check size={17} aria-hidden />{texto} <button type="button" onClick={ver}>Ver em Atividades</button></p>
);

export const Pensando = ({ children }: { children: ReactNode }) => (
  <p className="pensando" role="status"><img src="/img/orbo-o.svg" alt="" width={22} height={22} />{children}</p>
);
