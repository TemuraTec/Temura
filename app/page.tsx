"use client";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type PointerEvent as PEvent } from "react";

// E-mail do aviso de privacidade: definir NEXT_PUBLIC_CONTACT_EMAIL no painel do Netlify.
const contato = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "[e-mail de contato]";

// Portfólio: sites que abrem numa janela dentro da página. O site da cliente só carrega no clique.
type Projeto = { id: string; nome: string; area: string; modelo?: string; obra: boolean; url: string; endereco: string; img: string; texto: string };
const projetos: Projeto[] = [
  { id: "vitoria-madureira", nome: "Vitória Madureira", area: "Psicóloga", obra: false, url: "https://vitoriamadureira.com.br/", endereco: "vitoriamadureira.com.br", img: "/v2/img/projetos/vitoria-madureira.webp", texto: "Site completo para psicóloga, com páginas próprias para a psicoterapia, a supervisão clínica e o workbook de ansiedade." },
  { id: "eduarda-pro", nome: "Eduarda Barreiras", area: "Psicóloga", modelo: "Pro", obra: true, url: "https://eduarda-barreiras.netlify.app/", endereco: "eduarda-barreiras.netlify.app", img: "/v2/img/projetos/eduarda-pro.webp", texto: "A trajetória da Eduarda contada na rolagem, com fotos, movimento e contato direto pelo WhatsApp." },
  { id: "eduarda-basic", nome: "Eduarda Barreiras", area: "Psicóloga", modelo: "Basic", obra: true, url: "https://temuratec.github.io/Eduarda-Barreiras/", endereco: "temuratec.github.io/Eduarda-Barreiras", img: "/v2/img/projetos/eduarda-basic.webp", texto: "Página única, clara e direta: quem ela atende, como funciona e como agendar pelo WhatsApp." },
];
const semMovimento = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Page() {
  const started = useRef(Date.now());
  const key = useRef("");
  const [privacy, setPrivacy] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    key.current = crypto.randomUUID();
    // animação dos títulos e óleo líquido mexem no DOM, por isso entram só depois da montagem
    const w = window as unknown as { efeitosV2?: boolean };
    if (w.efeitosV2) return;
    w.efeitosV2 = true;
    for (const src of ["/v2/titulos.js", "/v2/oleo.js"]) {
      const s = document.createElement("script");
      s.src = src;
      s.async = false;
      document.body.appendChild(s);
    }
  }, []);
  const [oculto, setOculto] = useState(true);
  useEffect(() => {
    // o flutuante sai de cena enquanto a primeira tela ou o formulário aparecem
    const naTela = new Set<Element>();
    const olho = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? naTela.add(e.target) : naTela.delete(e.target)));
      setOculto(naTela.size > 0);
    });
    document.querySelectorAll(".hero, #contato form").forEach((alvo) => olho.observe(alvo));
    return () => olho.disconnect();
  }, []);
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
  const menuBotao = useRef<HTMLButtonElement>(null);
  const menuLista = useRef<HTMLElement>(null);
  useEffect(() => {
    let antes = window.scrollY;
    const rolar = () => {
      const y = window.scrollY;
      if (Math.abs(y - antes) < 8 && y > 80) return;
      setRecolhido(y > 80 && y > antes);
      antes = y;
    };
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
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setMessage("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          company: data.get("company"),
          profession: data.get("profession"),
          whatsapp: data.get("whatsapp"),
          service: data.get("service"),
          message: data.get("message"),
          consent: data.get("consent") === "on",
          website: data.get("website"),
          startedAt: started.current,
          idempotencyKey: key.current,
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 429)
        throw new Error("Muitas tentativas seguidas. Aguarde alguns minutos e envie de novo.");
      const result = await response.json();
      if (!response.ok)
        throw new Error(
          result.error ||
            "Não foi possível enviar agora. Tente novamente em instantes.",
        );
      setStatus("success");
      form.reset();
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error && error.name === "TimeoutError"
          ? "O envio demorou mais que o esperado. Tente novamente; não criaremos um contato duplicado."
          : error instanceof Error
            ? error.message
            : "Verifique sua conexão e tente novamente.",
      );
    }
  }
  return (
    <>
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>
      
      <header>
        <a className="marca" href="#conteudo" aria-label="Temura, início"><img src="/brand/temura-simbolo-branco.png" alt="" /><span>temura<sup>®</sup></span></a>
        <nav aria-label="Principal">
          <a href="#estudio">A Temura</a>
          <a href="#servicos">O que fazemos</a>
          <a href="#projetos" className="so-largo">Projetos</a>
          <a href="#processo">Como funciona</a>
          <a href="#duvidas">Dúvidas</a>
          <a className="conversar" href="#contato"><span>Vamos conversar</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
        </nav>
        <button ref={menuBotao} type="button" className={`menu-botao vidro${recolhido && !menu ? " recolhido" : ""}`} aria-label={menu ? "Fechar menu" : "Abrir menu"} aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)}>
          <span className="riscos" aria-hidden="true"><i /><i /><i /></span>
        </button>
        <nav ref={menuLista} id="menu" className={`menu-lista vidro${menu ? " aberta" : ""}`} aria-label="Menu" onClick={(e) => { if ((e.target as Element).closest("a")) setMenu(false); }}>
          <a href="#estudio">A Temura</a>
          <a href="#servicos">O que fazemos</a>
          <a href="#projetos">Projetos</a>
          <a href="#processo">Como funciona</a>
          <a href="#duvidas">Dúvidas</a>
          <a className="menu-contato" href="#contato">Vamos conversar<span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
        </nav>
      </header>
      
      <main id="conteudo">
        <section className="hero">
          <img className="poca poca-topo" data-oleo="topo" data-sem="11" src="/v2/img/poca-hero-topo.webp" alt="" width="900" height="720" />
          <img className="poca poca-base" data-oleo="base" data-sem="47" src="/v2/img/poca-hero-base.webp" alt="" width="1600" height="520" />
          <div className="conteudo">
            <h1 className="rotulo">Marketing e tecnologia para fazer crescer quem cuida de pessoas.</h1>
            <div className="chamada">Que os horários livres na sua agenda sejam uma escolha, não uma necessidade.</div>
            <p>Criamos sites e campanhas para atrair novos pacientes, enquanto você se dedica ao que faz de melhor: transformar vidas.</p>
            <a className="botao" href="#contato">Vamos construir o seu crescimento <span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
          </div>
          <div className="rotulo contador" aria-hidden="true">01 — 06</div>
        </section>
      
        <section className="secao" id="estudio">
          <img className="poca poca-esq" data-oleo="esq" data-sem="29" src="/v2/img/poca-secao.webp" alt="" width="760" height="620" loading="lazy" />
          <div className="conteudo grade">
            <div>
              <div className="rotulo">01 / A Temura</div>
            </div>
            <div>
              <h2>Você aprendeu a cuidar de pessoas.<br />Nosso trabalho é cuidar do seu&nbsp;crescimento.</h2>
              <div className="corpo">
                <p>Você dedicou anos da sua vida a estudar, se especializar e oferecer o melhor atendimento possível. Mas ser excelente no que você faz e saber atrair novos pacientes são habilidades diferentes. E você não precisa dominar as duas.</p>
                <p>Somos a Temura. Nascemos para cuidar daquilo que está além dos seus atendimentos. Usamos marketing e tecnologia para atrair novos pacientes, reduzir sua dependência de indicações e ajudar você a construir uma agenda mais previsível.</p>
              </div>
              <div className="rotulo fecho">Acreditamos que quem dedica a vida a cuidar de pessoas também merece crescer.</div>
            </div>
          </div>
        </section>
      
        <section className="secao" id="servicos">
          <div className="conteudo">
            <div className="rotulo">02 / O que fazemos</div>
            <h2 style={{ marginTop: 24 }}>Da primeira busca à primeira&nbsp;consulta.</h2>
            <p className="abre">Atrair novos pacientes exige mais do que estar presente na internet. É preciso ser encontrado, transmitir confiança e facilitar o agendamento.</p>
            <p className="abre">Nossas soluções foram pensadas para atuar nessa jornada.</p>
      
            <article className="servico embaixo">
              <img className="poca poca-dir poca-servico embaixo" data-oleo="dir" data-sem="63" src="/v2/img/poca-secao-dir.webp" alt="" width="760" height="620" loading="lazy" />
              <div>
                <div className="rotulo">/01 — Sites &amp; Landing Pages · Confiança que converte</div>
                <h3>Sites &amp; Landing Pages.</h3>
                <p className="destaque">Seu site precisa trabalhar por você.</p>
                <p>Enquanto você atende seus pacientes, seu site pode apresentar seu trabalho, transmitir confiança, esclarecer dúvidas e facilitar novos agendamentos.</p>
                <p>Por isso, cada página que desenvolvemos vai além da estética. Pensamos estrategicamente em como transformar visitas em confiança, confiança em contato e contato em oportunidades de atendimento.</p>
                <p>Um site é um investimento no seu crescimento. E investimento precisa gerar retorno.</p>
                <ul className="lista"><li>Textos estratégicos</li><li>Design personalizado</li><li>Experiência mobile</li><li>Estratégia de conversão</li></ul>
                <a className="saber" href="#contato"><span>Quero um site que trabalhe por mim</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
              </div>
              <aside className="ficha">
                <div className="rotulo">temura · A primeira impressão importa.</div>
                <div><strong>A confiança começa antes da consulta.</strong></div>
                <div className="rotulo">Presença digital · Temura / 01</div>
              </aside>
            </article>
      
            <article className="servico em-cima">
              <img className="poca poca-dir poca-servico em-cima" data-oleo="dir" data-sem="197" src="/v2/img/poca-secao-dir.webp" alt="" width="760" height="620" loading="lazy" />
              <div>
                <div className="rotulo">/02 — Tráfego pago · Visibilidade que gera demanda</div>
                <h3>Tráfego pago.</h3>
                <p className="destaque">Não espere que te encontrem por acaso.</p>
                <p>Indicações são valiosas, mas depender exclusivamente delas significa ter pouco controle sobre a chegada de novos pacientes.</p>
                <p>Todos os dias, pessoas procuram pelo atendimento que você oferece. Criamos campanhas estratégicas para que essas pessoas encontrem seu trabalho.</p>
                <p>Acompanhamos os dados e otimizamos seu investimento para ajudar você a construir uma agenda mais previsível, respeitando as particularidades da publicidade em saúde.</p>
                <p>Não queremos apenas que mais pessoas vejam você. Queremos que mais pessoas tenham a oportunidade de chegar até você.</p>
                <ul className="lista"><li>Google &amp; Meta Ads</li><li>Análise de resultados</li><li>Otimização de investimento</li><li>Publicidade responsável</li></ul>
                <a className="saber" href="#contato"><span>Quero atrair mais pacientes</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
              </div>
              <aside className="ficha">
                <div className="rotulo">temura · Visibilidade com propósito.</div>
                <div><strong>Seu próximo paciente pode estar procurando por você agora.</strong></div>
                <div className="rotulo">Performance · Temura / 02</div>
              </aside>
            </article>
          </div>
        </section>
      
        <section className="secao" id="projetos">
          <div className="conteudo">
            <div className="rotulo">03 / Projetos</div>
            <h2 style={{ marginTop: 24 }}>Projetos no ar e em&nbsp;construção.</h2>
            <p className="abre">Um site já está no ar e outros estamos construindo agora. Abra um projeto para ver o site funcionando, sem sair daqui.</p>
            <div className="carrossel">
              <div className="trilho" ref={trilho} onScroll={medirTrilho} role="list" aria-label="Projetos">
                {projetos.map((p) => (
                  <div role="listitem" key={p.id}>
                    <button type="button" className="projeto vidro" onPointerMove={inclinar} onPointerLeave={soltar} onClick={(e) => abrirProjeto(p, e.currentTarget)} aria-label={`Ver o site de ${p.nome}${p.modelo ? `, modelo ${p.modelo}` : ""}${p.obra ? ", em construção" : ", no ar"}`}>
                      <span className="tela"><img src={p.img} alt="" width="800" height="500" loading="lazy" decoding="async" /></span>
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
          </div>
        </section>

        <section className="secao" id="processo">
          <img className="poca poca-esq" data-oleo="esq" data-sem="83" src="/v2/img/poca-secao.webp" alt="" width="760" height="620" loading="lazy" />
          <div className="conteudo">
            <div className="rotulo">04 / Como funciona · Entender. Direcionar. Fazer acontecer.</div>
            <h2 style={{ marginTop: 24 }}>Seu crescimento começa com as perguntas&nbsp;certas.</h2>
            <p className="abre">Não acreditamos em soluções prontas para realidades diferentes. Cada profissional tem seu momento, seus desafios e suas ambições.</p>
            <p className="abre">Por isso, antes de pensar no que podemos oferecer, queremos entender o que faz sentido para o seu crescimento.</p>
            <ol className="passos">
              <li><div className="rotulo">01 / Diagnóstico</div><h3>Entender.</h3><p><strong>Queremos conhecer mais do que sua especialidade.</strong></p><p>Começamos com um briefing para conhecer sua trajetória, seu momento profissional, como novos pacientes chegam até você e os desafios que enfrenta para crescer.</p><p>Queremos entender não apenas onde você está, mas também onde deseja chegar.</p></li>
              <li><div className="rotulo">02 / Estratégia</div><h3>Direcionar.</h3><p><strong>Crescer também é saber onde investir.</strong></p><p>A partir do que conhecemos sobre você, analisamos seu cenário, identificamos oportunidades de crescimento e preparamos uma reunião personalizada para apresentar os caminhos que podemos seguir juntos.</p><p>Nossa recomendação considera seus objetivos, seu momento profissional e os recursos disponíveis para investir.</p><p>Você não precisa contratar tudo. Precisa contratar o que realmente faz sentido para você.</p></li>
              <li><div className="rotulo">03 / Execução</div><h3>Fazer acontecer.</h3><p><strong>Transformamos direção em movimento.</strong></p><p>Com a estratégia definida e a proposta aprovada, assumimos a execução do seu projeto. Cuidamos de cada etapa das soluções contratadas, mantendo você informado e envolvido nas decisões importantes.</p><p>Você acompanha a evolução do projeto, revisa e aprova os materiais, sem precisar assumir a complexidade técnica da execução.</p><p className="destaque">Seu crescimento ganha uma estratégia, e você ganha mais tempo para se dedicar ao seu trabalho.</p></li>
            </ol>
            <p className="abre destaque">Você não precisa se tornar especialista em marketing e tecnologia. É para isso que estamos aqui.</p>
          </div>
        </section>
      
        <section className="secao manifesto">
          <img className="poca poca-dir" data-oleo="dir" data-sem="101" src="/v2/img/poca-secao-dir.webp" alt="" width="760" height="620" loading="lazy" />
          <div className="conteudo">
            <div className="rotulo">Acreditamos no seu crescimento.</div>
            <h2>Quem dedica a vida a cuidar de pessoas também merece&nbsp;prosperar.</h2>
            <a className="botao" href="#contato">Vamos construir o seu crescimento <span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
          </div>
        </section>
      
        <section className="secao" id="duvidas">
          <img className="poca poca-esq" data-oleo="esq" data-sem="131" src="/v2/img/poca-secao.webp" alt="" width="760" height="620" loading="lazy" />
          <div className="conteudo grade">
            <div><div className="rotulo">05 / Dúvidas</div></div>
            <div>
              <h2>Antes da nossa primeira&nbsp;conversa.</h2>
              <details><summary>Ainda não sei do que preciso para atrair mais pacientes. Vocês podem me&nbsp;ajudar?</summary><p>Sim. Você não precisa entender de marketing ou saber exatamente qual serviço contratar para conversar com a Temura.</p><p>Nosso primeiro passo é conhecer seu momento profissional, entender seus objetivos e identificar o que pode estar limitando seu crescimento. A partir disso, recomendamos as soluções que fazem sentido para a sua realidade.</p><p className="destaque">Você não precisa chegar com as respostas. Vamos encontrá-las juntos.</p></details>
              <details><summary>A Temura atende apenas clínicas?</summary><p>Não. Trabalhamos com profissionais de saúde que atuam de forma independente, consultórios e clínicas, em diferentes momentos de suas trajetórias.</p><p>Seja para conquistar seus primeiros pacientes, consolidar sua atuação profissional ou expandir uma clínica já estabelecida, nossas soluções são direcionadas à sua realidade e aos seus objetivos.</p><p className="destaque">Você não precisa ter um grande negócio para começar a investir no seu crescimento.</p></details>
              <details><summary>Posso contratar apenas um dos serviços?</summary><p>Sim. Nossas soluções podem ser contratadas individualmente ou de forma integrada, de acordo com suas necessidades e seus objetivos.</p><p>Você pode começar pelo desenvolvimento de um site, pela gestão de tráfego pago ou combinar as duas soluções em uma estratégia de crescimento.</p><p className="destaque">Seu investimento pode evoluir à medida que seu negócio cresce.</p></details>
              <details><summary>Como funciona o investimento em um projeto da Temura?</summary><p>Temos diferentes soluções e possibilidades de investimento para atender profissionais em diferentes momentos de suas trajetórias.</p><p>Depois de conhecer sua realidade e seus objetivos, apresentamos uma proposta comercial com valores, prazos e entregas claramente definidos, para que você possa tomar sua decisão com segurança.</p><p className="destaque">Mais do que apresentar um preço, queremos ajudar você a entender por que aquele investimento faz sentido para o seu crescimento.</p></details>
              <details><summary>Além do valor do serviço, preciso investir dinheiro nos&nbsp;anúncios?</summary><p>Sim. Na gestão de tráfego pago, existem dois investimentos: o valor destinado à Temura, responsável pelo planejamento, acompanhamento e otimização das campanhas, e o valor destinado às plataformas, onde seus anúncios serão veiculados.</p><p>Durante nosso planejamento, orientamos você sobre o orçamento de anúncios mais adequado aos seus objetivos e à sua realidade financeira.</p><p className="destaque">Mais importante do que investir muito é saber investir bem.</p></details>
              <details><summary>Preciso assinar um contrato de longo&nbsp;prazo?</summary><p>As condições contratuais variam de acordo com a solução contratada. Projetos de desenvolvimento de sites possuem um escopo definido, enquanto a gestão de tráfego pago envolve um trabalho contínuo de acompanhamento, análise e otimização.</p><p>Todos os prazos e condições são apresentados com transparência antes da contratação.</p><p className="destaque">Queremos que você continue trabalhando conosco pelo valor que entregamos, não pela obrigação de um contrato.</p></details>
              <details><summary>Em quanto tempo posso começar a perceber&nbsp;resultados?</summary><p>O tempo necessário para perceber resultados varia de acordo com a solução contratada, seu momento profissional e os objetivos que queremos alcançar.</p><p>Um site começa a contribuir para sua presença digital assim que é publicado. No tráfego pago, as primeiras oportunidades podem surgir nos primeiros dias de campanha, enquanto a análise dos dados nos permite aprimorar a estratégia ao longo do tempo.</p><p>Durante nosso planejamento, alinhamos as expectativas e definimos os indicadores que serão acompanhados para avaliar a evolução do seu investimento.</p><p className="destaque">Nosso objetivo não é apenas gerar os primeiros resultados, mas construir uma estratégia capaz de evoluir com o seu negócio.</p></details>
              <details><summary>Como vou saber se meu investimento está gerando&nbsp;resultado?</summary><p>Desde o início do projeto, definimos quais resultados buscamos alcançar e quais indicadores precisamos acompanhar.</p><p>De acordo com a solução contratada, analisamos informações como visitas ao site, novos contatos, oportunidades de atendimento e o custo para gerá-las.</p><p>Compartilhamos os resultados de forma clara, para que você compreenda o desempenho do seu investimento, o que está funcionando e o que podemos melhorar.</p><p className="destaque">Você não precisa entender de marketing para entender os resultados do seu investimento.</p></details>
              <details><summary>Já investi em marketing e não tive bons resultados. O que a Temura faria de&nbsp;diferente?</summary><p>Antes de propor um novo investimento, queremos entender o que aconteceu com os anteriores.</p><p>Analisamos sua experiência, as estratégias utilizadas e os resultados alcançados para identificar possíveis oportunidades de melhoria.</p><p>A partir disso, construímos uma estratégia alinhada aos seus objetivos, acompanhando os indicadores e utilizando os dados para orientar nossas decisões.</p><p className="destaque">Não queremos que você simplesmente volte a investir em marketing. Queremos que você tenha clareza sobre por que está investindo, o que está sendo feito e quais resultados estamos buscando.</p></details>
              <details><summary>Preciso ter fotos e textos prontos para&nbsp;começar?</summary><p>Não. Desenvolvemos os textos do seu site a partir das informações que coletamos sobre sua trajetória, suas especialidades e sua forma de trabalhar.</p><p>Em relação às imagens, orientamos você sobre quais materiais serão necessários e como podemos aproveitar aqueles que você já possui.</p><p className="destaque">Você conhece seu trabalho. Nós sabemos como comunicá-lo.</p></details>
              <details><summary>Preciso produzir conteúdo ou gravar&nbsp;vídeos?</summary><p>Não necessariamente. Existem diferentes maneiras de construir uma presença digital estratégica e atrair novos pacientes sem depender da produção constante de conteúdo.</p><p>Durante nosso planejamento, avaliamos quais formatos fazem sentido para seus objetivos, sua rotina e seu nível de conforto com a exposição digital.</p><p className="destaque">Você não precisa se tornar um influenciador digital para crescer como profissional de saúde.</p></details>
              <details><summary>Vou precisar dedicar muito tempo ao&nbsp;projeto?</summary><p>Sua participação é importante, principalmente no início do projeto, quando precisamos conhecer seu trabalho, entender seus objetivos e alinhar nossas expectativas.</p><p>Ao longo da execução, mantemos você informado e envolvido nas decisões importantes, enquanto assumimos as responsabilidades técnicas das soluções contratadas.</p><p className="destaque">A Temura existe para contribuir com seu crescimento, não para sobrecarregar sua rotina.</p></details>
              <details><summary>Já tenho um site ou campanhas rodando. Preciso começar do&nbsp;zero?</summary><p>Não necessariamente. Antes de recomendar qualquer mudança, avaliamos sua estrutura atual para entender o que está funcionando, o que pode ser aprimorado e o que realmente precisa ser reconstruído.</p><p>Sempre que fizer sentido, aproveitamos os recursos e investimentos que você já realizou.</p><p className="destaque">Crescer nem sempre significa começar de novo. Muitas vezes, significa evoluir a partir do que você já construiu.</p></details>
              <details><summary>Como ficam as regras de publicidade do meu conselho&nbsp;profissional?</summary><p>Entendemos que a publicidade na área da saúde exige responsabilidade e que cada profissão possui suas próprias normas e particularidades.</p><p>Consideramos essas diretrizes durante o planejamento e o desenvolvimento das estratégias, alinhando com você os materiais que serão utilizados e os pontos que precisam de revisão profissional antes da publicação.</p><p className="destaque">Acreditamos que é possível crescer profissionalmente sem abrir mão da ética e da responsabilidade que sua profissão exige.</p></details>
              <details><summary>O site será meu após a&nbsp;entrega?</summary><p>Sim. Após a entrega, o site e seus respectivos acessos ficam sob sua propriedade, garantindo total autonomia sobre sua presença digital.</p><p>O domínio e a hospedagem são de sua responsabilidade, e orientamos você durante o processo de contratação e configuração desses serviços.</p><p>Você tem liberdade para decidir como deseja dar continuidade ao seu site após a entrega, sem depender da Temura para mantê-lo no ar.</p><p className="destaque">Seu site deve ser um ativo para o seu negócio, não uma fonte de dependência.</p></details>
            </div>
          </div>
        </section>
      
        <section className="secao ultima" id="contato">
          <div className="area">
          <img className="poca poca-esq poca-contato" data-oleo="esq" data-sem="157" src="/v2/img/poca-secao.webp" alt="" width="760" height="620" loading="lazy" />
          <div className="conteudo grade">
            <div>
              <div className="rotulo">06 / Contato</div>
            </div>
            <div>
              <div className="rotulo">Seu próximo movimento começa aqui.</div>
              <h2 style={{ marginTop: 24 }}>Até onde você quer chegar?</h2>
              <p className="abre">Queremos conhecer sua trajetória, entender seu momento profissional e descobrir como o marketing e a tecnologia podem ajudar você a alcançar seus objetivos.</p>
              <p className="abre">Você não precisa ter todas as respostas. Vamos encontrar a direção juntos.</p>
              
              <form onSubmit={submit}>
                <label>Seu nome *<input name="name" autoComplete="name" placeholder="Como podemos chamar você?" required minLength={2} maxLength={100} /></label>
                <label>Sua profissão ou especialidade *<input name="profession" placeholder="Sua área da saúde" required minLength={2} maxLength={120} /></label>
                <label>Clínica ou consultório<input name="company" autoComplete="organization" placeholder="Se aplicável" maxLength={120} /></label>
                <label>WhatsApp *<input type="tel" name="whatsapp" autoComplete="tel" inputMode="tel" placeholder="DDD + número" required minLength={10} maxLength={20} pattern="[0-9 ()+\-]{10,20}" /></label>
                <label>E-mail *<input type="email" name="email" autoComplete="email" placeholder="Seu melhor e-mail" required maxLength={254} /></label>
                <label>O que você está buscando? *
                  <select name="service" required defaultValue="">
                    <option value="" disabled>Selecione</option>
                    <option value="web">Desenvolvimento de site</option>
                    <option value="ads">Tráfego pago</option>
                    <option value="complete">Site e tráfego pago</option>
                    <option value="talk">Ainda não sei. Preciso de orientação.</option>
                  </select>
                </label>
                <label className="inteiro">Conte um pouco sobre seu momento profissional *<textarea name="message" placeholder="Seus desafios, objetivos e o que gostaria de construir. Não inclua dados de pacientes." required minLength={10} maxLength={3000} /></label>
                <p className="inteiro">Não inclua informações ou dados pessoais de pacientes.</p>
                <label className="armadilha" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
                <label className="inteiro aceite"><input type="checkbox" name="consent" required /><span>Concordo com o uso dos meus dados para responder a este contato, conforme o <button type="button" className="elo" onClick={() => setPrivacy(true)}>aviso de privacidade</button>.</span></label>
                <div className="inteiro">
                  <button className="botao" type="submit" disabled={status === "sending" || status === "success"}>
                    {status === "sending" ? "Enviando" : status === "success" ? "Mensagem recebida" : "Quero dar o primeiro passo"} <span className="seta" aria-hidden="true">↗&#xFE0E;</span>
                  </button>
                </div>
                <div className="inteiro retorno" aria-live="polite">
                  {status === "success"
                    ? "Obrigado pelo contato! Sua mensagem foi registrada para a Temura retornar pelos contatos informados."
                    : status === "error" ? message : ""}
                </div>
              </form>
            </div>
          </div>
          </div>
          <footer>
            <a className="marca" href="#conteudo" aria-label="Temura, início"><img src="/brand/temura-simbolo-branco.png" alt="" /><span>temura<sup>®</sup></span></a>
            <p>Marketing e tecnologia para fazer crescer quem cuida de pessoas.</p>
            <nav aria-label="Rodapé">
              <a href="#estudio">A Temura</a>
              <a href="#servicos">O que fazemos</a>
              <a href="#projetos">Projetos</a>
              <a href="#processo">Como funciona</a>
              <a href="#duvidas">Dúvidas</a>
              <a href="#contato">Contato</a>
            </nav>
            <nav aria-label="Redes sociais" className="redes">
              <span className="rotulo">Conecte-se</span>
              <a href="https://www.instagram.com/temuralabs/" target="_blank" rel="noopener noreferrer">Instagram</a>
            </nav>
            <div className="rodape-fim">
              <span className="rotulo">© {new Date().getFullYear()} Temura. Todos os direitos reservados.</span>
              <button type="button" className="elo" onClick={() => setPrivacy(true)}>Política de privacidade</button>
            </div>
          </footer>
        </section>
      </main>
      <a className={oculto || menu || projeto ? "flutuante oculto" : "flutuante"} href="#contato" tabIndex={oculto || menu ? -1 : undefined} aria-hidden={oculto || menu}>
        <span className="longo">Falar com a Temura</span><span className="curto">Conversar</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span>
      </a>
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
              {!carregou && <span className="carregando" role="status">Carregando o site…</span>}
              <iframe src={projeto.url} title={`Site de ${projeto.nome}${projeto.modelo ? `, modelo ${projeto.modelo}` : ""}`} onLoad={() => setCarregou(true)} sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms" referrerPolicy="strict-origin-when-cross-origin" />
            </div>
          </div>
        )}
      </dialog>
      <dialog
        ref={dialog}
        aria-labelledby="privacy-title"
        onCancel={() => setPrivacy(false)}
        onClick={(e) => {
          if (e.target === dialog.current) setPrivacy(false);
        }}
      >
        <button className="fechar" autoFocus onClick={() => setPrivacy(false)} aria-label="Fechar aviso de privacidade">×</button>
        <span className="rotulo">TEMURA / PRIVACIDADE</span>
        <h2 id="privacy-title">Seu contato,<br />com cuidado.</h2>
        <p>O formulário pede nome, profissão ou especialidade, WhatsApp, e-mail, empresa (opcional), serviço de interesse e mensagem. Usamos esses dados só para avaliar o seu pedido e responder a você. Fazemos isso com o consentimento que você dá ao marcar a caixa antes de enviar. Sem ele, não conseguimos receber o seu contato pelo formulário.</p>
        <p>Quem responde por esses dados é a Temura. Para falar sobre eles, escreva para {contato}.</p>
        <p>O seu contato chega à Temura por e-mail e fica na nossa caixa de entrada por 12 meses depois do último contato. No caminho, passa por duas empresas estrangeiras: a Netlify, que hospeda o site, e o Resend, que faz o envio. Por isso, os seus dados podem ser processados fora do Brasil, principalmente nos Estados Unidos. Para proteger o site contra abuso, a hospedagem também processa o seu endereço IP.</p>
        <p>Não vendemos os seus dados nem usamos este formulário para colocar você em listas de marketing. Este site não instala cookies de publicidade.</p>
        <p>A qualquer momento, você pode pedir: confirmação de que tratamos os seus dados, acesso, correção, anonimização, bloqueio ou exclusão, portabilidade, informação sobre com quem eles foram compartilhados e a retirada do consentimento. É só escrever para o e-mail acima. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).</p>
        <p>Não envie senhas, documentos ou dados de saúde pelo formulário.</p>
        <p>Atualizado em dezembro de 2026.</p>
        <button className="botao" onClick={() => setPrivacy(false)}>Entendi <span className="seta" aria-hidden="true">✓</span></button>
      </dialog>
    </>
  );
}
