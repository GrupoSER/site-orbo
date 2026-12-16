import { ArrowLeft } from "lucide-react";
import { Logo } from "../lib/pecas";
import { CONTATO } from "../lib/produtos";
import { BotaoPreferencias, Cookies } from "./Cookies";
import { Rodape } from "./Empresa";

const DPO = "christian.barros@ogruposer.com.br";

export function Privacidade() {
  return (
    <>
      <header className="topo"><div className="faixa"><a href="/" className="topo-logo" aria-label="Órbo, início"><Logo /></a><a className="botao botao-vidro topo-voltar" href="/"><ArrowLeft size={17} aria-hidden />Voltar ao site</a></div></header>
      <main className="legal">
        <h1>Privacidade e cookies</h1>
        <p className="legal-data">Última atualização: 16 de dezembro de 2026</p>
        <p className="legal-resumo">Em poucas palavras: você usa este site e as demonstrações sem se identificar. Só medimos a visita se você aceitar, e não vendemos dados.</p>

        <h2>1. Quem cuida dos seus dados</h2>
        <p>A responsável por este site é a {CONTATO.razao}, CNPJ {CONTATO.cnpj}, empresa do Grupo SER. O atendimento é 100% online.</p>
        <p>O encarregado pelo tratamento de dados (DPO) responde pelo e-mail <a href={`mailto:${DPO}`}>{DPO}</a>.</p>

        <h2>2. O que vale para cada caso</h2>
        <ul>
          <li><strong>Este site:</strong> vale esta página.</li>
          <li><strong>InfoJudiciais, LiveSpeak e Office Room:</strong> cada produto tem a própria política, publicada no site dele.</li>
          <li><strong>Sistemas usados por empresas clientes:</strong> a empresa decide quais dados entram, para que servem e por quanto tempo ficam. A Órbo cuida deles conforme as instruções dela. Se os seus dados estão num desses sistemas, fale primeiro com a empresa.</li>
        </ul>

        <h2>3. As demonstrações</h2>
        <ul>
          <li>As pessoas, empresas, documentos e números das demonstrações são inventados.</li>
          <li>O que você digita nelas fica só no seu navegador e some quando você fecha ou recarrega a página.</li>
          <li>A câmera do LiveSpeak só liga se você clicar e permitir. A imagem aparece só na sua tela: não é enviada nem gravada.</li>
          <li>O microfone da demonstração é simulado e não escuta nada.</li>
        </ul>

        <h2>4. Que dados tratamos e para quê</h2>
        <div className="legal-tabela"><table>
          <thead><tr><th>Dado</th><th>Para quê</th><th>Base na LGPD</th></tr></thead>
          <tbody>
            <tr><td>Dados técnicos da visita, como endereço IP e tipo de navegador, recebidos pelo serviço de hospedagem</td><td>Entregar o site e proteger contra abuso</td><td>Legítimo interesse</td></tr>
            <tr><td>Páginas e seções vistas, demonstrações usadas e cliques</td><td>Entender o que funciona e melhorar o site</td><td>Consentimento</td></tr>
            <tr><td>De qual anúncio ou link a visita veio</td><td>Medir os nossos anúncios</td><td>Consentimento</td></tr>
            <tr><td>O que você nos conta por WhatsApp, telefone ou e-mail</td><td>Responder e preparar uma proposta</td><td>Procedimentos anteriores a um contrato, a seu pedido</td></tr>
          </tbody>
        </table></div>
        <p>Os botões de WhatsApp abrem a conversa com um texto pronto, que pode incluir o resultado do teste AI First ou o sistema que você montou. Nada é enviado antes de você tocar em enviar, e dá para apagar o texto.</p>

        <h2 id="cookies">5. Cookies</h2>
        <p>Cookies são pequenos arquivos que um site guarda no navegador. Aqui, os opcionais começam desligados e só funcionam se você aceitar.</p>
        <div className="legal-tabela"><table>
          <thead><tr><th>Tipo</th><th>O que faz</th><th>Quando funciona</th></tr></thead>
          <tbody>
            <tr><td>Necessário</td><td>Guarda a sua escolha sobre cookies, por um ano, no próprio navegador</td><td>Sempre</td></tr>
            <tr><td>Medição</td><td>Conta visitas e mostra o uso das demonstrações, com o Google Tag Manager e o Google Analytics</td><td>Só com o seu aceite</td></tr>
            <tr><td>Anúncios</td><td>Mostra de qual anúncio a visita veio, com ferramentas do Google e da Meta</td><td>Só com o seu aceite</td></tr>
          </tbody>
        </table></div>
        <p>Você pode mudar de ideia quando quiser. Ao recusar depois de ter aceitado, apagamos os cookies de medição que o site consegue apagar.</p>
        <p className="legal-botao"><BotaoPreferencias /></p>
        <p>Os eventos de medição nunca levam o texto que você digita, nem nome, e-mail, telefone ou documento.</p>

        <h2>6. Com quem compartilhamos</h2>
        <ul>
          <li><strong>Hospedagem:</strong> a empresa que mantém o site no ar.</li>
          <li><strong>Google e Meta:</strong> só se você aceitar os cookies de medição ou de anúncios.</li>
          <li><strong>WhatsApp:</strong> quando você escolhe falar com a gente por lá.</li>
          <li><strong>Autoridades:</strong> quando a lei ou uma ordem judicial exigir.</li>
        </ul>
        <p>Algumas dessas empresas guardam dados fora do Brasil, com as proteções que a LGPD exige. Não vendemos dados pessoais.</p>

        <h2>7. Por quanto tempo guardamos</h2>
        <p>Guardamos as conversas enquanto durar o contato ou o contrato e, depois, pelo prazo que a lei exigir ou que for necessário para a nossa defesa. Passado esse prazo, os dados são apagados ou deixam de identificar você.</p>

        <h2>8. Como protegemos</h2>
        <p>Usamos conexão criptografada e limitamos o acesso às pessoas que precisam dos dados para trabalhar. Nenhum sistema é totalmente imune a falhas. Se houver um incidente com risco relevante para você, avisamos você e a Autoridade Nacional de Proteção de Dados (ANPD).</p>

        <h2>9. Crianças e adolescentes</h2>
        <p>Este site é voltado a empresas e profissionais. Não coletamos de propósito dados de crianças ou adolescentes.</p>

        <h2>10. Os seus direitos</h2>
        <p>Pela LGPD, você pode:</p>
        <ul>
          <li>saber se tratamos os seus dados e pedir uma cópia;</li>
          <li>corrigir o que estiver errado ou desatualizado;</li>
          <li>pedir para apagar, bloquear ou tornar anônimo o que for desnecessário;</li>
          <li>levar os seus dados para outro serviço;</li>
          <li>saber com quem os compartilhamos;</li>
          <li>retirar o consentimento ou se opor a um uso;</li>
          <li>reclamar na ANPD.</li>
        </ul>
        <p>Escreva para <a href={`mailto:${DPO}`}>{DPO}</a>. Podemos pedir uma confirmação de identidade antes de responder, para proteger você.</p>

        <h2>11. Mudanças nesta página</h2>
        <p>Quando algo mudar, atualizamos a data no topo. Se a mudança afetar os cookies, perguntamos de novo a sua escolha.</p>
      </main>
      <Rodape />
      <Cookies />
    </>
  );
}
