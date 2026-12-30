import Link from "next/link";
import { Fluxo } from "../fluxo";
import { paginas } from "../partes/paginas";

export default function Inicio() {
  return (
    <Fluxo>
      <section className="hero">
        <img className="poca poca-topo" data-oleo="topo" data-sem="11" src="/v2/img/poca-hero-topo.webp" alt="" width="900" height="720" />
        <img className="poca poca-base" data-oleo="base" data-sem="47" src="/v2/img/poca-hero-base.webp" alt="" width="1600" height="520" />
        <div className="conteudo">
          <h1 className="rotulo">Sites e tráfego pago para clínicas e profissionais de saúde</h1>
          <div className="chamada"><span className="verso">Que os horários</span> <span className="verso">livres na sua agenda</span> <span className="verso">sejam uma escolha,</span> <span className="verso">não uma necessidade.</span></div>
          <p>Criamos sites e campanhas para atrair novos pacientes, enquanto você <br className="quebra" />se dedica ao que faz de melhor: transformar vidas.</p>
          <div className="escolhas">
            <Link className="botao" href="/criacao-de-sites-para-clinicas">Preciso de um site <span className="seta" aria-hidden="true">↗&#xFE0E;</span></Link>
            <Link className="botao vazado" href="/trafego-pago-para-clinicas">Quero trazer pacientes <span className="seta" aria-hidden="true">↗&#xFE0E;</span></Link>
          </div>
        </div>
        <div className="rotulo contador" aria-hidden="true">01 — 06</div>
      </section>

      <section className="secao" id="servicos">
        <div className="conteudo">
          <div className="rotulo">O que fazemos</div>
          <h2 style={{ marginTop: 24 }}>Da primeira busca à primeira&nbsp;consulta.</h2>
          <div className="duo">
            <p className="abre">Atrair novos pacientes exige mais do que estar presente na internet. É preciso ser encontrado, transmitir confiança e facilitar o agendamento.</p>
            <p className="abre">Nossas soluções foram pensadas para atuar nessa jornada.</p>
          </div>
          <ul className="indice">
            {paginas.slice(1, 5).map((p) => (
              <li key={p.href}>
                <Link href={p.href}>
                  <span className="rotulo">{p.n}</span>
                  <span className="indice-nome">{p.nome}</span>
                  <span className="indice-frase">{p.frase}</span>
                  <span className="seta" aria-hidden="true">↗&#xFE0E;</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="secao manifesto">
        <div className="conteudo">
          <div className="rotulo">Acreditamos no seu Crescimento.</div>
          <h2>Quem dedica a vida a cuidar de pessoas também merece prosperar.</h2>
          <Link className="botao" href="/contato">Vamos construir o seu Crescimento <span className="seta" aria-hidden="true">↗&#xFE0E;</span></Link>
        </div>
      </section>
    </Fluxo>
  );
}
