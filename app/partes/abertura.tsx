import type { ReactNode } from "react";
import { Fluxo } from "../fluxo";
import { paginas } from "./paginas";

/** Primeira tela das páginas internas. sem: semente do óleo, para cada página ter a sua mancha. */
export function Abertura({ n, rotulo, titulo, children, sem }: { n: string; rotulo: string; titulo: ReactNode; children?: ReactNode; sem: number }) {
  return (
    <section className="hero pagina">
      <img className="poca poca-topo" data-oleo="topo" data-sem={sem} src="/v2/img/poca-hero-topo.webp" alt="" width="900" height="720" />
      <Fluxo>
        <div className="conteudo">
          <div className="rotulo">{n} / {rotulo}</div>
          <h1 className="chamada">{titulo}</h1>
          {children}
        </div>
      </Fluxo>
      <div className="rotulo contador" aria-hidden="true">{n} — {paginas[paginas.length - 1].n}</div>
    </section>
  );
}
