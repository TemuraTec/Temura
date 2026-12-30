import type { Metadata } from "next";
import { Aviso } from "../aviso";

const titulo = "Política de privacidade | Temura";
const endereco = "/politica-de-privacidade";
export const metadata: Metadata = {
  title: titulo,
  description: null,
  alternates: { canonical: endereco },
  openGraph: { type: "website", locale: "pt_BR", url: endereco, siteName: "Temura", title: titulo },
  twitter: { card: "summary", title: titulo },
};

export default function Politica() {
  return (
    <main className="pagina-aviso">
      <div className="aviso-topo">
        <a className="marca" href="/" aria-label="Temura, início"><img src="/brand/temura-simbolo-branco.png" alt="" /><span>temura<sup>®</sup></span></a>
        <a className="elo" href="/">Voltar ao site</a>
      </div>
      <Aviso Titulo="h1" />
      <a className="botao" href="/">Voltar ao site <span className="seta" aria-hidden="true">←&#xFE0E;</span></a>
    </main>
  );
}
