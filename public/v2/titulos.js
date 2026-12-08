/* títulos entram linha a linha (quebra nos <br>), uma vez só */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const titulos = [...document.querySelectorAll('main .hero .chamada, main h2, main h3')];
  titulos.forEach(h => {
    const partes = h.innerHTML.split(/<br\s*\/?>/i);
    const manifesto = h.closest('.manifesto');
    h.innerHTML = partes.map((p, i) =>
      `<span class="linha"><span style="--atraso:${manifesto ? i * 1000 : i * 80}ms">${p}</span></span>`).join('');
  });
  document.documentElement.classList.add('anima');

  const entrar = el => {
    el.classList.add('entrou');
    setTimeout(() => el.classList.add('feito'), 1800);   // solta o recorte para a sombra do título
  };
  const olho = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { olho.unobserve(e.target); entrar(e.target); }
  }), { threshold: .3 });
  // espera as fontes (no máximo 1,5 s) para a entrada não acontecer com o texto ainda invisível
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(() => requestAnimationFrame(() => {
    entrar(document.querySelector('.hero'));
    titulos.filter(h => !h.closest('.hero')).forEach(h => olho.observe(h));
  }));
})();
