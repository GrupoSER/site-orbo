import "@fontsource-variable/onest/wght.css";
import "./base.css";
import "./demos.css";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./App";
import { FALAS } from "./lib/falas";
import { registrarFalas } from "./lib/voz";

if (import.meta.env.DEV) registrarFalas(FALAS);

const raiz = document.getElementById("raiz")!;
if (raiz.firstElementChild) hydrateRoot(raiz, <App />);
else createRoot(raiz).render(<App />);
