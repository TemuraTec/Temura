"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Fluxo } from "../fluxo";
import { CampoEmail, CampoTelefone } from "./campos";
import { PRIVACIDADE } from "./paginas";

// servico: o que já vem escolhido em "O que você está buscando?" (cada página de serviço marca o seu)
// Navegador sem field-sizing (CSS): a altura acompanha o texto por aqui.
function crescer({ currentTarget: caixa }: { currentTarget: HTMLTextAreaElement }) {
  if (CSS.supports("field-sizing", "content")) return;
  caixa.style.height = "auto";
  caixa.style.height = caixa.scrollHeight + "px";
}

export function Formulario({ servico = "" }: { servico?: "" | "web" | "ads" }) {
  const started = useRef(0);
  const key = useRef("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [envio, setEnvio] = useState(0); // troca a chave dos campos para limpá-los depois do envio
  useEffect(() => {
    started.current = Date.now();
    key.current = crypto.randomUUID();
  }, []);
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
      setEnvio((n) => n + 1);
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
    <Fluxo>
      <form onSubmit={submit}>
        <label>Seu nome *<input name="name" autoComplete="name" placeholder="Como podemos chamar você?" required minLength={2} maxLength={100} /></label>
        <label>Sua profissão ou especialidade *<input name="profession" placeholder="Sua área da saúde" required minLength={2} maxLength={120} /></label>
        <label>Clínica ou consultório<input name="company" autoComplete="organization" placeholder="Se aplicável" maxLength={120} /></label>
        <CampoTelefone key={"tel" + envio} />
        <CampoEmail key={"email" + envio} />
        <label>O que você está buscando? *
          <select name="service" required defaultValue={servico}>
            <option value="" disabled>Selecione</option>
            <option value="web">Desenvolvimento de site</option>
            <option value="ads">Tráfego pago</option>
            <option value="complete">Site e tráfego pago</option>
            <option value="talk">Ainda não sei. Preciso de orientação.</option>
          </select>
        </label>
        <label className="inteiro">Conte um pouco sobre seu momento profissional *<textarea key={"msg" + envio} rows={1} onInput={crescer} name="message" placeholder="Seus desafios, objetivos e o que gostaria de construir. Não inclua dados de pacientes." required minLength={10} maxLength={3000} /></label>
        <p className="inteiro">Não inclua informações ou dados pessoais de pacientes.</p>
        <label className="armadilha" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        <label className="inteiro aceite"><input type="checkbox" name="consent" required /><span>Concordo com o uso dos meus dados para responder a este contato, conforme o <a className="elo" href={PRIVACIDADE}>aviso de privacidade</a>.</span></label>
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
    </Fluxo>
  );
}
