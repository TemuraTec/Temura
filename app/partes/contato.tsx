import { Fluxo } from "../fluxo";
import { Formulario } from "./formulario";

export function Contato({ Titulo = "h2", rotulo = "Contato", servico }: { Titulo?: "h1" | "h2"; rotulo?: string; servico?: "web" | "ads" }) {
  return (
    <section className="secao" id="contato">
      <Fluxo>
        <div className="conteudo grade">
          <div>
            <div className="rotulo">{rotulo}</div>
          </div>
          <div>
            <div className="rotulo">Seu próximo movimento começa aqui.</div>
            <Titulo className="titulo-contato">Até onde você&nbsp;quer&nbsp;chegar?</Titulo>
            <div className="duo">
              <p className="abre">Queremos conhecer sua trajetória, entender seu momento profissional e descobrir como o marketing e a tecnologia podem ajudar você a alcançar seus objetivos.</p>
              <p className="abre">Você não precisa ter todas as respostas. Vamos encontrar a direção juntos.</p>
            </div>
            <Formulario servico={servico} />
          </div>
        </div>
      </Fluxo>
    </section>
  );
}
