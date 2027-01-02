import type { Metadata } from "next";
import { preload } from "react-dom";
import "./globals.css";
import { Esqueleto } from "./partes/esqueleto";
const titulo = "Sites e tráfego pago para clínicas e consultórios | Temura";
const descricao = "Sites e tráfego pago para clínicas e profissionais de saúde. Atraia novos pacientes, fortaleça sua presença digital e construa uma agenda mais previsível.";
const aoCompartilhar = titulo;
// Dados estruturados: quem somos e o que fazemos, para os buscadores.
const site = "https://temuratec.com.br/";
const organizacao = { "@id": `${site}#organizacao` };
const servico = (name: string, serviceType: string, pagina: string) => ({ "@type": "Service", name, url: site + pagina, serviceType, areaServed: "BR", provider: organizacao });
// Marca o fim do carregamento (scripts, fontes e imagens da primeira tela), e o esqueleto inicial sai.
const carregou = `addEventListener("load",function(){document.documentElement.dataset.carregado=""})`;
const dados = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      ...organizacao,
      name: "Temura",
      url: site,
      logo: `${site}android-chrome-512x512.png`,
      description: "Sites e tráfego pago para clínicas e profissionais de saúde.",
      areaServed: "BR",
      sameAs: ["https://www.instagram.com/temuralabs/"],
    },
    { "@type": "WebSite", "@id": `${site}#site`, name: "Temura", url: site, inLanguage: "pt-BR", publisher: organizacao },
    servico("Sites e landing pages para clínicas e profissionais de saúde", "Criação de sites", "criacao-de-sites-para-clinicas"),
    servico("Tráfego pago para clínicas e profissionais de saúde", "Gestão de tráfego pago", "trafego-pago-para-clinicas"),
  ],
};
export const metadata: Metadata = {
  title: titulo,
  description: descricao,
  openGraph: { type: "website", locale: "pt_BR", url: "/", siteName: "Temura", title: aoCompartilhar, description: descricao, images: [{ url: "/v2/img/compartilhar-saude-1200x630.jpg", width: 1200, height: 630, alt: aoCompartilhar }] },
  twitter: { card: "summary_large_image", title: aoCompartilhar, description: descricao, images: ["/v2/img/compartilhar-saude-1200x630.jpg"] },
  metadataBase: new URL("https://temuratec.com.br"),
  alternates: { canonical: "/" },
  manifest: "/manifest.webmanifest",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  for (const f of ["Archivo", "DMSans"]) preload(`/v2/fonts/${f}-normal-latin.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <Esqueleto classe="da-pagina inicial" />
        <script dangerouslySetInnerHTML={{ __html: carregou }} />
        <noscript><style>{".esqueleto.inicial{display:none}"}</style></noscript>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dados) }} />
      </body>
    </html>
  );
}
