/* Formato da página em blocos, para quem está com conexão ruim. O CSS só o mostra depois de um
   instante de espera (globals.css): em conexão boa ele nem chega a aparecer. */
export function Esqueleto({ classe = "", aviso }: { classe?: string; aviso?: string }) {
  return (
    <span className={`esqueleto ${classe}`} role={aviso ? "status" : undefined} aria-label={aviso} aria-hidden={aviso ? undefined : true}>
      <i /><i /><i /><i /><i /><i />
    </span>
  );
}
