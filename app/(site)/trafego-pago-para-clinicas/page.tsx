import Link from "next/link";
import { Fluxo } from "../../fluxo";
import { Abertura } from "../../partes/abertura";
import { ASeguir } from "../../partes/a-seguir";
import { ComoFunciona } from "../../partes/como-funciona";
import { Contato } from "../../partes/contato";
import { Duvidas } from "../../partes/duvidas";
import { metadados } from "../../partes/metadados";

export const metadata = metadados("/trafego-pago-para-clinicas", "Tráfego pago para clínicas e profissionais de saúde | Temura", "Tráfego pago para clínicas e profissionais de saúde: campanhas no Google e Meta Ads para quem busca atendimento, com publicidade responsável.");

export default function TrafegoPago() {
  return (
    <>
      <Abertura n="03" sem={35} rotulo="Tráfego pago" titulo="Tráfego pago para clínicas e profissionais de saúde.">
        <p>Todos os dias, pessoas procuram pelo atendimento que você oferece. Criamos campanhas estratégicas para que essas pessoas encontrem seu trabalho.</p>
        <a className="botao" href="#contato">Quero atrair mais pacientes <span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
        <p className="assinatura">Somos a <Link href="/sobre">Temura</Link>: marketing e tecnologia para quem cuida de pessoas.</p>
      </Abertura>
      <section className="secao pagina-servico">
        <Fluxo>
          <div className="conteudo">
            <article className="servico">
              <div>
                <div className="rotulo">Visibilidade que gera demanda</div>
                <h2>Não espere que te encontrem por acaso.</h2>
                <p>Indicações são valiosas, mas depender exclusivamente delas significa ter pouco controle sobre a chegada de novos pacientes.</p>
                <p>Acompanhamos os dados das campanhas e otimizamos seu investimento para ajudar você a construir uma agenda mais previsível, respeitando as particularidades da publicidade em saúde.</p>
                <p>Não queremos apenas que mais pessoas vejam você. Queremos que mais pessoas tenham a oportunidade de chegar até você.</p>
                <ul className="lista"><li>Google &amp; Meta Ads</li><li>Análise de resultados</li><li>Otimização de investimento</li><li>Publicidade responsável</li></ul>
              </div>
              <aside className="ficha">
                <div className="rotulo">temura · Visibilidade com propósito.</div>
                <div><strong>Seu próximo paciente pode estar procurando por você agora.</strong></div>
                <div className="rotulo">Performance · Temura / 03</div>
              </aside>
            </article>
          </div>
        </Fluxo>
      </section>
      <ComoFunciona fecho="Você não precisa entender de anúncios. É para isso que estamos aqui." />
      <Duvidas de="trafego" />
      <Contato servico="ads" />
      <ASeguir n="03" />
    </>
  );
}
