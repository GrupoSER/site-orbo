import "@fontsource-variable/onest/wght.css";
import "./base.css";
import { createRoot, hydrateRoot } from "react-dom/client";
import { Privacidade } from "./pagina/Privacidade";

const raiz = document.getElementById("raiz")!;
if (raiz.firstElementChild) hydrateRoot(raiz, <Privacidade />);
else createRoot(raiz).render(<Privacidade />);
