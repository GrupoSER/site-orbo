import { useEffect, useRef, useState } from "react";
import { decidir, iniciarMedicao, lerEscolha, type Escolha } from "../lib/medicao";

const ABRIR = "orbo:cookies";
export const BotaoPreferencias = () => <button type="button" onClick={() => dispatchEvent(new Event(ABRIR))}>Preferências de cookies</button>;

/** Aviso de cookies. Aceitar e recusar têm o mesmo peso; nada opcional vem ligado. */
export function Cookies() {
  const [aberto, setAberto] = useState(false);
  const [detalhe, setDetalhe] = useState(false);
  const [e, setE] = useState<Escolha>({ medicao: false, marketing: false });
  const caixa = useRef<HTMLElement>(null);

  useEffect(() => {
    iniciarMedicao();
    const atual = lerEscolha();
    if (!atual) setAberto(true);
    const reabrir = () => { setE(lerEscolha() ?? { medicao: false, marketing: false }); setDetalhe(true); setAberto(true); setTimeout(() => caixa.current?.focus()); };
    addEventListener(ABRIR, reabrir);
    return () => removeEventListener(ABRIR, reabrir);
  }, []);

  if (!aberto) return null;
  const fechar = (nova: Escolha) => { decidir(nova); setAberto(false); setDetalhe(false); };

  return (
    <aside className="cookies" role="region" aria-label="Aviso de cookies" tabIndex={-1} ref={caixa}>
      <p>Usamos cookies para saber o que funciona no site e medir os nossos anúncios. Só ligamos se você aceitar. <a href="/privacidade.html#cookies">Saiba mais</a></p>
      {detalhe && <div className="cookies-lista">
        <label><input type="checkbox" checked disabled /><span><strong>Necessário</strong>Guarda só esta escolha, no seu navegador.</span></label>
        <label><input type="checkbox" checked={e.medicao} onChange={() => setE({ ...e, medicao: !e.medicao })} /><span><strong>Medição</strong>Conta visitas e mostra quais demonstrações são usadas.</span></label>
        <label><input type="checkbox" checked={e.marketing} onChange={() => setE({ ...e, marketing: !e.marketing })} /><span><strong>Anúncios</strong>Mostra de qual anúncio a visita veio.</span></label>
      </div>}
      <div className="cookies-botoes">
        <button type="button" className="botao botao-claro" onClick={() => fechar({ medicao: true, marketing: true })}>Aceitar</button>
        <button type="button" className="botao botao-claro" onClick={() => fechar({ medicao: false, marketing: false })}>Recusar</button>
        {detalhe ? <button type="button" className="botao botao-vidro" onClick={() => fechar(e)}>Salvar escolha</button> : <button type="button" className="botao botao-vidro" aria-expanded={detalhe} onClick={() => setDetalhe(true)}>Escolher</button>}
      </div>
    </aside>
  );
}
