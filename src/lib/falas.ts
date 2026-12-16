import { FALAS_INFOJUDICIAIS } from "../demos/InfoJudiciais";
import { FALAS_LIVESPEAK } from "../demos/LiveSpeak";
import { FALAS_OFFICEROOM } from "../demos/OfficeRoom";
import { FALAS_ENTRADAS } from "../demos/orboai/Entradas";
import { FALAS_NOVOS } from "../demos/orboai/Novos";
import { FALAS_OPORTUNIDADES } from "../demos/orboai/Oportunidades";
import { FALAS_ORBITA } from "../demos/orboai/Orbita";
import { FALAS_PROJECAO } from "../demos/orboai/Projecao";
import { FALAS_TESES } from "../demos/orboai/Teses";
import { FALAS_AIFIRST } from "../pagina/AiFirst";
import type { Fala } from "./voz";

/** Tudo o que o site fala. É esta lista que vira áudio: nada é falado fora dela. */
export const FALAS: readonly Fala[] = [
  ...FALAS_AIFIRST, ...FALAS_ORBITA, ...FALAS_OPORTUNIDADES, ...FALAS_ENTRADAS, ...FALAS_NOVOS, ...FALAS_TESES, ...FALAS_PROJECAO,
  ...FALAS_LIVESPEAK, ...FALAS_OFFICEROOM, ...FALAS_INFOJUDICIAIS,
];
