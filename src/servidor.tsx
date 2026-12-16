import { renderToString } from "react-dom/server";
import { App } from "./App";
import { Privacidade } from "./pagina/Privacidade";

/** Cada arquivo HTML do site e o conteúdo que vai dentro dele. */
export const paginas: Record<string, () => string> = {
  "index.html": () => renderToString(<App />),
  "privacidade.html": () => renderToString(<Privacidade />),
};
