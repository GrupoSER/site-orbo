import { useCallback, useState } from "react";
import { medir, medirUmaVez } from "./lib/medicao";
import { calar } from "./lib/voz";
import type { ProdutoId } from "./lib/produtos";
import { Abertura } from "./pagina/Abertura";
import { AiFirst } from "./pagina/AiFirst";
import { Cookies } from "./pagina/Cookies";
import { Contato, Empresa, Rodape } from "./pagina/Empresa";
import { Playground } from "./pagina/Playground";
import { Publicacoes } from "./pagina/Publicacoes";
import { SobMedida } from "./pagina/SobMedida";
import { Topo } from "./pagina/Topo";

export type Feitos = Partial<Record<ProdutoId, string[]>>;

export function App() {
  const [atual, setAtual] = useState<ProdutoId>("orboai");
  const [modo, setModo] = useState<string>();
  const [rodada, setRodada] = useState(0);
  const [feitos, setFeitos] = useState<Feitos>({});

  /** Troca a demonstração aberta. `rolar` leva a pessoa até ela. */
  const abrir = useCallback((id: ProdutoId, novoModo?: string, rolar = false, origem = "demonstracao") => {
    calar();
    medir("escolher_produto", { produto: id, origem });
    setAtual(id);
    setModo(novoModo);
    setRodada((r) => r + 1);
    if (rolar) document.getElementById("demonstracao")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const feito = useCallback((id: ProdutoId, tarefa: string) => {
    medirUmaVez("demo_tarefa", { produto: id, tarefa });
    setFeitos((f) => (f[id]?.includes(tarefa) ? f : { ...f, [id]: [...(f[id] ?? []), tarefa] }));
  }, []);

  return (
    <>
      <a className="pular" href="#playground">Ir para as demonstrações</a>
      <Topo abrir={abrir} />
      <main>
        <Abertura abrir={abrir} />
        <Playground atual={atual} modo={modo} rodada={rodada} feitos={feitos} abrir={abrir} feito={feito} />
        <AiFirst />
        <SobMedida />
        <Publicacoes />
        <Empresa />
        <Contato />
      </main>
      <Rodape />
      <Cookies />
    </>
  );
}
