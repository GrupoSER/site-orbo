// Cuida dos áudios fixos do site. As falas moram em src/lib/falas.ts e cada uma
// tem um arquivo em public/audio, com nome calculado pela pessoa e pelo texto.
//
//   npm run falas              refaz src/lib/audios.ts e mostra o que falta gravar
//   npm run falas -- --json    mostra todas as falas com o nome do arquivo
import { createHash } from "node:crypto";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { createServer } from "vite";

const pasta = new URL("../public/audio/", import.meta.url);
const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error", cacheDir: "node_modules/.vite-scripts", optimizeDeps: { noDiscovery: true } });
let falas;
try {
  falas = (await vite.ssrLoadModule("/src/lib/falas.ts")).FALAS;
} finally {
  await vite.close();
}
const unicas = [...new Map(falas.map((f) => [f.join("|"), f])).values()]
  .map(([pessoa, texto]) => ({ pessoa, texto, arquivo: `${pessoa}-${createHash("sha1").update(texto).digest("hex").slice(0, 10)}.mp3` }));

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(unicas));
} else {
  await mkdir(pasta, { recursive: true });
  const tem = new Set(await readdir(pasta));
  const prontas = unicas.filter((f) => tem.has(f.arquivo));
  const linhas = prontas.map((f) => `  ${JSON.stringify(`${f.pessoa}|${f.texto}`)}: "/audio/${f.arquivo}",`);
  await writeFile(new URL("../src/lib/audios.ts", import.meta.url), `// Gerado por \`npm run falas\`. Não edite à mão.\nexport const AUDIOS: Record<string, string> = {${linhas.length ? `\n${linhas.join("\n")}\n` : ""}};\n`);
  const usados = new Set(unicas.map((f) => f.arquivo));
  console.log(`${prontas.length} de ${unicas.length} falas com áudio.`);
  unicas.filter((f) => !tem.has(f.arquivo)).forEach((f) => console.log(`  falta   ${f.arquivo}  ${f.texto}`));
  [...tem].filter((a) => !usados.has(a)).forEach((a) => console.log(`  sem uso ${a}`));
}
