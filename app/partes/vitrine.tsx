"use client";
import { useEffect, useRef, useState, type PointerEvent as PEvent } from "react";
import { Fluxo } from "../fluxo";
import { Esqueleto } from "./esqueleto";

// Portfólio: sites que abrem numa janela dentro da página. O site da cliente só carrega no clique.
type Projeto = { id: string; nome: string; area: string; modelo?: string; obra: boolean; url: string; endereco: string; img: string; texto: string };
const projetos: Projeto[] = [
  { id: "vitoria-madureira", nome: "Vitória Madureira", area: "Psicóloga", modelo: "Institucional", obra: false, url: "https://vitoriamadureira.com.br/", endereco: "vitoriamadureira.com.br", img: "/v2/img/projetos/vitoria-madureira.webp", texto: "Site completo para psicóloga, com páginas próprias para a psicoterapia, a supervisão clínica e o workbook de ansiedade." },
  { id: "eduarda-pro", nome: "Eduarda Barreiras", area: "Psicóloga", modelo: "Pro", obra: true, url: "https://eduarda-barreiras.netlify.app/", endereco: "eduarda-barreiras.netlify.app", img: "/v2/img/projetos/eduarda-pro.webp", texto: "A trajetória da Eduarda contada na rolagem, com fotos, movimento e contato direto pelo WhatsApp." },
  { id: "eduarda-basic", nome: "Eduarda Barreiras", area: "Psicóloga", modelo: "Basic", obra: true, url: "https://temuratec.github.io/Eduarda-Barreiras/", endereco: "temuratec.github.io/Eduarda-Barreiras", img: "/v2/img/projetos/eduarda-basic.webp", texto: "Página única, clara e direta: quem ela atende, como funciona e como agendar pelo WhatsApp." },
];
const semMovimento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Vitrine() {
  // portfólio: inclinação dos cartões e janela do site
  const [projeto, setProjeto] = useState<Projeto | null>(null);
  const [carregou, setCarregou] = useState(false);
  const janela = useRef<HTMLDialogElement>(null);
  const origem = useRef<HTMLElement | null>(null);
  const trilho = useRef<HTMLDivElement>(null);
  const [setas, setSetas] = useState({ antes: false, depois: false });
  function medirTrilho() {
    const t = trilho.current;
    if (!t) return;
    setSetas({ antes: t.scrollLeft > 4, depois: t.scrollLeft + t.clientWidth < t.scrollWidth - 4 });
  }
  useEffect(() => {
    const t = trilho.current;
    if (!t) return;
    medirTrilho();
    const ro = new ResizeObserver(medirTrilho);
    ro.observe(t);
    return () => ro.disconnect();
  }, []);
  function inclinar(e: PEvent<HTMLButtonElement>) {
    if (e.pointerType !== "mouse" || semMovimento()) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${((0.5 - y) * 9).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((x - 0.5) * 12).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
  }
  function soltar(e: PEvent<HTMLButtonElement>) {
    const el = e.currentTarget;
    ["--rx", "--ry"].forEach((v) => el.style.removeProperty(v));
  }
  function abrirProjeto(p: Projeto, el: HTMLElement) {
    origem.current = el;
    setCarregou(false);
    setProjeto(p);
  }
  function caminho(d: HTMLElement) {
    // do cartão até a janela (no celular, de baixo para cima)
    if (window.matchMedia("(max-width:600px)").matches) return "translateY(100%)";
    const c = origem.current?.getBoundingClientRect();
    if (!c) return "scale(.9)";
    const r = d.getBoundingClientRect();
    return `translate(${c.left - r.left}px, ${c.top - r.top}px) scale(${c.width / r.width}, ${c.height / r.height})`;
  }
  useEffect(() => {
    const d = janela.current;
    if (!d || !projeto || d.open) return;
    d.showModal();
    if (!semMovimento())
      d.animate([{ transform: caminho(d), opacity: 0.4 }, { transform: "none", opacity: 1 }], { duration: 460, easing: "cubic-bezier(.2,.85,.25,1)" });
  }, [projeto]);
  function fecharProjeto() {
    const d = janela.current;
    const fim = () => {
      d?.close();
      setProjeto(null);
      origem.current?.focus();
    };
    if (!d || semMovimento()) return fim();
    d.animate([{ transform: "none", opacity: 1 }, { transform: caminho(d), opacity: 0 }], { duration: 320, easing: "cubic-bezier(.4,0,.6,1)" }).onfinish = fim;
  }
  return (
    <>
      <Fluxo>
        <div className="carrossel">
          <div className="trilho" ref={trilho} onScroll={medirTrilho} role="list" aria-label="Projetos">
            {projetos.map((p) => (
              <div role="listitem" key={p.id}>
                <button type="button" className="projeto vidro" onPointerMove={inclinar} onPointerLeave={soltar} onClick={(e) => abrirProjeto(p, e.currentTarget)} aria-label={`Ver o site de ${p.nome}${p.modelo ? `, modelo ${p.modelo}` : ""}${p.obra ? ", em construção" : ", no ar"}`}>
                  <span className="tela"><Esqueleto /><img src={p.img} alt="" width="800" height="500" loading="lazy" decoding="async" /></span>
                  <span className="selos">
                    {p.modelo && <span className="selo">Modelo {p.modelo}</span>}
                    {p.obra ? <span className="selo obra">Em construção</span> : <span className="selo no-ar">No ar</span>}
                  </span>
                  <span className="projeto-nome">{p.nome}</span>
                  <span className="projeto-area">{p.area}</span>
                  <span className="projeto-texto">{p.texto}</span>
                  <span className="projeto-ver">Ver o site funcionando <span className="seta" aria-hidden="true">↗&#xFE0E;</span></span>
                </button>
              </div>
            ))}
          </div>
          <div className="setas" hidden={!setas.antes && !setas.depois}>
            <button type="button" aria-label="Projeto anterior" disabled={!setas.antes} onClick={() => trilho.current?.scrollBy({ left: -trilho.current.clientWidth * 0.8, behavior: "smooth" })}>←</button>
            <button type="button" aria-label="Próximo projeto" disabled={!setas.depois} onClick={() => trilho.current?.scrollBy({ left: trilho.current.clientWidth * 0.8, behavior: "smooth" })}>→</button>
          </div>
        </div>
      </Fluxo>
      <dialog ref={janela} className="janela-projeto vidro" aria-label={projeto ? `Site de ${projeto.nome}${projeto.modelo ? `, modelo ${projeto.modelo}` : ""}` : "Projeto"} onCancel={(e) => { e.preventDefault(); fecharProjeto(); }} onClick={(e) => { if (e.target === e.currentTarget) fecharProjeto(); }}>
        {projeto && (
          <div className="janela-corpo">
            <div className="janela-barra">
              <span className="bolinhas" aria-hidden="true"><i /><i /><i /></span>
              <span className="endereco"><span aria-hidden="true">🔒&#xFE0E;</span> {projeto.endereco}</span>
              {projeto.modelo && <span className="selo">Modelo {projeto.modelo}</span>}
              {projeto.obra ? <span className="selo obra">Em construção</span> : <span className="selo no-ar">No ar</span>}
              <a className="janela-acao" href={projeto.url} target="_blank" rel="noopener noreferrer" aria-label="Abrir em nova aba">↗&#xFE0E;</a>
              <button type="button" className="janela-acao" onClick={fecharProjeto} aria-label="Fechar" autoFocus>×</button>
            </div>
            <div className="janela-tela">
              {!carregou && <Esqueleto classe="do-site" aviso="Carregando o site" />}
              <iframe src={projeto.url} title={`Site de ${projeto.nome}${projeto.modelo ? `, modelo ${projeto.modelo}` : ""}`} onLoad={() => setCarregou(true)} sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms" referrerPolicy="strict-origin-when-cross-origin" />
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
