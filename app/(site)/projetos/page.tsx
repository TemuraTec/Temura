import { Abertura } from "../../partes/abertura";
import { ASeguir } from "../../partes/a-seguir";
import { metadados } from "../../partes/metadados";
import { Vitrine } from "../../partes/vitrine";

export const metadata = metadados("/projetos", "Projetos de sites para profissionais de saúde | Temura", "Projetos da Temura no ar e em construção. Abra um projeto para ver o site funcionando.");

export default function Projetos() {
  return (
    <>
      <Abertura n="04" sem={59} rotulo="Projetos" titulo={<>Projetos no ar e em&nbsp;construção.</>}>
        <p>Um site já está no ar e outros estamos construindo agora. Abra um projeto para ver o site funcionando, sem sair daqui.</p>
      </Abertura>
      <section className="secao" id="projetos">
        <div className="conteudo"><Vitrine /></div>
      </section>
      <ASeguir n="04" />
    </>
  );
}
