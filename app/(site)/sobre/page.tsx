import { Fluxo } from "../../fluxo";
import { Abertura } from "../../partes/abertura";
import { ASeguir } from "../../partes/a-seguir";
import { Duvidas } from "../../partes/duvidas";
import { metadados } from "../../partes/metadados";

export const metadata = metadados("/sobre", "A Temura e como funciona o nosso trabalho | Temura", "Marketing e tecnologia para fazer crescer quem cuida de pessoas. Conheça a Temura e as etapas do trabalho: entender, direcionar e fazer acontecer.");

export default function Sobre() {
  return (
    <>
      <Abertura n="05" sem={71} rotulo="A Temura" titulo={<>Você aprendeu a cuidar de pessoas.<br />Nosso trabalho é cuidar do seu&nbsp;Crescimento.</>} />
      <Fluxo>
        <section className="secao" id="estudio">
          <div className="conteudo grade">
            <div><div className="rotulo">A Temura</div></div>
            <div>
              <div className="corpo">
                <p>Você dedicou anos da sua vida a estudar, se especializar e oferecer o melhor atendimento possível. Mas ser excelente no que você faz e saber atrair novos pacientes são habilidades diferentes. E você não precisa dominar as duas.</p>
                <p>Somos a Temura. Nascemos para cuidar daquilo que está além dos seus atendimentos. Usamos marketing e tecnologia para atrair novos pacientes, reduzir sua dependência de indicações e ajudar você a construir uma agenda mais previsível.</p>
              </div>
              <div className="rotulo fecho">Acreditamos que quem dedica a vida a cuidar de pessoas também merece crescer.</div>
            </div>
          </div>
        </section>

        <section className="secao" id="processo">
          <div className="conteudo">
            <div className="rotulo">Como funciona · Entender. Direcionar. Fazer acontecer.</div>
            <h2 style={{ marginTop: 24 }}>Seu Crescimento começa com{" "}as perguntas&nbsp;certas.</h2>
            <div className="duo">
              <p className="abre">Não acreditamos em soluções prontas para realidades diferentes. Cada profissional tem seu momento, seus desafios e suas ambições.</p>
              <p className="abre">Por isso, antes de pensar no que podemos oferecer, queremos entender o que faz sentido para o seu crescimento.</p>
            </div>
            <ol className="passos">
              <li><div className="rotulo">01 / Diagnóstico</div><h3>Entender.</h3><p><strong>Queremos conhecer mais do que sua especialidade.</strong></p><p>Começamos com um briefing para conhecer sua trajetória, seu momento profissional, como novos pacientes chegam até você e os desafios que enfrenta para crescer.</p><p>Queremos entender não apenas onde você está, mas também onde deseja chegar.</p></li>
              <li><div className="rotulo">02 / Estratégia</div><h3>Direcionar.</h3><p><strong>Crescer também é saber onde investir.</strong></p><p>A partir do que conhecemos sobre você, analisamos seu cenário, identificamos oportunidades de crescimento e preparamos uma reunião personalizada para apresentar os caminhos que podemos seguir juntos.</p><p>Nossa recomendação considera seus objetivos, seu momento profissional e os recursos disponíveis para investir.</p><p>Você não precisa contratar tudo. Precisa contratar o que realmente faz sentido para você.</p></li>
              <li><div className="rotulo">03 / Execução</div><h3>Fazer acontecer.</h3><p><strong>Transformamos direção em movimento.</strong></p><p>Com a estratégia definida e a proposta aprovada, assumimos a execução do seu projeto. Cuidamos de cada etapa das soluções contratadas, mantendo você informado e envolvido nas decisões importantes.</p><p>Você acompanha a evolução do projeto, revisa e aprova os materiais, sem precisar assumir a complexidade técnica da execução.</p><p className="destaque">Seu crescimento ganha uma estratégia, <br className="quebra" />e você ganha mais&nbsp;tempo&nbsp;para <br className="quebra" />se dedicar ao seu trabalho.</p></li>
            </ol>
            <p className="abre destaque">Você não precisa se tornar especialista em marketing e tecnologia. <span className="arremate">É para isso que estamos aqui.</span></p>
          </div>
        </section>
      </Fluxo>
      <Duvidas de="sobre" />
      <ASeguir n="05" />
    </>
  );
}
