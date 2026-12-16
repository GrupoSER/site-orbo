// Grava o HTML de cada página dentro dos arquivos finais, para buscadores e
// prévias de link lerem o texto sem depender de JavaScript.
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "vite";

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error", cacheDir: "node_modules/.vite-scripts", optimizeDeps: { noDiscovery: true } });
try {
  const { paginas } = await vite.ssrLoadModule("/src/servidor.tsx");
  for (const [nome, html] of Object.entries(paginas)) {
    const arquivo = new URL(`../dist/${nome}`, import.meta.url);
    const pagina = await readFile(arquivo, "utf8");
    if (!pagina.includes("<!--app-->")) throw new Error(`Marcador <!--app--> não encontrado em dist/${nome}`);
    await writeFile(arquivo, pagina.replace("<!--app-->", () => html()));
    console.log(`HTML gravado em dist/${nome}`);
  }
} finally {
  await vite.close();
}
