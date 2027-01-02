// E-mail do aviso de privacidade. NEXT_PUBLIC_CONTACT_EMAIL (variável de build) troca o endereço.
const contato = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "temuratec@gmail.com";

// Texto único do aviso: aparece na janela do formulário (page.tsx) e em /politica-de-privacidade.
// e-&#8288;mail: caractere invisível que impede a quebra de linha no hífen.
export function Aviso({ Titulo }: { Titulo: "h1" | "h2" }) {
  return (
    <>
      <span className="rotulo">TEMURA / PRIVACIDADE</span>
      <Titulo id="privacy-title">Seu contato,<br />com cuidado.</Titulo>
      <p>O formulário pede nome, profissão ou especialidade, WhatsApp, e-&#8288;mail, empresa (opcional), serviço de interesse e mensagem. Usamos esses dados só para avaliar o seu pedido e responder a você. Fazemos isso com o consentimento que você dá ao marcar a caixa antes de enviar. Sem ele, não conseguimos receber o seu contato pelo formulário.</p>
      <p>Quem responde por esses dados é a Temura. Para falar sobre eles, escreva para {contato}.</p>
      <p>O seu contato chega à Temura por e-&#8288;mail e fica na nossa caixa de entrada por 12 meses depois do último contato. No caminho, passa por duas empresas estrangeiras: a Cloudflare, que hospeda o site, e o Resend, que faz o envio. Por isso, os seus dados podem ser processados fora do Brasil, principalmente nos Estados Unidos. Para proteger o site contra abuso, a hospedagem também processa o seu endereço IP, usado ainda para sugerir o país do seu telefone no formulário.</p>
      <p>Não vendemos os seus dados nem usamos este formulário para colocar você em listas de marketing. Este site não instala cookies de publicidade.</p>
      <p>A qualquer momento, você pode pedir: confirmação de que tratamos os seus dados, acesso, correção, anonimização, bloqueio ou exclusão, portabilidade, informação sobre com quem eles foram compartilhados e a retirada do consentimento. É só escrever para o e-&#8288;mail acima. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).</p>
      <p>Não envie senhas, documentos ou dados de saúde pelo formulário.</p>
      <p>Atualizado em janeiro de 2027.</p>
    </>
  );
}
