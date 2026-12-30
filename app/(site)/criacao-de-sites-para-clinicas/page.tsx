import Link from "next/link";
import { Fluxo } from "../../fluxo";
import { Abertura } from "../../partes/abertura";
import { ASeguir } from "../../partes/a-seguir";
import { ComoFunciona } from "../../partes/como-funciona";
import { Contato } from "../../partes/contato";
import { Duvidas } from "../../partes/duvidas";
import { metadados } from "../../partes/metadados";
import { ProjetoVitoria } from "../../partes/projeto-vitoria";

export const metadata = metadados("/criacao-de-sites-para-clinicas", "Criação de sites para clínicas e profissionais de saúde | Temura", "Sites para clínicas e profissionais de saúde, feitos para apresentar seu trabalho, transmitir confiança, esclarecer dúvidas e facilitar agendamentos.");

export default function Sites() {
  return (
    <>
      <Abertura n="02" sem={23} rotulo="Sites & Landing Pages" titulo="Criação de sites para clínicas e profissionais de saúde.">
        <p>Enquanto você atende seus pacientes, seu site pode apresentar seu trabalho, transmitir confiança, esclarecer dúvidas e facilitar novos agendamentos.</p>
        <a className="botao" href="#contato">Quero um site que trabalhe por mim <span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
        <p className="assinatura">Somos a <Link href="/sobre">Temura</Link>: marketing e tecnologia para quem cuida de pessoas.</p>
      </Abertura>
      <section className="secao pagina-servico">
        <Fluxo>
          <div className="conteudo">
            <article className="servico">
              <div>
                <div className="rotulo">Confiança que converte</div>
                <h2>Seu site precisa trabalhar por você.</h2>
                <p>Por isso, cada página que desenvolvemos vai além da estética. Pensamos estrategicamente em como transformar visitas em confiança, confiança em contato e contato em oportunidades de atendimento.</p>
                <p>Um site é um investimento no seu crescimento. E investimento precisa gerar retorno.</p>
                <ul className="lista"><li>Textos estratégicos</li><li>Design personalizado</li><li>Experiência mobile</li><li>Estratégia de conversão</li></ul>
              </div>
              <aside className="ficha">
                <div className="rotulo">temura · A primeira impressão importa.</div>
                <div><strong>A Confiança começa antes da consulta.</strong></div>
                <div className="rotulo">Presença digital · Temura / 02</div>
              </aside>
            </article>
          </div>
        </Fluxo>
      </section>
      <ProjetoVitoria>
        <h2>Um projeto no ar.</h2>
        <p>Vitória Madureira, psicóloga. Site completo, com páginas próprias para a psicoterapia, a supervisão clínica e o workbook de ansiedade.</p>
      </ProjetoVitoria>
      <ComoFunciona fecho="Você não precisa contratar tudo. Precisa contratar o que realmente faz sentido para você." />
      <Duvidas de="sites" />
      <Contato servico="web" />
      <ASeguir n="02" />
    </>
  );
}
