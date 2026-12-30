import type { Metadata } from "next";

// Cada página tem título, descrição e endereço próprios para os buscadores e para quem compartilha.
export function metadados(href: string, title: string, description: string): Metadata {
  const images = [{ url: "/v2/img/compartilhar-saude-1200x630.jpg", width: 1200, height: 630, alt: title }];
  return {
    title,
    description,
    alternates: { canonical: href },
    openGraph: { type: "website", locale: "pt_BR", url: href, siteName: "Temura", title, description, images },
    twitter: { card: "summary_large_image", title, description, images: [images[0].url] },
  };
}
