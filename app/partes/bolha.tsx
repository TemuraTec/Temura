"use client";
import { useEffect, useRef } from "react";

/* Seleção de vidro que segue o mouse no menu. A borda da frente anda antes da de trás, então ela estica
   no caminho e volta ao formato no destino. Só aparece com o menu em barra de vidro (ver globals.css). */
export function Bolha() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const bolha = ref.current!;
    const menu = bolha.parentElement!;
    let atual: HTMLElement | null = null;
    const seguir = (e: PointerEvent) => {
      const link = (e.target as Element).closest<HTMLElement>("a");
      if (e.pointerType !== "mouse" || !link || link === atual) return;
      const folga = link.classList.contains("conversar") ? 7 : 16; // a seta vermelha já faz margem à direita
      const vaiPraDireita = !!atual && link.offsetLeft > atual.offsetLeft;
      const anda = !!atual && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      const borda = (lado: string, naFrente: boolean) => `${lado} ${naFrente ? ".26s" : ".48s"} cubic-bezier(.3,1.2,.4,1)`;
      bolha.style.transition = anda ? `${borda("left", !vaiPraDireita)}, ${borda("right", vaiPraDireita)}, opacity .2s` : "opacity .2s";
      bolha.style.left = `${link.offsetLeft - 16}px`;
      bolha.style.right = `${menu.offsetWidth - link.offsetLeft - link.offsetWidth - folga}px`;
      bolha.style.opacity = "1";
      if (anda) bolha.animate({ transform: ["scaleY(1)", "scaleY(.8)", "scaleY(1.04)", "scaleY(1)"] }, { duration: 480, easing: "ease-out" });
      atual = link;
    };
    const soltar = () => {
      bolha.style.opacity = "0";
      atual = null;
    };
    menu.addEventListener("pointerover", seguir);
    menu.addEventListener("pointerleave", soltar);
    return () => {
      menu.removeEventListener("pointerover", seguir);
      menu.removeEventListener("pointerleave", soltar);
    };
  }, []);
  return <span ref={ref} className="bolha" aria-hidden="true" />;
}
