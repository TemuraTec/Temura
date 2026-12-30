import { Contato } from "../../partes/contato";
import { Duvidas } from "../../partes/duvidas";
import { metadados } from "../../partes/metadados";

export const metadata = metadados("/contato", "Contato | Temura", "Conte sobre o seu momento profissional e descubra como o marketing e a tecnologia podem ajudar você a alcançar seus objetivos.");

export default function PaginaContato() {
  return (
    <>
      <Contato Titulo="h1" rotulo="06 / Contato" />
      <Duvidas de="contato" />
    </>
  );
}
