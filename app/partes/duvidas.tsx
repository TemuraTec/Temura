import type { ReactNode } from "react";
import { Fluxo } from "../fluxo";

// Cada pergunta aparece numa página só, na do assunto dela.
const perguntas: Record<string, ReactNode> = {
  contato: (
    <>
      <details><summary>Ainda não sei do que preciso para atrair mais pacientes. Vocês podem me&nbsp;ajudar?</summary><p>Sim. Você não precisa entender de marketing ou saber exatamente qual serviço contratar para conversar com a Temura.</p><p>Nosso primeiro passo é conhecer seu momento profissional, entender seus objetivos e identificar o que pode estar limitando seu crescimento. A partir disso, recomendamos as soluções que fazem sentido para a sua realidade.</p><p className="destaque">Você não precisa chegar com as respostas. Vamos encontrá-las juntos.</p></details>
      <details><summary>Posso contratar apenas um dos serviços?</summary><p>Sim. Nossas soluções podem ser contratadas individualmente ou de forma integrada, de acordo com suas necessidades e seus objetivos.</p><p>Você pode começar pelo desenvolvimento de um site, pela gestão de tráfego pago ou combinar as duas soluções em uma estratégia de crescimento.</p><p className="destaque">Seu investimento pode evoluir à medida que seu negócio cresce.</p></details>
      <details><summary>Como funciona o investimento em um projeto da Temura?</summary><p>Temos diferentes soluções e possibilidades de investimento para atender profissionais em diferentes momentos de suas trajetórias.</p><p>Depois de conhecer sua realidade e seus objetivos, apresentamos uma proposta comercial com valores, prazos e entregas claramente definidos, para que você possa tomar sua decisão com segurança.</p><p className="destaque">Mais do que apresentar um preço, queremos ajudar você a entender por que aquele investimento faz sentido para o seu crescimento.</p></details>
      <details><summary>Preciso assinar um contrato de longo&nbsp;prazo?</summary><p>As condições contratuais variam de acordo com a solução contratada. Projetos de desenvolvimento de sites possuem um escopo definido, enquanto a gestão de tráfego pago envolve um trabalho contínuo de acompanhamento, análise e otimização.</p><p>Todos os prazos e condições são apresentados com transparência antes da contratação.</p><p className="destaque">Queremos que você continue trabalhando conosco pelo valor que entregamos, não pela obrigação de um contrato.</p></details>
    </>
  ),
  sobre: (
    <>
      <details><summary>A Temura atende apenas clínicas?</summary><p>Não. Trabalhamos com profissionais de saúde que atuam de forma independente, consultórios e clínicas, em diferentes momentos de suas trajetórias.</p><p>Seja para conquistar seus primeiros pacientes, consolidar sua atuação profissional ou expandir uma clínica já estabelecida, nossas soluções são direcionadas à sua realidade e aos seus objetivos.</p><p className="destaque">Você não precisa ter um grande negócio para começar a investir no seu crescimento.</p></details>
      <details><summary>Vou precisar dedicar muito tempo ao&nbsp;projeto?</summary><p>Sua participação é importante, principalmente no início do projeto, quando precisamos conhecer seu trabalho, entender seus objetivos e alinhar nossas expectativas.</p><p>Ao longo da execução, mantemos você informado e envolvido nas decisões importantes, enquanto assumimos as responsabilidades técnicas das soluções contratadas.</p><p className="destaque">A Temura existe para contribuir com seu crescimento, não para sobrecarregar sua rotina.</p></details>
    </>
  ),
  trafego: (
    <>
      <details><summary>Além do valor do serviço, preciso investir dinheiro nos&nbsp;anúncios?</summary><p>Sim. Na gestão de tráfego pago, existem dois investimentos: o valor destinado à Temura, responsável pelo planejamento, acompanhamento e otimização das campanhas, e o valor destinado às plataformas, onde seus anúncios serão veiculados.</p><p>Durante nosso planejamento, orientamos você sobre o orçamento de anúncios mais adequado aos seus objetivos e à sua realidade financeira.</p><p className="destaque">Mais importante do que investir muito é saber investir bem.</p></details>
      <details><summary>Em quanto tempo posso começar a perceber&nbsp;resultados?</summary><p>O tempo necessário para perceber resultados varia de acordo com a solução contratada, seu momento profissional e os objetivos que queremos alcançar.</p><p>Um site começa a contribuir para sua presença digital assim que é publicado. No tráfego pago, as primeiras oportunidades podem surgir nos primeiros dias de campanha, enquanto a análise dos dados nos permite aprimorar a estratégia ao longo do tempo.</p><p>Durante nosso planejamento, alinhamos as expectativas e definimos os indicadores que serão acompanhados para avaliar a evolução do seu investimento.</p><p className="destaque">Nosso objetivo não é apenas gerar os primeiros resultados, mas construir uma estratégia capaz de evoluir com o seu negócio.</p></details>
      <details><summary>Como vou saber se meu investimento está gerando&nbsp;resultado?</summary><p>Desde o início do projeto, definimos quais resultados buscamos alcançar e quais indicadores precisamos acompanhar.</p><p>De acordo com a solução contratada, analisamos informações como visitas ao site, novos contatos, oportunidades de atendimento e o custo para gerá-las.</p><p>Compartilhamos os resultados de forma clara, para que você compreenda o desempenho do seu investimento, o que está funcionando e o que podemos melhorar.</p><p className="destaque">Você não precisa entender de marketing para entender os resultados do seu investimento.</p></details>
      <details><summary>Já investi em marketing e não tive bons resultados. O que a Temura faria de&nbsp;diferente?</summary><p>Antes de propor um novo investimento, queremos entender o que aconteceu com os anteriores.</p><p>Analisamos sua experiência, as estratégias utilizadas e os resultados alcançados para identificar possíveis oportunidades de melhoria.</p><p>A partir disso, construímos uma estratégia alinhada aos seus objetivos, acompanhando os indicadores e utilizando os dados para orientar nossas decisões.</p><p className="destaque">Não queremos que você simplesmente volte a investir em marketing. Queremos que você tenha clareza sobre por que está investindo, o que está sendo feito e quais resultados estamos buscando.</p></details>
      <details><summary>Preciso produzir conteúdo ou gravar&nbsp;vídeos?</summary><p>Não necessariamente. Existem diferentes maneiras de construir uma presença digital estratégica e atrair novos pacientes sem depender da produção constante de conteúdo.</p><p>Durante nosso planejamento, avaliamos quais formatos fazem sentido para seus objetivos, sua rotina e seu nível de conforto com a exposição digital.</p><p className="destaque">Você não precisa se tornar um influenciador digital para crescer como profissional de saúde.</p></details>
      <details><summary>Como ficam as regras de publicidade do meu conselho&nbsp;profissional?</summary><p>Entendemos que a publicidade na área da saúde exige responsabilidade e que cada profissão possui suas próprias normas e particularidades.</p><p>Consideramos essas diretrizes durante o planejamento e o desenvolvimento das estratégias, alinhando com você os materiais que serão utilizados e os pontos que precisam de revisão profissional antes da publicação.</p><p className="destaque">Acreditamos que é possível crescer profissionalmente sem abrir mão da ética e da responsabilidade que sua profissão exige.</p></details>
    </>
  ),
  sites: (
    <>
      <details><summary>Preciso ter fotos e textos prontos para&nbsp;começar?</summary><p>Não. Desenvolvemos os textos do seu site a partir das informações que coletamos sobre sua trajetória, suas especialidades e sua forma de trabalhar.</p><p>Em relação às imagens, orientamos você sobre quais materiais serão necessários e como podemos aproveitar aqueles que você já possui.</p><p className="destaque">Você conhece seu trabalho. Nós sabemos como comunicá-lo.</p></details>
      <details><summary>Já tenho um site ou campanhas rodando. Preciso começar do&nbsp;zero?</summary><p>Não necessariamente. Antes de recomendar qualquer mudança, avaliamos sua estrutura atual para entender o que está funcionando, o que pode ser aprimorado e o que realmente precisa ser reconstruído.</p><p>Sempre que fizer sentido, aproveitamos os recursos e investimentos que você já realizou.</p><p className="destaque">Crescer nem sempre significa começar de novo. Muitas vezes, significa evoluir a partir do que você já construiu.</p></details>
      <details><summary>O site será meu após a&nbsp;entrega?</summary><p>Sim. Após a entrega, o site e seus respectivos acessos ficam sob sua propriedade, garantindo total autonomia sobre sua presença digital.</p><p>O domínio e a hospedagem são de sua responsabilidade, e orientamos você durante o processo de contratação e configuração desses serviços.</p><p>Você tem liberdade para decidir como deseja dar continuidade ao seu site após a entrega, sem depender da Temura para mantê-lo no ar.</p><p className="destaque">Seu site deve ser um ativo para o seu negócio, não uma fonte de dependência.</p></details>
    </>
  ),
};

export function Duvidas({ de }: { de: "sites" | "trafego" | "sobre" | "contato" }) {
  return (
    <section className="secao" id="duvidas">
      <Fluxo>
        <div className="conteudo grade">
          <div><div className="rotulo">Dúvidas</div></div>
          <div>
            <h2>Antes da nossa{" "}primeira&nbsp;conversa.</h2>
            {perguntas[de]}
          </div>
        </div>
      </Fluxo>
    </section>
  );
}
