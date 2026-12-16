/**
 * Consentimento e medição.
 *
 * 1. Tudo começa negado. O Tag Manager e o Pixel só são baixados depois do aceite.
 *    Os códigos deles ficam em src/lib/config.ts.
 * 2. Quem recusa não gera evento nenhum.
 * 3. Nenhum evento leva texto digitado, nome, e-mail, telefone ou documento.
 *
 * A lista completa de eventos está em docs/monitoramento.md.
 */

import { CONFIG as config } from "./config";

export type Escolha = { medicao: boolean; marketing: boolean };
const CHAVE = "orbo_cookies";
const VERSAO = 1;
/** Depois de um ano, a pergunta volta. */
const VALIDADE = 365 * 24 * 60 * 60 * 1000;

type Fbq = ((...a: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue: unknown[]; push?: unknown; loaded?: boolean; version?: string };
type Janela = Window & { dataLayer?: unknown[]; fbq?: Fbq; _fbq?: Fbq };
const camada = () => { const w = window as Janela; return (w.dataLayer ??= []); };
// O Google exige o objeto `arguments` aqui; uma lista comum é ignorada.
function gtag(..._: unknown[]) { camada().push(arguments); }

export function lerEscolha(): Escolha | null {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) ?? "null");
    if (!v || v.versao !== VERSAO || Date.now() - v.em > VALIDADE) return null;
    return { medicao: !!v.medicao, marketing: !!v.marketing };
  } catch { return null; }
}

let escolha: Escolha | null = null;
let carregado = false;
let pixelLigado = false;
const sinais = (e: Escolha | null) => ({
  analytics_storage: e?.medicao ? "granted" : "denied",
  ad_storage: e?.marketing ? "granted" : "denied",
  ad_user_data: e?.marketing ? "granted" : "denied",
  ad_personalization: e?.marketing ? "granted" : "denied",
});

