"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";

// E-mail do aviso de privacidade: definir NEXT_PUBLIC_CONTACT_EMAIL no painel do Netlify.
const contato = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "[e-mail de contato]";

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
    // o flutuante sai de cena enquanto o botão do topo ou o formulário estão na tela
    const naTela = new Set<Element>();
    const olho = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? naTela.add(e.target) : naTela.delete(e.target)));
      setOculto(naTela.size > 0);
    });
    document.querySelectorAll(".hero .botao, #contato form").forEach((alvo) => olho.observe(alvo));
    return () => olho.disconnect();
  }, []);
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
          <a href="#estudio">O estúdio</a>
          <a href="#servicos">O que fazemos</a>
          <a href="#processo">Como fazemos</a>
          <a className="conversar" href="#contato"><span>Vamos conversar</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
        </nav>
      </header>
      
      <main id="conteudo">
        <section className="hero">
          <img className="poca poca-topo" data-oleo="topo" data-sem="11" src="/v2/img/poca-hero-topo.webp" alt="" width="900" height="720" />
          <img className="poca poca-base" data-oleo="base" data-sem="47" src="/v2/img/poca-hero-base.webp" alt="" width="1600" height="520" />
          <div className="conteudo">
            <h1 className="rotulo">Sites e tráfego pago para clínicas</h1>
            <div className="chamada">Sua marca.<br />O próximo<br />movimento.</div>
            <p>Sites, tráfego pago e imagem para clínicas e consultórios de saúde.</p>
            <a className="botao" href="#contato">Conte sobre a sua clínica <span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
          </div>
          <div className="rotulo contador" aria-hidden="true">01 — 05</div>
        </section>
      
        <section className="secao" id="estudio">
          <img className="poca poca-esq" data-oleo="esq" data-sem="29" src="/v2/img/poca-secao.webp" alt="" width="760" height="620" loading="lazy" />
          <div className="conteudo grade">
            <div>
              <div className="rotulo">01 / A Temura</div>
              <div className="rotulo">Crescimento exige movimento.</div>
            </div>
            <div>
              <h2>Ajudamos sua empresa a encontrar os movimentos que geram mais negócios.</h2>
              <div className="corpo">
                <p>Somos a Temura. Combinamos marketing, tecnologia e criatividade para transformar presença em oportunidade e atenção em negócio.</p>
                <p>Para nós, um site, uma campanha ou um conteúdo só fazem sentido quando ajudam sua empresa a avançar.</p>
              </div>
              <div className="rotulo fecho">Não basta parecer profissional. Sua presença digital precisa gerar negócio.</div>
              <a className="saber" href="#contato"><span>Vamos conversar sobre a clínica</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
            </div>
          </div>
        </section>
      
        <section className="secao" id="servicos">
          <div className="conteudo">
            <div className="rotulo">02 / O que fazemos · Três frentes. Uma direção.</div>
            <h2 style={{ marginTop: 24 }}>Da atenção à ação.</h2>
            <p className="abre">Criamos os pontos de contato que transformam a visibilidade em escolha.</p>
      
            <article className="servico embaixo">
              <img className="poca poca-dir poca-servico embaixo" data-oleo="dir" data-sem="63" src="/v2/img/poca-secao-dir.webp" alt="" width="760" height="620" loading="lazy" />
              <div>
                <div className="rotulo">/01 · Design que vende</div>
                <h3>Sites e landing pages para clínicas.</h3>
                <p>Seu Site não existe só para apresentar sua empresa. Ele precisa trabalhar por ela: Transformar visitas em Interesse, Interesse em Oportunidades e Oportunidades em Negócios.</p>
                <p className="destaque">Site é investimento. Todo investimento precisa gerar retorno.</p>
                <ul className="lista"><li>Estratégia focada em Vendas</li><li>Design Orientado à Negócios</li><li>Conversão &amp; Performance</li><li>Experiência Mobile</li></ul>
                <a className="saber" href="#contato"><span>Quero um site para a clínica</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
              </div>
              <aside className="ficha">
                <div className="rotulo">Presença que gera resultado</div>
                <div><strong>Feito para gerar negócios.</strong><div className="rotulo" style={{ marginTop: 18 }}>Design com estratégia.</div></div>
                <div className="rotulo">Performance · Temura / 01</div>
              </aside>
            </article>
      
            <article className="servico em-cima">
              <img className="poca poca-dir poca-servico em-cima" data-oleo="dir" data-sem="197" src="/v2/img/poca-secao-dir.webp" alt="" width="760" height="620" loading="lazy" />
              <div>
                <div className="rotulo">/02 · Tráfego que gera oportunidades</div>
                <h3>Tráfego pago para clínicas.</h3>
                <p>O objetivo não é comprar cliques. É gerar oportunidades. Planejamos, mensuramos e otimizamos campanhas para colocar sua empresa diante das Pessoas Certas — com cada decisão orientada por Dados e Resultados.</p>
                <p className="destaque">Mídia é investimento. Todo investimento precisa ter propósito de retorno.</p>
                <ul className="lista"><li>Google &amp; Meta Ads</li><li>Estratégia &amp; segmentação</li><li>Dados &amp; otimização</li></ul>
                <a className="saber" href="#contato"><span>Quero anunciar a clínica</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
              </div>
              <aside className="ficha">
                <div className="rotulo">Mídia com direção</div>
                <div><strong>Alcance é o meio</strong><strong style={{ marginTop: 14 }}>Resultado é o destino</strong></div>
                <div className="rotulo">Alcance · Temura / 02</div>
              </aside>
            </article>
      
            <article className="servico embaixo">
              <img className="poca poca-dir poca-servico embaixo" data-oleo="dir" data-sem="223" src="/v2/img/poca-secao-dir.webp" alt="" width="760" height="620" loading="lazy" />
              <div>
                <div className="rotulo">/03 · Conteúdo que aproxima</div>
                <h3>Fotos e vídeos para clínicas.</h3>
                <p>Damos forma ao que torna sua marca única. Captação de fotos e vídeos para apresentar seu negócio, seus produtos e as pessoas por trás dele.</p>
                <ul className="lista"><li>Captação de fotos &amp; vídeos</li><li>Conteúdo para redes sociais</li><li>Criativos para campanhas</li></ul>
                <a className="saber" href="#contato"><span>Quero mostrar a clínica</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
              </div>
              <aside className="ficha">
                <div className="rotulo">REC · Temura Studio</div>
                <div><strong>Outro olhar. A sua essência.</strong><div className="rotulo" style={{ marginTop: 18 }}>[ Enquadre o extraordinário ]</div></div>
                <div className="rotulo">Conexão · Temura / 03</div>
              </aside>
            </article>
          </div>
        </section>
      
        <section className="secao" id="processo">
          <img className="poca poca-esq" data-oleo="esq" data-sem="83" src="/v2/img/poca-secao.webp" alt="" width="760" height="620" loading="lazy" />
          <div className="conteudo">
            <div className="rotulo">03 / Como fazemos · Do seu momento ao próximo passo.</div>
            <h2 style={{ marginTop: 24 }}>Clareza no caminho.<br />Intenção em cada etapa.</h2>
            <ol className="passos">
              <li><div className="rotulo">01</div><h3>Escutar.</h3><p>Antes de criar, entendemos. Seu negócio, seu público e o que você quer alcançar.</p></li>
              <li><div className="rotulo">02</div><h3>Construir.</h3><p>Transformamos a estratégia em design, campanhas e conteúdo. Com você por perto.</p></li>
              <li><div className="rotulo">03</div><h3>Colocar em movimento.</h3><p>Publicamos, acompanhamos e identificamos o que pode evoluir. O lançamento é só o começo.</p></li>
            </ol>
            <a className="saber" href="#contato"><span>Começar pela conversa</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
          </div>
        </section>
      
        <section className="secao manifesto">
          <img className="poca poca-dir" data-oleo="dir" data-sem="101" src="/v2/img/poca-secao-dir.webp" alt="" width="760" height="620" loading="lazy" />
          <div className="conteudo">
            <div className="rotulo">Criatividade</div>
            <h2>Mais do mesmo?<br />Não é com a gente.</h2>
            <p>Boas ideias precisam levar a algum lugar.</p>
            <a className="botao" href="#contato">Contar a minha ideia <span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
          </div>
        </section>
      
        <section className="secao" id="duvidas">
          <img className="poca poca-esq" data-oleo="esq" data-sem="131" src="/v2/img/poca-secao.webp" alt="" width="760" height="620" loading="lazy" />
          <div className="conteudo grade">
            <div><div className="rotulo">04 / Sem complicação</div></div>
            <div>
              <h2>Antes do primeiro oi.</h2>
              <details><summary>Posso contratar apenas um serviço?</summary><p>Sim. Podemos criar apenas seu site, cuidar de uma campanha ou produzir fotos e vídeos. Também conectamos as três frentes quando isso faz sentido para o seu momento.</p></details>
              <details><summary>Como funciona o orçamento?</summary><p>Começamos entendendo seu negócio, objetivo e necessidades. Com esse contexto, desenhamos o escopo e enviamos uma proposta com entregas, prazo e investimento.</p></details>
              <details><summary>Ainda não tenho fotos ou conteúdo. Podemos começar?</summary><p>Sim. Organizamos a estrutura e a direção visual primeiro. Depois, podemos planejar a captação e desenvolver os materiais para completar seu projeto.</p></details>
              <details><summary>O site vai funcionar no celular?</summary><p>Sim. A experiência é pensada para celular, tablet e computador, com atenção à leitura, navegação e velocidade.</p></details>
              <details><summary>Vocês consideram as regras de publicidade da área da saúde?</summary><p>Sim. Cada profissão tem o seu conselho e as suas regras. Antes de publicar, conferimos com você o que a norma da sua profissão permite.</p></details>
              <a className="saber" href="#contato"><span>Tirar outra dúvida</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
            </div>
          </div>
        </section>
      
        <section className="secao ultima" id="contato">
          <div className="area">
          <img className="poca poca-esq poca-contato" data-oleo="esq" data-sem="157" src="/v2/img/poca-secao.webp" alt="" width="760" height="620" loading="lazy" />
          <div className="conteudo grade">
            <div>
              <div className="rotulo">05 / Seu próximo movimento</div>
              <div className="rotulo">Abertos a novas conexões.</div>
            </div>
            <div>
              <h2>Toda grande ideia começa com um oi.</h2>
              <p className="abre">Conte um pouco sobre a sua clínica. Vamos descobrir o que podemos criar juntos.</p>
              
              <form onSubmit={submit}>
                <label>Seu nome *<input name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>
                <label>Empresa<input name="company" autoComplete="organization" maxLength={120} /></label>
                <label>E-mail *<input type="email" name="email" autoComplete="email" required maxLength={254} /></label>
                <label>O que você tem em mente? *
                  <select name="service" required defaultValue="">
                    <option value="" disabled>Selecione um serviço</option>
                    <option value="web">Site ou landing page</option>
                    <option value="ads">Tráfego pago</option>
                    <option value="film">Fotos e vídeos</option>
                    <option value="complete">Quero conectar tudo</option>
                    <option value="talk">Vamos descobrir juntos</option>
                  </select>
                </label>
                <label className="inteiro">Conte um pouco sobre seu projeto *<textarea name="message" required minLength={10} maxLength={3000} /></label>
                <label className="armadilha" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
                <label className="inteiro aceite"><input type="checkbox" name="consent" required /><span>Concordo com o uso dos meus dados para responder a este contato, conforme o <button type="button" className="elo" onClick={() => setPrivacy(true)}>aviso de privacidade</button>.</span></label>
                <div className="inteiro">
                  <button className="botao" type="submit" disabled={status === "sending" || status === "success"}>
                    {status === "sending" ? "Enviando" : status === "success" ? "Mensagem recebida" : "Vamos começar"} <span className="seta" aria-hidden="true">↗&#xFE0E;</span>
                  </button>
                </div>
                <div className="inteiro retorno" aria-live="polite">
                  {status === "success"
                    ? "Obrigado pelo contato! Sua mensagem foi registrada para a Temura retornar pelo e-mail informado."
                    : status === "error" ? message : ""}
                </div>
              </form>
            </div>
          </div>
          </div>
          <footer>
            <a className="marca" href="#conteudo" aria-label="Temura, início"><img src="/brand/temura-simbolo-branco.png" alt="" /><span>temura<sup>®</sup></span></a>
            <div className="rotulo">© {new Date().getFullYear()} Temura. Ideias em movimento.</div>
            <div className="rotulo"><button type="button" className="elo" onClick={() => setPrivacy(true)}>Privacidade</button></div>
            <div className="rotulo">Feito com intenção. No Brasil.</div>
          </footer>
        </section>
      </main>
      <a className={oculto ? "flutuante oculto" : "flutuante"} href="#contato" tabIndex={oculto ? -1 : undefined} aria-hidden={oculto}>
        <span className="longo">Falar com a Temura</span><span className="curto">Conversar</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span>
      </a>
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
        <p>O formulário pede nome, e-mail, empresa (opcional), serviço de interesse e mensagem. Usamos esses dados só para avaliar o seu pedido e responder a você. Fazemos isso com o consentimento que você dá ao marcar a caixa antes de enviar. Sem ele, não conseguimos receber o seu contato pelo formulário.</p>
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
