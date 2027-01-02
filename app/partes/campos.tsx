"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { getCountries, getCountryCallingCode, isSupportedCountry, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/max";
import { emailValido, mascara, telefoneE164 } from "../../server/validation";

// O erro aparece quando o cursor sai do campo. setCustomValidity também segura o envio.
function useErro(mensagem: string) {
  const ref = useRef<HTMLInputElement>(null);
  const [saiu, setSaiu] = useState(false);
  useEffect(() => ref.current?.setCustomValidity(mensagem), [mensagem]);
  return { ref, erro: saiu ? mensagem : "", onBlur: () => setSaiu(true) };
}

export function CampoEmail() {
  const [valor, setValor] = useState("");
  const { ref, erro, onBlur } = useErro(valor && !emailValido(valor) ? "Digite um e-mail válido, como nome@exemplo.com." : "");
  return (
    <div className="campo">
      <label htmlFor="email">E-mail *</label>
      <input ref={ref} id="email" type="email" name="email" autoComplete="email" placeholder="Seu melhor e-mail" required maxLength={254} value={valor} onChange={(e) => setValor(e.target.value)} onBlur={onBlur} aria-invalid={!!erro} aria-describedby="erro-email" />
      <span id="erro-email" className="erro" aria-live="polite">{erro}</span>
    </div>
  );
}

const semAcento = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const Bandeira = ({ pais }: { pais: string }) => <img src={`/v2/bandeiras/${pais}.svg`} alt="" width={24} height={16} loading="lazy" />;

function listaDePaises() {
  const nomes = new Intl.DisplayNames("pt-BR", { type: "region" });
  return getCountries()
    .map((codigo) => ({ codigo, nome: nomes.of(codigo) ?? codigo, ddi: "+" + getCountryCallingCode(codigo) }))
    .sort((a, b) => (a.codigo === "BR" ? -1 : b.codigo === "BR" ? 1 : a.nome.localeCompare(b.nome, "pt-BR")));
}

export function CampoTelefone() {
  const [pais, setPais] = useState<CountryCode>("BR");
  const [valor, setValor] = useState("");
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const [ativo, setAtivo] = useState(0);
  const escolheu = useRef(false);
  const numero = telefoneE164(valor, pais);
  const nomeDoPais = new Intl.DisplayNames("pt-BR", { type: "region" }).of(pais);
  const { ref, erro, onBlur } = useErro(valor && !numero ? `Número inválido para o país escolhido (${nomeDoPais}). Confira e tente de novo.` : "");

  // Sugere o país pelo IP; se falhar, ou se a pessoa já escolheu ou digitou, não mexe.
  useEffect(() => {
    fetch("/api/pais")
      .then((r) => r.json())
      .then(({ pais }) => {
        if (!escolheu.current && pais && isSupportedCountry(pais)) setPais(pais);
      })
      .catch(() => {});
  }, []);

  function digitar(v: string, cursorNoFim: boolean) {
    escolheu.current = true;
    // Número colado ou preenchido com o DDI: troca o país sozinho.
    const completo = v.startsWith("+") ? parsePhoneNumberFromString(v) : undefined;
    if (completo?.isValid() && completo.country) {
      setPais(completo.country);
      setValor(completo.formatNational());
    } else setValor(cursorNoFim ? mascara(v, valor, pais) : v);
  }

  const opcoes = aberto ? listaDePaises().filter((p) => semAcento(`${p.nome} ${p.ddi} ${p.codigo}`).includes(semAcento(busca.trim()))) : [];

  function escolher(codigo: CountryCode) {
    escolheu.current = true;
    setPais(codigo);
    setValor(mascara(valor.replace(/\D/g, ""), "", codigo));
    setAberto(false);
    ref.current?.focus();
  }

  function teclas(e: KeyboardEvent) {
    if (e.key === "Escape") setAberto(false);
    else if (e.key === "Enter") {
      e.preventDefault();
      if (opcoes[ativo]) escolher(opcoes[ativo].codigo);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const novo = Math.max(0, Math.min(opcoes.length - 1, ativo + (e.key === "ArrowDown" ? 1 : -1)));
      setAtivo(novo);
      document.getElementById("pais-" + opcoes[novo]?.codigo)?.scrollIntoView({ block: "nearest" });
    }
  }

  return (
    <div className="campo">
      <label htmlFor="whatsapp">WhatsApp *</label>
      <div className="fone" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setAberto(false); }}>
        <button type="button" className="ddi" aria-haspopup="listbox" aria-expanded={aberto} aria-label={`País e DDI: ${nomeDoPais} +${getCountryCallingCode(pais)}`} onClick={() => { setBusca(""); setAtivo(0); setAberto(!aberto); }}>
          <Bandeira pais={pais} /> +{getCountryCallingCode(pais)} <span aria-hidden="true">▾</span>
        </button>
        <input ref={ref} id="whatsapp" type="tel" autoComplete="tel" inputMode="tel" placeholder={pais === "BR" ? "(DD) 90000-0000" : "Número com código de área"} required maxLength={20} value={valor} onChange={(e) => digitar(e.target.value, e.target.selectionStart === e.target.value.length)} onBlur={onBlur} aria-invalid={!!erro} aria-describedby="erro-whatsapp" />
        {aberto && (
          <div className="paises">
            <input autoFocus role="combobox" aria-expanded="true" aria-controls="lista-paises" aria-activedescendant={opcoes[ativo] && "pais-" + opcoes[ativo].codigo} aria-label="Buscar país ou DDI" placeholder="Buscar país ou DDI" value={busca} onChange={(e) => { setBusca(e.target.value); setAtivo(0); }} onKeyDown={teclas} />
            <ul id="lista-paises" role="listbox" tabIndex={-1}>
              {opcoes.map((p, i) => (
                <li key={p.codigo} id={"pais-" + p.codigo} role="option" aria-selected={i === ativo} onMouseDown={(e) => e.preventDefault()} onClick={() => escolher(p.codigo)}>
                  <Bandeira pais={p.codigo} /> <span>{p.nome}</span> <span>{p.ddi}</span>
                </li>
              ))}
              {!opcoes.length && <li>Nenhum país encontrado.</li>}
            </ul>
          </div>
        )}
      </div>
      <input type="hidden" name="whatsapp" value={numero ?? ""} />
      <span id="erro-whatsapp" className="erro" aria-live="polite">{erro}</span>
    </div>
  );
}
