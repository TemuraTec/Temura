import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

/* Quebra de linha que respeita a leitura, em vez de cortar no meio de uma ideia.
   Só marca os grupos com <span class="junto">; quem impede a quebra é o CSS. */

// não fecham sentido sozinhas: ficam com a palavra seguinte
const COM_A_PROXIMA = new Set(
  (
    "a o as os um uma uns umas à às ao aos de do da dos das em no na nos nas num numa por pelo pela pelos pelas " +
    "para com sem sob sobre entre até e ou mas nem que se como quando enquanto onde quem qual quais assim " +
    "me te você seu sua seus suas nosso nossa nossos nossas meu minha respectivos " +
    "não mais muito apenas também cada todo toda todos todas duas novo nova novos novas bons diferentes " +
    "esse essa esses essas este esta nessa nesse " +
    "é são ser serão além estão estar estamos pode podem podemos precisa precisamos queremos possuem fazer partir " +
    "ajudar orientamos mantemos mantendo / & —"
  ).split(" "),
);
// completam a anterior: "momento profissional", "presença digital", "abrir mão"
const COM_A_ANTERIOR = /^([·&/—]|(profissional|profissionalmente|digital|pago|vezes|mão)[.,:;?!]?)$/i;
const FIM_DE_PAUSA = /[.,:;?!]$/;
const FIM_DE_FRASE = /[.?!]$/;
// caracteres por grupo: em coluna estreita ou letra grande, grupo longo deixa linhas curtas ou vaza
const LIMITE = 30;
function limiteDe(tag: unknown, classe: string, herdado: number) {
  if (classe === "ficha") return 14;
  if (tag === "h2" || /^(passos|projeto vidro|rotulo)$/.test(classe)) return 20;
  return herdado;
}

// texto solto dentro de caixa flex: dividido, cada pedaço viraria um item com espaço no meio
const SEM_GRUPOS = /\b(chamada|botao|projeto-ver|selo)\b/; // chamada: o título do topo foi aprovado como está
const PULA = new Set(["select", "textarea", "input", "img"]);

const presa = (palavra: string) => COM_A_PROXIMA.has(palavra.toLowerCase());

/* Grupo cheio: as palavras presas do fim descem com a próxima ("não apenas" + "onde você está"),
   parando assim que o que fica para trás termina bem. */
function quantasDescem(grupo: string[], palavra: string, limite: number) {
  let descem = 0;
  while (descem < grupo.length - 1 && presa(grupo[grupo.length - 1 - descem])) {
    if ([...grupo.slice(-descem - 1), palavra].join(" ").length > limite) break;
    descem++;
    const fim = grupo[grupo.length - 1 - descem];
    if (!presa(fim) || fim === "você") return descem;
  }
  return descem === grupo.length - 1 ? 0 : descem; // não deixa uma palavra presa sozinha
}

function agrupar(texto: string, limite: number): ReactNode {
  const palavras = texto.split(/ +/);
  const grupos: string[][] = [];
  palavras.forEach((palavra, i) => {
    const anterior = palavras[i - 1];
    const grupo = grupos[grupos.length - 1];
    const gruda =
      anterior && palavra && !FIM_DE_PAUSA.test(anterior) &&
      (presa(anterior) ||
        COM_A_ANTERIOR.test(palavra) ||
        FIM_DE_PAUSA.test(palavra) || // a última palavra não cai sozinha na outra linha
        FIM_DE_FRASE.test(palavras[i - 2] ?? "")); // nem a primeira da frase fica sozinha no fim
    if (gruda && [...grupo, palavra].join(" ").length <= limite) {
      grupo.push(palavra);
      return;
    }
    const descem = gruda ? quantasDescem(grupo, palavra, limite) : 0;
    grupos.push([...(descem ? grupo.splice(-descem) : []), palavra]);
  });
  return grupos.flatMap((g, i) => [
    i ? " " : "",
    g.length > 1 ? <span className="junto" key={i}>{g.join(" ")}</span> : g[0],
  ]);
}

function percorrer(no: ReactNode, limite = LIMITE): ReactNode {
  return Children.map(no, (filho) => {
    if (typeof filho === "string") return agrupar(filho, limite);
    if (!isValidElement(filho)) return filho;
    const el = filho as ReactElement<{ children?: ReactNode; className?: string }>;
    if (el.props.children == null || PULA.has(el.type as string) || SEM_GRUPOS.test(el.props.className ?? "")) return el;
    const dentro = percorrer(el.props.children, limiteDe(el.type, el.props.className ?? "", limite));
    return cloneElement(el, undefined, el.type === "summary" ? <span>{dentro}</span> : dentro); // summary também é flex
  });
}

export function Fluxo({ children }: { children: ReactNode }) {
  return <>{percorrer(children)}</>;
}
