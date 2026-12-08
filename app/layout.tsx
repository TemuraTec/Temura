import type { Metadata } from "next";
import "./globals.css";
const titulo = "Sites e tráfego pago para clínicas | Temura";
const descricao = "Sites, landing pages e tráfego pago para clínicas médicas, odontológicas e consultórios de saúde. Conte sobre a sua clínica à Temura.";
const aoCompartilhar = "Temura: sites e tráfego pago para clínicas";
// Dados estruturados: quem somos e o que fazemos, para os buscadores.
const dados = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "Temura",
  url: "https://temuratec.com.br/",
  logo: "https://temuratec.com.br/android-chrome-512x512.png",
  image: "https://temuratec.com.br/v2/img/compartilhar-clinicas-1200x630.png",
  description: descricao,
  areaServed: "BR",
  audience: { "@type": "Audience", audienceType: "Clínicas médicas, clínicas odontológicas e consultórios de saúde" },
  knowsAbout: ["Site para clínica", "Landing page para clínica", "Tráfego pago para clínicas", "Marketing para clínicas"],
};
export const metadata: Metadata = {
  title: titulo,
  description: descricao,
  openGraph: { type: "website", locale: "pt_BR", url: "/", siteName: "Temura", title: aoCompartilhar, description: descricao, images: [{ url: "/v2/img/compartilhar-clinicas-1200x630.png", width: 1200, height: 630, alt: aoCompartilhar }] },
  twitter: { card: "summary_large_image", title: aoCompartilhar, description: descricao, images: ["/v2/img/compartilhar-clinicas-1200x630.png"] },
  robots: { index: true, follow: true },
  metadataBase: new URL("https://temuratec.com.br"),
  alternates: { canonical: "/" },
  manifest: "/manifest.webmanifest",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dados) }} />
      </body>
    </html>
  );
}
