import type { Metadata } from "next";
import Link from "next/link";
import { Casca } from "./partes/casca";
import { CONTATO } from "./partes/paginas";

export const metadata: Metadata = { title: "Página não encontrada | Temura", description: null, alternates: { canonical: null } };

export default function NaoEncontrada() {
  return (
    <Casca>
      <section className="hero pagina perdida">
        <img className="poca poca-topo" data-oleo="topo" data-sem="83" src="/v2/img/poca-hero-topo.webp" alt="" width="900" height="720" />
        <div className="conteudo">
          <div className="numero" aria-hidden="true">404</div>
          <h1 className="chamada">Página não encontrada.</h1>
          <p>O endereço que você abriu não existe ou mudou de lugar.</p>
          <div className="escolhas">
            <Link className="botao" href="/">Voltar ao início <span className="seta" aria-hidden="true">↗&#xFE0E;</span></Link>
            <Link className="botao vazado" href={CONTATO}>Falar com a Temura <span className="seta" aria-hidden="true">↗&#xFE0E;</span></Link>
          </div>
        </div>
      </section>
    </Casca>
  );
}
