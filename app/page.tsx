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
          <a href="#estudio">A Temura</a>
          <a href="#servicos">Serviços</a>
          <a href="#processo">Como funciona</a>
          <a className="conversar" href="#contato"><span>Vamos conversar</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
        </nav>
      </header>
      
      <main id="conteudo">
        <section className="hero">
          <img className="poca poca-topo" data-oleo="topo" data-sem="11" src="/v2/img/poca-hero-topo.webp" alt="" width="900" height="720" />
          <img className="poca poca-base" data-oleo="base" data-sem="47" src="/v2/img/poca-hero-base.webp" alt="" width="1600" height="520" />
          <div className="conteudo">
            <h1 className="rotulo">Sites e tráfego para clínicas e profissionais de saúde</h1>
            <div className="chamada">Você cuida de pessoas.<br />Mas elas conseguem<br />te encontrar?</div>
            <p>Criamos seu site e suas campanhas para que seu trabalho apareça e seja entendido.</p>
            <a className="botao" href="#contato">Vamos conversar <span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
          </div>
          <div className="rotulo contador" aria-hidden="true">01 — 05</div>
        </section>
      
        <section className="secao" id="estudio">
          <img className="poca poca-esq" data-oleo="esq" data-sem="29" src="/v2/img/poca-secao.webp" alt="" width="760" height="620" loading="lazy" />
          <div className="conteudo grade">
            <div>
              <div className="rotulo">01 / A Temura</div>
            </div>
            <div>
              <h2>Não basta ser excelente.<br />É preciso ser visto.</h2>
              <div className="corpo">
                <p>Dominar o que se faz leva anos. Mostrar isso em poucas palavras é outro desafio.</p>
                <p>Você tem um conhecimento que transforma vidas. Nós encontramos as palavras e o design que ajudam essas vidas a chegar até você.</p>
              </div>
              <div className="rotulo fecho">Sua excelência, bem apresentada. Esse é o trabalho da Temura.</div>
              <a className="saber" href="#contato"><span>Vamos conversar</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
            </div>
          </div>
        </section>
      
        <section className="secao" id="servicos">
          <div className="conteudo">
            <div className="rotulo">02 / Serviços</div>
            <h2 style={{ marginTop: 24 }}>Há quem precise do que você faz.</h2>
            <p className="abre">E essa pessoa pode estar procurando agora, sem saber que você existe.</p>
            <p className="abre">A Temura constrói a ponte, com um site que apresenta seu trabalho e campanhas que levam até ele.</p>
            <p className="abre destaque">Você é a solução. Nós somos a ponte.</p>
      
            <article className="servico embaixo">
              <img className="poca poca-dir poca-servico embaixo" data-oleo="dir" data-sem="63" src="/v2/img/poca-secao-dir.webp" alt="" width="760" height="620" loading="lazy" />
              <div>
                <div className="rotulo">/01 · Sites</div>
                <h3>Seu site precisa trabalhar por você.</h3>
                <p>Ele não existe só para expor o que você faz.</p>
                <p>Foi feito para transformar visita em interesse, interesse em confiança e confiança em conversa.</p>
                <p className="destaque">Você conta, nós escrevemos, e você aprova.</p>
                <ul className="lista"><li>Texto escrito por nós</li><li>Design com a sua identidade</li><li>Contato em um clique</li><li>Funciona bem no celular</li></ul>
                <a className="saber" href="#contato"><span>Vamos conversar</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
              </div>
              <aside className="ficha">
                <div className="rotulo">Sites</div>
                <div><strong>Confiança começa antes da conversa.</strong></div>
                <div className="rotulo">Temura / 01</div>
              </aside>
            </article>
      
            <article className="servico em-cima">
              <img className="poca poca-dir poca-servico em-cima" data-oleo="dir" data-sem="197" src="/v2/img/poca-secao-dir.webp" alt="" width="760" height="620" loading="lazy" />
              <div>
                <div className="rotulo">/02 · Tráfego pago</div>
                <h3>Não espere que te encontrem por acaso.</h3>
                <p>Seu site mostra quem você é. Mas as pessoas precisam chegar até ele.</p>
                <p>Com o tráfego, apresentamos seu trabalho a quem pode precisar dele.</p>
                <p className="destaque">O site apresenta. O tráfego leva até ele.</p>
                <p className="nota">Cada anúncio respeita os limites da publicidade em saúde. Resultados variam e não são garantidos.</p>
                <ul className="lista"><li>Anúncios no Google e na Meta</li><li>Público definido com você</li><li>Números às claras</li></ul>
                <a className="saber" href="#contato"><span>Vamos conversar</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
              </div>
              <aside className="ficha">
                <div className="rotulo">Tráfego pago</div>
                <div><strong>Alcance com cuidado.</strong></div>
                <div className="rotulo">Temura / 02</div>
              </aside>
            </article>
          </div>
        </section>
      
        <section className="secao" id="processo">
          <img className="poca poca-esq" data-oleo="esq" data-sem="83" src="/v2/img/poca-secao.webp" alt="" width="760" height="620" loading="lazy" />
          <div className="conteudo">
            <div className="rotulo">03 / Como funciona</div>
            <h2 style={{ marginTop: 24 }}>Começa com uma conversa.<br />Vai ao ar com o seu sim.</h2>
            <p className="abre">Entre os dois, o trabalho é nosso.</p>
            <ol className="passos">
              <li><div className="rotulo">01</div><h3>Conversa.</h3><p>Conhecemos você e o seu trabalho.</p></li>
              <li><div className="rotulo">02</div><h3>Criação.</h3><p>Textos, design e campanhas.</p></li>
              <li><div className="rotulo">03</div><h3>Aprovação.</h3><p>Você revisa, e publicamos.</p></li>
            </ol>
            <p className="abre destaque">Você não precisa entender de internet para estar nela.</p>
            <a className="saber" href="#contato"><span>Vamos conversar</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
          </div>
        </section>
      
        <section className="secao manifesto">
          <img className="poca poca-dir" data-oleo="dir" data-sem="101" src="/v2/img/poca-secao-dir.webp" alt="" width="760" height="620" loading="lazy" />
          <div className="conteudo">
            <h2>O herói aqui é você.</h2>
            <p>Nós construímos a ponte, sem promessa fácil.</p>
            <a className="botao" href="#contato">Vamos conversar <span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
          </div>
        </section>
      
        <section className="secao" id="duvidas">
          <img className="poca poca-esq" data-oleo="esq" data-sem="131" src="/v2/img/poca-secao.webp" alt="" width="760" height="620" loading="lazy" />
          <div className="conteudo grade">
            <div><div className="rotulo">04 / Perguntas frequentes</div></div>
            <div>
              <h2>Antes da nossa primeira conversa.</h2>
              <details><summary>Posso contratar apenas um serviço?</summary><p>Sim. Pode ser só o site ou só o tráfego. Juntos, eles completam a ponte: o site apresenta, e o tráfego leva até ele.</p></details>
              <details><summary>Como funciona o orçamento?</summary><p>Começa com uma conversa. Depois você recebe uma proposta com o que será entregue, o prazo e o valor.</p></details>
              <details><summary>Ainda não tenho fotos ou textos. Podemos começar?</summary><p>Sim. Os textos do site são com a gente, e você aprova. Não fazemos fotos nem vídeos, então combinamos com você as imagens.</p></details>
              <details><summary>O site vai funcionar no celular?</summary><p>Sim. Funciona bem no celular, no tablet e no computador.</p></details>
              <details><summary>E as regras do meu conselho?</summary><p>Cada profissão tem regras próprias de publicidade. Avisamos o que precisa de conferência, e nada vai ao ar sem o seu sim.</p></details>
              <details><summary>Vocês garantem mais pacientes?</summary><p>Não. Ninguém pode garantir isso. Nós construímos a ponte e, no tráfego, mostramos os números às claras.</p></details>
              <a className="saber" href="#contato"><span>Vamos conversar</span><span className="seta" aria-hidden="true">↗&#xFE0E;</span></a>
            </div>
          </div>
        </section>
      
        <section className="secao ultima" id="contato">
          <div className="area">
          <img className="poca poca-esq poca-contato" data-oleo="esq" data-sem="157" src="/v2/img/poca-secao.webp" alt="" width="760" height="620" loading="lazy" />
          <div className="conteudo grade">
            <div>
              <div className="rotulo">05 / Contato</div>
            </div>
            <div>
              <h2>Vamos construir a sua ponte?</h2>
              <p className="abre">Conte sobre o seu trabalho. Essa conversa é o primeiro passo.</p>
              
              <form onSubmit={submit}>
                <label>Seu nome *<input name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>
                <label>Clínica ou consultório<input name="company" autoComplete="organization" maxLength={120} /></label>
                <label>E-mail *<input type="email" name="email" autoComplete="email" required maxLength={254} /></label>
                <label>O que você procura? *
                  <select name="service" required defaultValue="">
                    <option value="" disabled>Selecione</option>
                    <option value="web">Site ou landing page</option>
                    <option value="ads">Tráfego pago</option>
                    <option value="complete">Site e tráfego</option>
                    <option value="talk">Ainda não sei</option>
                  </select>
                </label>
                <label className="inteiro">Conte um pouco (não inclua dados de pacientes) *<textarea name="message" required minLength={10} maxLength={3000} /></label>
                <label className="armadilha" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
                <label className="inteiro aceite"><input type="checkbox" name="consent" required /><span>Concordo com o uso dos meus dados para responder a este contato, conforme o <button type="button" className="elo" onClick={() => setPrivacy(true)}>aviso de privacidade</button>.</span></label>
                <div className="inteiro">
                  <button className="botao" type="submit" disabled={status === "sending" || status === "success"}>
                    {status === "sending" ? "Enviando" : status === "success" ? "Mensagem recebida" : "Vamos conversar"} <span className="seta" aria-hidden="true">↗&#xFE0E;</span>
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
