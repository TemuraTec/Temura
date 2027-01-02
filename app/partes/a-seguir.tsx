import Link from "next/link";
import { paginas } from "./paginas";

/** Convite para a página seguinte, na ordem do menu. */
export function ASeguir({ n }: { n: string }) {
  const p = paginas[paginas.findIndex((x) => x.n === n) + 1];
  return (
    <nav className="a-seguir" aria-label="Próxima página">
      <Link href={p.href}>
        <span className="rotulo">A seguir · {p.n}</span>
        <span className="a-seguir-nome">{p.nome}</span>
        <span className="seta" aria-hidden="true">↗&#xFE0E;</span>
      </Link>
    </nav>
  );
}
