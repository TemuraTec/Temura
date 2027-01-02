/* Entradas ao rolar: títulos linha a linha (quebra nos <br>) e blocos que sobem de leve, uma vez só.
   Nada prende a rolagem. A cada troca de página, a casca do site chama atualizar(). */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const TITULOS = 'main .hero .chamada, main h1:not(.rotulo), main h2:not(.rotulo), main h3';
  const BLOCOS = 'main .corpo p, main .abre, main .servico p, main .lista li, main .ficha, main .indice li, main .passos li > p, main details, main .carrossel, main .etapas li, main .projeto-largo, main form > *, main .a-seguir';

  const entrar = el => {
    el.classList.add('entrou');
    setTimeout(() => el.classList.add('feito'), 1800);   // solta o recorte para a sombra do título
  };
  const olho = new IntersectionObserver(es => {
    let ordem = 0;
    es.forEach(e => {
      if (!e.isIntersecting) return;
      olho.unobserve(e.target);
      // blocos que aparecem juntos entram um depois do outro
      if (e.target.classList.contains('sobe')) e.target.style.setProperty('--atraso', `${Math.min(ordem++, 6) * 60}ms`);
      entrar(e.target);
    });
  }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });

  function atualizar() {
    olho.disconnect();
    const titulos = [...document.querySelectorAll(TITULOS)];
    titulos.forEach(h => {
      if (h.querySelector('.linha')) return;
      const partes = h.innerHTML.split(/<br\s*\/?>/i);
      h.innerHTML = partes.map((p, i) =>
        `<span class="linha"><span style="--atraso:${i * 80}ms">${p}</span></span>`).join('');
    });
    const blocos = [...document.querySelectorAll(BLOCOS)];
    blocos.forEach(b => b.classList.add('sobe'));
    const hero = document.querySelector('main .hero');
    if (hero) requestAnimationFrame(() => entrar(hero));
    [...titulos.filter(h => !h.closest('.hero')), ...blocos].forEach(el => olho.observe(el));
  }
  window.titulos = { atualizar };

  // na chegada, espera as fontes (no máximo 1,5 s) para a entrada não acontecer com o texto ainda invisível
  document.documentElement.classList.add('anima');
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(atualizar);
})();