function script(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function carregar() {
  if (!carregado && config.gtm && (escolha?.medicao || escolha?.marketing)) {
    carregado = true;
    camada().push({ "gtm.start": Date.now(), event: "gtm.js" });
    script(`https://www.googletagmanager.com/gtm.js?id=${config.gtm}`);
  }
  // O Pixel é ferramenta de anúncio: só liga com o aceite de "Anúncios".
  if (!pixelLigado && config.pixel && escolha?.marketing) {
    pixelLigado = true;
    const w = window as Janela;
    const f: Fbq = Object.assign((...a: unknown[]) => { f.callMethod ? f.callMethod(...a) : f.queue.push(a); }, { queue: [] as unknown[], loaded: true, version: "2.0" });
    f.push = f;
    w.fbq = w._fbq = f;
    // Sem a coleta automática, que leria textos de botões e campos da página.
    f("set", "autoConfig", false, config.pixel);
    f("init", config.pixel);
    f("track", "PageView");
    script("https://connect.facebook.net/en_US/fbevents.js");
  }
}

/** Os eventos que interessam aos anúncios, com os nomes que a Meta reconhece. */
function avisarPixel(evento: string, d: Dados) {
  if (!pixelLigado) return;
  const f = (window as Janela).fbq!;
  if (evento === "lead") f("track", "Lead", { content_category: d.lugar, content_name: d.produto ?? d.canal });
  else if (evento === "escolher_produto") f("track", "ViewContent", { content_name: d.produto, content_category: "produto" });
  else if (evento === "demo_completa") f("trackCustom", "DemoCompleta", { content_name: d.produto });
  else if (evento === "certificacao_teste") f("trackCustom", "TesteAiFirst");
}

function apagarCookies() {
  const partes = location.hostname.split(".");
  const dominios = ["", ...partes.map((_, i) => `; domain=.${partes.slice(i).join(".")}`)];
  for (const c of document.cookie.split(";")) {
    const nome = c.split("=")[0].trim();
    if (/^(_ga|_gid|_gat|_gcl|_fbp|_fbc|_clck|_clsk)/.test(nome)) dominios.forEach((d) => { document.cookie = `${nome}=; Max-Age=0; path=/${d}`; });
  }
}

export function decidir(nova: Escolha) {
  const antes = escolha;
  escolha = nova;
  try { localStorage.setItem(CHAVE, JSON.stringify({ ...nova, versao: VERSAO, em: Date.now() })); } catch { /* navegador sem armazenamento: vale só nesta visita */ }
  gtag("consent", "update", sinais(nova));
  const retirou = (antes?.medicao && !nova.medicao) || (antes?.marketing && !nova.marketing);
  if (retirou) {
    apagarCookies();
    // Só recarregando a página as ferramentas já abertas param de vez.
    if (carregado || pixelLigado) { location.reload(); return; }
  }
  camada().push({ event: "consentimento", medicao: nova.medicao, marketing: nova.marketing });
  carregar();
}

type Dados = Record<string, string | number | boolean>;
/** Registra um evento. Antes da escolha ele fica só na memória da página; após a recusa, nem isso. */
export function medir(evento: string, dados: Dados = {}) {
  if (typeof window === "undefined" || (escolha && !escolha.medicao && !escolha.marketing)) return;
  camada().push({ event: evento, ...dados });
  avisarPixel(evento, dados);
  if (import.meta.env.DEV) console.debug("[medição]", evento, dados);
}

const unicos = new Set<string>();
/** Igual a `medir`, mas uma vez só por visita. */
export function medirUmaVez(evento: string, dados: Dados = {}) {
  const id = evento + JSON.stringify(dados);
  if (unicos.has(id)) return;
  unicos.add(id);
  medir(evento, dados);
}

let iniciado = false;
/** Liga o que vale para a página inteira: seções vistas, rolagem, cliques de contato e erros. */
export function iniciarMedicao() {
  if (iniciado) return;
  iniciado = true;
  gtag("consent", "default", { ...sinais(null), functionality_storage: "granted", security_storage: "granted", wait_for_update: 500 });
  gtag("set", "ads_data_redaction", true);
  escolha = lerEscolha();
  if (escolha) { gtag("consent", "update", sinais(escolha)); camada().push({ event: "consentimento", medicao: escolha.medicao, marketing: escolha.marketing }); }
  carregar();

  const olho = new IntersectionObserver((itens) => itens.forEach((i) => {
    if (!i.isIntersecting) return;
    medirUmaVez("ver_secao", { secao: i.target.id });
    olho.unobserve(i.target);
  }), { rootMargin: "-45% 0px -45% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => olho.observe(s));

  addEventListener("scroll", () => {
    const total = document.documentElement.scrollHeight - innerHeight;
    if (total <= 0) return;
    const pct = (scrollY / total) * 100;
    for (const m of [25, 50, 75, 90]) if (pct >= m) medirUmaVez("rolagem", { porcentagem: m });
  }, { passive: true });

  document.addEventListener("click", (e) => {
    const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
    if (!a) return;
    const lugar = a.closest<HTMLElement>("[data-lugar]")?.dataset.lugar ?? a.closest("section[id]")?.id ?? "pagina";
    if (a.dataset.whats !== undefined) medir("lead", { canal: "whatsapp", lugar, ...JSON.parse(a.dataset.whats || "{}") });
    else if (a.protocol === "tel:") medir("lead", { canal: "telefone", lugar });
    else if (a.protocol === "mailto:") medir("lead", { canal: "email", lugar });
    else if (a.host !== location.host) medir("clique_saida", { destino: a.host, lugar });
    else if (a.hash && a.classList.contains("botao")) medir("clique_botao", { alvo: a.hash.slice(1), lugar });
  });

  addEventListener("error", (e) => { if (e.filename?.startsWith(location.origin)) medirUmaVez("erro_site", { arquivo: e.filename.split("/").pop()!.split("?")[0], linha: e.lineno }); });
}
