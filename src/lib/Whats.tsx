import type { ReactNode } from "react";
import { CONTATO } from "./produtos";

/**
 * Link para o WhatsApp da Órbo.
 *
 * O texto da conversa pode ter algo que a pessoa digitou. Por isso ele não fica
 * no `href`, que as ferramentas de medição costumam gravar: entra só no clique.
 */
export function Whats({ texto, className, dados, children }: { texto: string; className?: string; dados?: Record<string, string | number>; children: ReactNode }) {
  const base = `https://wa.me/${CONTATO.whatsapp}`;
  return (
    <a className={className} href={base} target="_blank" rel="noreferrer" data-whats={dados ? JSON.stringify(dados) : ""}
      onClick={(e) => { e.preventDefault(); window.open(`${base}?text=${encodeURIComponent(texto)}`, "_blank", "noopener,noreferrer"); }}>
      {children}
    </a>
  );
}

export const OI = "Oi! Vim pelo site da Órbo e quero conversar.";
