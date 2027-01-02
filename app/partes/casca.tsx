"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Aviso } from "../aviso";
import { Fluxo } from "../fluxo";
import { Bolha } from "./bolha";
import { Esqueleto } from "./esqueleto";
import { CONTATO, PRIVACIDADE, paginas } from "./paginas";

// Efeitos em public/v2: o óleo desenha o fundo e a onda que troca de página; os títulos cuidam das entradas.
type Efeitos = Window & {
  efeitosV2?: boolean;
  oleo?: { atualizar(): void; cobrir(x: number, y: number): Promise<void>; revelar(): Promise<void> };
  titulos?: { atualizar(): void };
};
const semMovimento = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const doMenu = paginas.filter((p) => p.href !== "/" && p.href !== CONTATO);
// links antigos do site de uma página só (#processo, #duvidas...) continuam levando ao lugar certo
const ANCORAS: Record<string, string> = { "#estudio": "/sobre", "#projetos": "/projetos", "#processo": "/sobre#processo", "#duvidas": "/contato#duvidas", "#contato": CONTATO };

/** Item do menu do celular: nome e uma linha que diz o que há na página. */
const Item = ({ nome, linha }: { nome: string; linha: string }) => <span className="menu-item"><b>{nome}</b><small>{linha}</small></span>;

