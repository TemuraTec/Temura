import { Esqueleto } from "./esqueleto";
import Link from "next/link";
import type { ReactNode } from "react";
import { Fluxo } from "../fluxo";

/** Projeto real em destaque, no formato largo do cartão de Projetos. */
export function ProjetoVitoria({ children }: { children: ReactNode }) {
  return (
    <section className="secao destaque-projeto">
      <Fluxo>
        <article className="projeto-largo vidro">
          <span className="tela"><Esqueleto /><img src="/v2/img/projetos/vitoria-madureira.webp" alt="" width="800" height="500" loading="lazy" decoding="async" /></span>
          <div>
            <span className="selos"><span className="selo">Modelo Institucional</span><span className="selo no-ar">No ar</span></span>
            {children}
            <Link className="botao" href="/projetos">Ver o projeto <span className="seta" aria-hidden="true">↗&#xFE0E;</span></Link>
          </div>
        </article>
      </Fluxo>
    </section>
  );
}
