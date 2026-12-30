import Link from "next/link";
import { Fluxo } from "../fluxo";

const etapas = [
  { nome: "Entender.", curta: "Conversamos para conhecer você, seu momento e seus objetivos.", texto: "Você conta seu momento, como novos pacientes chegam hoje e qual é o seu objetivo." },
  { nome: "Direcionar.", curta: "Analisamos seu cenário e mostramos os caminhos em uma reunião.", texto: "Analisamos seu cenário e apresentamos os caminhos em uma reunião personalizada." },
  { nome: "Fazer acontecer.", curta: "Executamos o que você aprova, e você acompanha cada etapa.", texto: "Com a proposta aprovada, cuidamos da execução, e você acompanha e aprova." },
];

/** As três etapas, resumidas. A versão completa fica em /sobre. Com fecho: páginas de serviço; sem: Início. */
export function ComoFunciona({ fecho }: { fecho?: string }) {
  return (
    <section className="secao bloco" id="etapas">
      <Fluxo>
        <div className="conteudo">
          <h2 className="rotulo">Como funciona.</h2>
          <div>
            <ol className="etapas">
              {etapas.map((e, i) => (
                <li key={e.nome}>
                  <span className="numeral" aria-hidden="true">0{i + 1}</span>
                  <strong>{e.nome}</strong>
                  <p>{fecho ? e.texto : e.curta}</p>
                </li>
              ))}
            </ol>
            {fecho && <p className="abre">{fecho}</p>}
            <Link className="botao vazado" href="/sobre#processo">{fecho ? "Conhecer a Temura" : "Ver como funciona"} <span className="seta" aria-hidden="true">↗&#xFE0E;</span></Link>
          </div>
        </div>
      </Fluxo>
    </section>
  );
}