/** Cabeçalho, rodapé, botão flutuante e a troca de página: ficam montados enquanto só o conteúdo muda. */
export function Casca({ children }: { children: ReactNode }) {
  const rota = usePathname();
  const router = useRouter();
  const [privacy, setPrivacy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trocando = useRef(false);
  const [esperando, setEsperando] = useState(false); // a onda cobriu e a página nova ainda não chegou

  // As dúvidas abrem e fecham deslizando. Sem JavaScript ou com "reduzir movimento", abrem na hora.
  useEffect(() => {
    const emCurso = new WeakMap<HTMLDetailsElement, Animation>();
    const aoClicar = (e: MouseEvent) => {
      const pergunta = (e.target as Element).closest?.("summary");
      const item = pergunta?.parentElement;
      if (!pergunta || !(item instanceof HTMLDetailsElement)) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      const abrir = !item.open || item.classList.contains("fechando");
      const de = item.offsetHeight; // vale também no meio de uma animação
      emCurso.get(item)?.cancel();
      item.classList.toggle("fechando", !abrir);
      if (abrir) item.open = true;
      const borda = item.offsetHeight - item.clientHeight;
      const ate = abrir ? item.offsetHeight : pergunta.offsetHeight + borda;
      const anima = item.animate(
        { height: [`${de}px`, `${ate}px`], overflow: ["hidden", "hidden"] },
        { duration: abrir ? 300 : 240, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" },
      );
      emCurso.set(item, anima);
      anima.onfinish = () => {
        if (emCurso.get(item) !== anima) return; // outro toque já assumiu
        if (!abrir) item.open = false;
        item.classList.remove("fechando");
        anima.cancel(); // devolve a altura natural
      };
    };
    document.addEventListener("click", aoClicar);
    return () => document.removeEventListener("click", aoClicar);
  }, []);

  useEffect(() => {
    const destino = rota === "/" && ANCORAS[location.hash];
    if (destino) router.replace(destino);
    // animação dos títulos e óleo líquido mexem no DOM, por isso entram só depois da montagem
    const w = window as Efeitos;
    if (w.efeitosV2) return;
    w.efeitosV2 = true;
    for (const src of ["/v2/titulos.js", "/v2/oleo.js"]) {
      const s = document.createElement("script");
      s.src = src;
      s.async = false;
      document.body.appendChild(s);
    }
    // só na primeira montagem
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // TROCA DE PÁGINA: uma onda de óleo nasce no ponto do toque, cobre a tela, a página muda por baixo e a onda passa.
  // Voltar e avançar do navegador não animam: o Safari do iPhone já faz a animação dele no gesto de voltar.
  useEffect(() => {
    const clique = async (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target) return;
      const url = new URL(a.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === PRIVACIDADE) {
        // o clique abre a janela; o endereço serve ao Google e a quem abre em outra aba
        e.preventDefault();
        setPrivacy(true);
        return;
      }
      if (url.pathname === location.pathname) {
        if (url.hash) return;
        e.preventDefault();
        window.scrollTo({ top: 0 });
        return;
      }
      const { oleo } = window as Efeitos;
      if (!oleo || semMovimento()) return; // o <Link> troca a página sem animação
      e.preventDefault();
      if (trocando.current) return;
      trocando.current = true;
      const r = a.getBoundingClientRect();
      const teclado = e.detail === 0;
      const coberta = oleo.cobrir(teclado ? r.left + r.width / 2 : e.clientX, teclado ? r.top + r.height / 2 : e.clientY);
      router.prefetch(url.pathname);
      await coberta;
      setEsperando(true);
      router.push(url.pathname + url.hash);
      // sem resposta (rede caiu no meio): abre do jeito comum, para ninguém ficar preso atrás do óleo
      setTimeout(() => {
        if (trocando.current && location.pathname !== url.pathname) location.assign(url.href);
      }, 6000);
    };
    window.addEventListener("click", clique, true);
    return () => window.removeEventListener("click", clique, true);
  }, [router]);
  const rotaAntes = useRef(rota);
  useLayoutEffect(() => {
    if (rotaAntes.current === rota) return;
    rotaAntes.current = rota;
    const w = window as Efeitos;
    w.titulos?.atualizar();
    w.oleo?.atualizar();
    setEsperando(false);
    if (!trocando.current) return;
    w.oleo?.revelar().then(() => { trocando.current = false; });
  }, [rota]);

  const [oculto, setOculto] = useState(true);
  const [comForm, setComForm] = useState(false);
  useEffect(() => {
    // o flutuante sai de cena enquanto a primeira tela, o formulário ou o rodapé aparecem
    const naTela = new Set<Element>();
    const olho = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? naTela.add(e.target) : naTela.delete(e.target)));
      setOculto(naTela.size > 0);
    });
    document.querySelectorAll(".hero, #contato form, body > footer").forEach((alvo) => olho.observe(alvo));
    setComForm(!!document.querySelector("#contato form"));
    return () => olho.disconnect();
  }, [rota]);

  // menu do celular e do tablet: some ao rolar para baixo e volta ao rolar para cima
  const [menu, setMenu] = useState(false);
  // o botão redondo "derrete" até virar a janela do menu (e volta a ser gota ao fechar)
  const menuAntes = useRef(false);
  useLayoutEffect(() => {
    const el = menuLista.current;
    const antes = menuAntes.current;
    menuAntes.current = menu;
    if (!el || antes === menu || semMovimento() || !window.matchMedia("(max-width:600px)").matches) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    // contorno com os mesmos comandos em todas as etapas, para o navegador conseguir misturar uma forma na outra
    const forma = (x0: number, y1: number, rt: number, rb: number, gota: number, x1 = w, y0 = 0) => {
      const k = 0.5523;
      const mx = (x0 + x1) / 2;
      const meio = (x1 - rb - mx) / 2;
      return `path("M ${x0 + rt} ${y0} L ${x1 - rt} ${y0} C ${x1 - rt + rt * k} ${y0} ${x1} ${y0 + rt - rt * k} ${x1} ${y0 + rt} L ${x1} ${y1 - rb} C ${x1} ${y1 - rb + rb * k} ${x1 - rb + rb * k} ${y1} ${x1 - rb} ${y1} C ${x1 - rb - meio} ${y1} ${mx + meio} ${y1 + gota} ${mx} ${y1 + gota} C ${mx - meio} ${y1 + gota} ${x0 + rb + meio} ${y1} ${x0 + rb} ${y1} C ${x0 + rb - rb * k} ${y1} ${x0} ${y1 - rb + rb * k} ${x0} ${y1 - rb} L ${x0} ${y0 + rt} C ${x0} ${y0 + rt - rt * k} ${x0 + rt - rt * k} ${y0} ${x0 + rt} ${y0} Z")`;
    };
    const etapas = [
      { clipPath: forma(w - 48, 48, 24, 24, 0), offset: 0 },
      { clipPath: forma(w - 50, h * 0.3, 24, 25, 28), offset: 0.3 },
      { clipPath: forma(w * 0.38, h * 0.62, 26, 40, 34), offset: 0.58 },
      { clipPath: forma(-3, h + 5, 28, 30, -8), offset: 0.82 },
      { clipPath: forma(0, h, 28, 28, 0), offset: 1 },
    ];
    if (menu) {
      el.animate(etapas, { duration: 680, easing: "cubic-bezier(.35,.6,.25,1)" });
    } else {
      el.classList.add("fechando");
      el.animate([...etapas].reverse().map((e, i, t) => ({ ...e, offset: 1 - t[i].offset })), { duration: 560, easing: "cubic-bezier(.55,0,.6,.6)", delay: 90 }).onfinish = () => el.classList.remove("fechando");
    }
  }, [menu]);
  const [recolhido, setRecolhido] = useState(false);
  const [solto, setSolto] = useState(false); // a página saiu do topo: o menu vira barra de vidro
  const menuBotao = useRef<HTMLButtonElement>(null);
  const menuLista = useRef<HTMLElement>(null);
  useEffect(() => {
    let antes = window.scrollY;
    const rolar = () => {
      const y = window.scrollY;
      setSolto(y > 12);
      if (Math.abs(y - antes) < 8 && y > 80) return;
      setRecolhido(y > 80 && y > antes);
      antes = y;
    };
    rolar();
    window.addEventListener("scroll", rolar, { passive: true });
    return () => window.removeEventListener("scroll", rolar);
  }, []);
  useEffect(() => {
    if (!menu) return;
    const fora = (e: Event) => {
      const alvo = e.target as Node;
      if (!menuLista.current?.contains(alvo) && !menuBotao.current?.contains(alvo)) setMenu(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      menuBotao.current?.focus();
    };
    const largo = window.matchMedia("(min-width:601px)");
    const fechar = () => setMenu(false);
    document.addEventListener("pointerdown", fora);
    document.addEventListener("focusin", fora);
    document.addEventListener("keydown", tecla);
    largo.addEventListener("change", fechar);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("focusin", fora);
      document.removeEventListener("keydown", tecla);
      largo.removeEventListener("change", fechar);
    };
  }, [menu]);
  useEffect(() => {
    if (privacy) dialog.current?.showModal();
    else dialog.current?.close();
  }, [privacy]);
  const atual = (href: string) => (href === rota ? "page" : undefined);
  return (
    <>
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>

      <header className={`${recolhido ? "recolhido " : ""}${solto ? "solto" : ""}`}>
        <span className="barra vidro" aria-hidden="true" />
        <Link className="marca" href="/" aria-label="Temura, início"><img src="/brand/temura-simbolo-branco.png" alt="" /><span>temura<sup>®</sup></span></Link>
        <nav aria-label="Principal">
          <Bolha />
          {doMenu.map((p) => <Link key={p.href} href={p.href} aria-current={atual(p.href)}>{p.nome}</Link>)}
          <Link className="conversar" href={CONTATO} aria-current={atual(CONTATO)}><span>Vamos conversar</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span></Link>
        </nav>
        <button ref={menuBotao} type="button" className={`menu-botao vidro${recolhido && !menu ? " recolhido" : ""}`} aria-label={menu ? "Fechar menu" : "Abrir menu"} aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)}>
          <span className="riscos" aria-hidden="true"><i /><i /><i /></span>
        </button>
        <nav ref={menuLista} id="menu" className={`menu-lista vidro${menu ? " aberta" : ""}`} aria-label="Menu" onClick={(e) => { if ((e.target as Element).closest("a")) setMenu(false); }}>
          <Link href="/" aria-current={atual("/")}><Item {...paginas[0]} /></Link>
          {doMenu.map((p) => <Link key={p.href} href={p.href} aria-current={atual(p.href)}><Item {...p} /></Link>)}
          <Link className="menu-contato" href={CONTATO} aria-current={atual(CONTATO)}><Item nome="Vamos conversar" linha={paginas[5].linha} /><span className="seta" aria-hidden="true">↗&#xFE0E;</span></Link>
        </nav>
      </header>

      <main id="conteudo">{children}</main>
      {esperando && <Esqueleto classe="da-pagina" aviso="Carregando a página" />}

      <footer>
        <Fluxo>
          <Link className="marca" href="/" aria-label="Temura, início"><img src="/brand/temura-simbolo-branco.png" alt="" /><span>temura<sup>®</sup></span></Link>
          <p>Marketing e tecnologia para fazer crescer quem cuida de pessoas.</p>
          <nav aria-label="Rodapé">
            {[...doMenu, paginas[5]].map((p) => <Link key={p.href} href={p.href} aria-current={atual(p.href)}>{p.nome}</Link>)}
          </nav>
          <nav aria-label="Redes sociais" className="redes">
            <span className="rotulo">Conecte-se</span>
            <a href="https://www.instagram.com/temuralabs/" target="_blank" rel="noopener noreferrer">Instagram</a>
          </nav>
          <div className="rodape-fim">
            <span className="rotulo">© {new Date().getFullYear()} Temura. Todos os direitos reservados.</span>
            <a className="elo" href={PRIVACIDADE}>Política de privacidade</a>
          </div>
        </Fluxo>
      </footer>
      <Link className={oculto || menu ? "flutuante oculto" : "flutuante"} href={comForm ? "#contato" : CONTATO} tabIndex={oculto || menu ? -1 : undefined} aria-hidden={oculto || menu}>
        <span className="longo">Falar com a Temura</span><span className="curto">Conversar</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span>
      </Link>
      <dialog
        ref={dialog}
        aria-labelledby="privacy-title"
        onCancel={() => setPrivacy(false)}
        onClick={(e) => {
          if (e.target === dialog.current) setPrivacy(false);
        }}
      >
        <button className="fechar" autoFocus onClick={() => setPrivacy(false)} aria-label="Fechar aviso de privacidade">×</button>
        <Aviso Titulo="h2" />
        <button className="botao" onClick={() => setPrivacy(false)}>Entendi <span className="seta" aria-hidden="true">✓</span></button>
      </dialog>
    </>
  );
}
