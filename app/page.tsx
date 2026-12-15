"use client";
import { useEffect, useRef, useState, type FormEvent, type PointerEvent as PEvent } from "react";

// E-mail do aviso de privacidade: definir NEXT_PUBLIC_CONTACT_EMAIL no painel do Netlify.
const contato = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "[e-mail de contato]";

// Portfólio: sites que abrem numa janela dentro da página. O site da cliente só carrega no clique.
type Projeto = { id: string; nome: string; area: string; modelo: string; obra: boolean; url: string; endereco: string; img: string; texto: string };
const projetos: Projeto[] = [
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
                <p>Todos os dias, pessoas procuram por profissionais de saúde. Criamos campanhas estratégicas para que essas pessoas encontrem o seu trabalho.</p>
                <p>Acompanhamos os dados e otimizamos seu investimento para ajudar você a construir uma agenda mais previsível, respeitando as particularidades da publicidade em saúde.</p>
                <p>Não queremos apenas que mais pessoas vejam você. Queremos que mais pessoas tenham a oportunidade de chegar até você.</p>
                <ul className="lista"><li>Google &amp; Meta Ads</li><li>Otimização de investimento</li><li>Análise de resultados</li><li>Publicidade responsável</li></ul>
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
            <h2 style={{ marginTop: 24 }}>Projetos que estão ganhando&nbsp;forma.</h2>
            <p className="abre">Alguns dos sites que estamos construindo agora. Abra um projeto para ver o site funcionando, sem sair daqui.</p>
            <div className="carrossel">
              <div className="trilho" ref={trilho} onScroll={medirTrilho} role="list" aria-label="Projetos">
                {projetos.map((p) => (
                  <div role="listitem" key={p.id}>
                    <button type="button" className="projeto vidro" onPointerMove={inclinar} onPointerLeave={soltar} onClick={(e) => abrirProjeto(p, e.currentTarget)} aria-label={`Ver o site de ${p.nome}, modelo ${p.modelo}${p.obra ? ", em construção" : ""}`}>
                      <span className="tela"><img src={p.img} alt="" width="800" height="500" loading="lazy" decoding="async" /></span>
                      <span className="selos">
                        <span className="selo">Modelo {p.modelo}</span>
                        {p.obra && <span className="selo obra">Em construção</span>}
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
            <h2 style={{ marginTop: 24 }}>Antes de fazer,<br />a gente entende você.</h2>
            <p className="abre">Cada profissional tem sua trajetória, seus objetivos e seus desafios. Por isso, nosso trabalho não começa oferecendo uma solução pronta.</p>
            <p className="abre">Começa conhecendo você.</p>
            <ol className="passos">
              <li><div className="rotulo">01</div><h3>Entender</h3><p><strong>Seu trabalho, seu momento, seus objetivos.</strong></p><p>Começamos com um briefing para conhecer sua atuação profissional, suas especialidades, sua rotina e os desafios que você enfrenta para crescer.</p><p>Queremos entender não apenas o que você faz, mas também onde deseja chegar.</p></li>
              <li><div className="rotulo">02</div><h3>Direcionar</h3><p><strong>Nem todo profissional precisa da mesma solução.</strong></p><p>A partir do que conhecemos sobre você, preparamos uma reunião personalizada para apresentar oportunidades, discutir estratégias e recomendar as soluções que fazem sentido para o seu momento profissional.</p><p>Você não precisa contratar tudo. Precisa contratar o que realmente faz sentido para você.</p></li>
              <li><div className="rotulo">03</div><h3>Fazer acontecer</h3><p><strong>É hora de transformar estratégia em ação.</strong></p><p>Com a proposta aprovada, começamos a desenvolver seu projeto. Cuidamos da execução das soluções contratadas, mantendo você informado e participando das decisões importantes.</p><p>Você conhece, revisa e aprova o que será publicado.</p></li>
            </ol>
            <p className="abre destaque">Você não precisa se tornar especialista em marketing e tecnologia. É para isso que estamos aqui.</p>
          </div>
        </section>
      
        <section className="secao manifesto">
          <img className="poca poca-dir" data-oleo="dir" data-sem="101" src="/v2/img/poca-secao-dir.webp" alt="" width="760" height="620" loading="lazy" />
          <div className="conteudo">
            <div className="rotulo">Mais tempo para o que realmente importa.</div>
            <h2>Sua energia deve estar em transformar vidas.<br />A nossa, em fazer você crescer.</h2>
            <a className="botao" href="#contato">Vamos construir o seu crescimento <span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
          </div>
        </section>
      
        <section className="secao" id="duvidas">
          <img className="poca poca-esq" data-oleo="esq" data-sem="131" src="/v2/img/poca-secao.webp" alt="" width="760" height="620" loading="lazy" />
          <div className="conteudo grade">
            <div><div className="rotulo">05 / Dúvidas</div></div>
            <div>
              <h2>Antes da nossa primeira&nbsp;conversa.</h2>
              <details><summary>Ainda não sei do que preciso para atrair mais pacientes. Vocês podem me ajudar?</summary><p>Sim. Você não precisa chegar até a Temura com a solução pronta. Primeiro entendemos seu momento profissional, seus objetivos e sua presença digital. A partir daí, identificamos oportunidades e recomendamos as soluções que fazem mais sentido para o seu crescimento.</p></details>
              <details><summary>A Temura atende apenas clínicas?</summary><p>Não. Trabalhamos tanto com profissionais de saúde que atuam de forma independente quanto com clínicas que desejam fortalecer sua presença digital e ampliar suas oportunidades de atendimento. Cada projeto considera a realidade e os objetivos de quem está por trás dele.</p></details>
              <details><summary>Como funciona o investimento em um projeto da Temura?</summary><p>O investimento depende da solução escolhida e do escopo do projeto. Depois de entender suas necessidades, apresentamos uma proposta adequada ao seu momento profissional.</p><p>Você recebe valores, prazos e entregas com clareza antes de qualquer contratação.</p></details>
              <details><summary>Posso contratar apenas um dos serviços?</summary><p>Sim. Você pode contratar somente o desenvolvimento de um site, a gestão de tráfego pago ou combinar as duas soluções.</p><p>Não acreditamos que todo profissional precise de tudo ao mesmo tempo. Nossa recomendação considera o que faz sentido para você agora.</p></details>
              <details><summary>Como funciona o projeto do início à entrega?</summary><p>Começamos com um briefing para conhecer seu trabalho. Depois, realizamos uma reunião personalizada para apresentar as oportunidades que identificamos e recomendar a solução mais adequada.</p><p>Com a proposta aprovada, partimos para a execução. Você participa das decisões importantes e aprova os materiais antes da publicação.</p><p>Entender. Direcionar. Fazer acontecer.</p></details>
              <details><summary>Preciso ter fotos e textos prontos para começar?</summary><p>Não. Os textos do seu site são desenvolvidos por nós a partir das informações que você compartilha sobre sua trajetória, especialidades e forma de trabalhar.</p><p>Quanto às imagens, orientamos quais materiais serão necessários e avaliamos como aproveitar o que você já possui.</p></details>
              <details><summary>Já tenho um site ou campanhas rodando. Preciso começar do zero?</summary><p>Não necessariamente. Primeiro avaliamos o que já existe, identificamos o que funciona, o que pode melhorar e o que realmente precisa ser reconstruído.</p><p>Sempre que fizer sentido, aproveitamos sua estrutura atual e evoluímos a partir dela.</p></details>
              <details><summary>Como ficam as regras de publicidade do meu conselho&nbsp;profissional?</summary><p>Entendemos que a comunicação na saúde exige responsabilidade e que cada profissão possui suas próprias normas de publicidade.</p><p>Consideramos essas particularidades durante o desenvolvimento do projeto e identificamos os pontos que precisam de revisão profissional.</p><p>Nada é publicado sem a sua aprovação.</p></details>
              <details><summary>Como vou saber se meu investimento está gerando&nbsp;resultado?</summary><p>Antes de medir, definimos o que precisa melhorar.</p><p>Dependendo da solução contratada, acompanhamos indicadores como visitas ao site, contatos gerados, conversões e custo por oportunidade de atendimento.</p><p>Nosso objetivo é que você consiga compreender o desempenho do seu investimento, e não apenas receber números de alcance e cliques.</p></details>
              <details><summary>Vocês garantem que terei mais&nbsp;pacientes?</summary><p>Não é possível garantir um número de novos pacientes. Os resultados dependem de fatores como especialidade, demanda, localização, investimento e processo de atendimento.</p><p>Nosso compromisso é desenvolver uma estratégia responsável, tomar decisões orientadas por dados e trabalhar para ampliar suas oportunidades de crescimento.</p><p>Não prometemos resultados fáceis. Trabalhamos para construir resultados reais.</p></details>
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
              <div className="rotulo">Todo crescimento começa com um primeiro passo.</div>
              <h2 style={{ marginTop: 24 }}>Até onde você quer chegar?</h2>
              <p className="abre">Queremos conhecer sua trajetória, entender seu momento profissional e descobrir como o marketing e a tecnologia podem ajudar você a alcançar seus objetivos.</p>
              <p className="abre">Seja para atrair novos pacientes, fortalecer sua presença digital ou construir uma agenda mais previsível, essa conversa é o nosso ponto de partida.</p>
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
              <button type="button" className="elo" onClick={() => setPrivacy(true)}>Política de privacidade</button>
            </nav>
            <div className="rotulo">© {new Date().getFullYear()} Temura.</div>
          </footer>
        </section>
      </main>
      <a className={oculto || menu || projeto ? "flutuante oculto" : "flutuante"} href="#contato" tabIndex={oculto || menu ? -1 : undefined} aria-hidden={oculto || menu}>
        <span className="longo">Falar com a Temura</span><span className="curto">Conversar</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span>
      </a>
      <dialog ref={janela} className="janela-projeto vidro" aria-label={projeto ? `Site de ${projeto.nome}, modelo ${projeto.modelo}` : "Projeto"} onCancel={(e) => { e.preventDefault(); fecharProjeto(); }} onClick={(e) => { if (e.target === e.currentTarget) fecharProjeto(); }}>
        {projeto && (
          <div className="janela-corpo">
            <div className="janela-barra">
              <span className="bolinhas" aria-hidden="true"><i /><i /><i /></span>
              <span className="endereco"><span aria-hidden="true">🔒&#xFE0E;</span> {projeto.endereco}</span>
              <span className="selo">Modelo {projeto.modelo}</span>
              {projeto.obra && <span className="selo obra">Em construção</span>}
              <a className="janela-acao" href={projeto.url} target="_blank" rel="noopener noreferrer" aria-label="Abrir em nova aba">↗&#xFE0E;</a>
              <button type="button" className="janela-acao" onClick={fecharProjeto} aria-label="Fechar" autoFocus>×</button>
            </div>
            <div className="janela-tela">
              {!carregou && <span className="carregando" role="status">Carregando o site…</span>}
              <iframe src={projeto.url} title={`Site de ${projeto.nome}, modelo ${projeto.modelo}`} onLoad={() => setCarregou(true)} sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms" referrerPolicy="strict-origin-when-cross-origin" />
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
