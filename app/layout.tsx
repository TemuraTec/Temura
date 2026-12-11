import type { Metadata } from "next";
import "./globals.css";
const titulo = "Temura — Sites e tráfego para profissionais de saúde";
const descricao = "Há quem precise do que você faz. Sites e tráfego para clínicas e profissionais de saúde, e nada vai ao ar sem o seu sim.";
const aoCompartilhar = "Temura — Sites e tráfego para profissionais de saúde";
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
  audience: { "@type": "Audience", audienceType: "Clínicas e profissionais de saúde" },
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
