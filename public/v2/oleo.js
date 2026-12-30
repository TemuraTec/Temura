/* Óleo líquido: o mesmo algoritmo de gerar_texturas.py rodando na placa de vídeo.
   A rolagem empurra o fluxo; com inércia, o líquido ainda escorre um pouco depois de parar.
   Sem WebGL2 ou com prefers-reduced-motion, fica a imagem WebP parada. */
(() => {
  const parado = matchMedia('(prefers-reduced-motion: reduce)');
  if (parado.matches) return;

  // AJUSTES
  const FORCA_ROLAGEM = .0021;   // quanto o líquido anda por pixel rolado
  const INERCIA = .045;          // menor = mais "viscoso"
  const DERIVA = .028;           // movimento próprio, mesmo sem rolar (por segundo)
  const FORCA_ESPALHADO = .55;   // opacidade do óleo solto; ele usa só tons escuros, sem cristas claras
  const CELULAR = innerWidth <= 600;
  const RESOLUCAO = CELULAR ? .45 : .7;   // fração do tamanho da imagem
  const PAUSA_PARADO = CELULAR ? 62 : 32; // ms entre quadros sem rolagem (~15 ou ~30 por segundo)

  const DESCANSA = 3800, FREIA = 1000;    // ms sem rolagem até o líquido começar a parar, e quanto leva parando (até 5 s: WCAG 2.2.2)

  // ONDA (troca de página): nasce no toque, cobre a tela e passa
  const ONDA_COBRE = 420;        // ms até cobrir tudo
  const ONDA_PASSA = 540;        // ms para revelar a página nova
  const ONDA_RESOLUCAO = CELULAR ? .4 : .45;

  // um formato por posição; a semente de cada poça vem do data-sem no HTML
  // P = [centro x, centro y, raio x, raio y]; livres = [esquerda, direita, cima, baixo]
  const POCAS = {
    topo: { p: [900, 320, 540, 230],  livres: [1, 0, 1, 1] },
    base: { p: [1220, 540, 760, 290], livres: [1, 0, 1, 0] },
    esq:  { p: [0, 620, 440, 290],    livres: [0, 1, 1, 0] },
    dir:  { p: [760, 620, 440, 290],  livres: [1, 0, 1, 0] },
  };

  const VERT = `#version 300 es
  in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

  // funções comuns ao fundo e à onda
  const COMUM = `#version 300 es
  precision highp float; precision highp int;
  uniform vec2 tam, tela; uniform vec4 P, livres; uniform int sem; uniform float t, desl, solto;
  out vec4 cor;
  float rnd(ivec2 c, int s){
    uint h = uint(c.x)*374761393u + uint(c.y)*668265263u + uint(s)*982451653u;
    h = (h ^ (h >> 13u)) * 1274126177u;
    return float(h ^ (h >> 16u)) / 4294967295.;
  }
  float noise(vec2 x, int s){
    ivec2 i = ivec2(floor(x)); vec2 f = fract(x), u = f*f*(3.-2.*f);
    float a = rnd(i,s), b = rnd(i+ivec2(1,0),s), c = rnd(i+ivec2(0,1),s), d = rnd(i+ivec2(1,1),s);
    return a + (b-a)*u.x + (c-a)*u.y + (a-b-c+d)*u.x*u.y;
  }
  float fbm(vec2 x, int s, int o){
    float soma = 0., amp = .5;
    for(int k=0;k<o;k++){ soma += amp*noise(x,s+k); x = vec2(1.6*x.x+1.2*x.y, -1.2*x.x+1.6*x.y); amp *= .5; }
    return soma/(1.-pow(.5,float(o)));
  }
  // óleo solto: só os tons escuros da rampa (petróleo, roxo, vinho e vermelho rebaixado)
  vec3 filmeEscuro(float d){
    vec3 R[8] = vec3[8](vec3(11,26,34), vec3(18,86,107), vec3(11,26,34), vec3(42,27,58),
                        vec3(122,27,46), vec3(150,38,32), vec3(122,27,46), vec3(42,27,58));
    float p = mod(d/70., 8.); int i = int(p) % 8;
    return mix(R[i], R[(i+1)%8], smoothstep(0.,1.,fract(p)));
  }
  vec3 filme(float d){
    vec3 R[8] = vec3[8](vec3(11,26,34), vec3(18,86,107), vec3(127,196,207), vec3(244,243,239),
                        vec3(232,162,122), vec3(250,60,49), vec3(122,27,46), vec3(42,27,58));
    float p = mod(d/70., 8.); int i = int(p) % 8;
    return mix(R[i], R[(i+1)%8], smoothstep(0.,1.,fract(p)));
  }
`;

  const FRAG = COMUM + `
  void main(){
    vec2 px = vec2(gl_FragCoord.x, tela.y - gl_FragCoord.y) * (tam/tela);
    float x = px.x, y = px.y;
    px.y += desl;                       // óleo solto: o campo acompanha a rolagem
    if(solto > 0.) y = px.y;
    vec2 uv = vec2((x*.92+y*.39)/760., (y*.92-x*.39)/430.);
    // o tempo entra em cada dobra do espaço, em direções diferentes: é isso que faz parecer líquido
    float qx = fbm(uv + vec2(.55,.20)*t, sem, 2);
    float qy = fbm(uv + vec2(5.2,1.3) + vec2(-.25,.45)*t, sem+9, 2);
    float rx = fbm(uv + 3.2*vec2(qx,qy) + vec2(1.7,9.2) + vec2(.30,-.15)*t, sem+17, 2);
    float ry = fbm(uv + 3.2*vec2(qx,qy) + vec2(8.3,2.8) + vec2(.10,.35)*t, sem+23, 2);
    float f = fbm(uv + 3.0*vec2(rx), sem+31, 3);
    vec2 d = (px + (vec2(rx,ry)-.5)*620. - P.xy) / P.zw;
    float m = 1. - smoothstep(.45, 1.15, length(d));
    if(livres.x > .5) m *= smoothstep(0.,150., x);
    if(livres.y > .5) m *= smoothstep(0.,150., tam.x-x);
    if(livres.z > .5) m *= smoothstep(0.,150., y);
    if(livres.w > .5) m *= smoothstep(0.,150., tam.y-y);
    // óleo solto: manchas independentes pela tela inteira, nunca uma faixa contínua
    if(solto > 0.) m = smoothstep(.47, .70, fbm(px/vec2(520.,430.) + 1.5*vec2(rx,ry) + vec2(.12,-.09)*t, sem+77, 3));
    float g1 = noise(px/3.1, 71), g2 = noise(px/9., 72), g3 = rnd(ivec2(px), 73);
    vec3 c = filme(120. + f*1750. + rx*380. + (g2-.5)*7.);
    float veio = .34 + 1.15*smoothstep(.28,.72, fbm(uv*1.2 + 2.2*vec2(ry,rx), sem+53, 2));
    float a = clamp(m*veio*(1.03-.10*g1), 0., 1.);
    float luz = pow(1.-abs(sin(f*21.+qy*7.)), 14.) * smoothstep(.42,.70,ry) * 85. * m;
    if(solto > 0.){ c = filmeEscuro(120. + f*1750. + rx*380.); luz = 0.; }
    vec3 rgb = clamp((c*.98 + g3*5. + luz)/255., 0., 1.);
    if(solto > 0.) a *= solto;
    cor = vec4(rgb*a, a);
  }`;

  // onda: anel de óleo entre duas bordas que crescem a partir do toque; as cores vivas ficam só perto das bordas
  const FRAG_ONDA = COMUM + `
  uniform vec4 onda;   // x, y do toque; raio da frente; raio de trás
  void main(){
    vec2 px = vec2(gl_FragCoord.x, tela.y - gl_FragCoord.y) * (tam/tela);
    vec2 uv = vec2((px.x*.92+px.y*.39)/760., (px.y*.92-px.x*.39)/430.);
    float qx = fbm(uv + vec2(.55,.20)*t, sem, 2);
    float qy = fbm(uv + vec2(5.2,1.3) + vec2(-.25,.45)*t, sem+9, 2);
    float rx = fbm(uv + 3.2*vec2(qx,qy) + vec2(1.7,9.2), sem+17, 2);
    float ry = fbm(uv + 3.2*vec2(qx,qy) + vec2(8.3,2.8), sem+23, 2);
    float f = fbm(uv + 3.0*vec2(rx), sem+31, 3);
    float d = length(px - onda.xy) + (rx - .5)*420. + (ry - .5)*180.;
    float a = smoothstep(onda.z, onda.z - 26., d) * smoothstep(onda.w - 26., onda.w, d);
    float borda = max(smoothstep(300., 0., onda.z - d), smoothstep(300., 0., d - onda.w));
    float cor1 = 120. + f*1750. + rx*380.;
    vec3 c = mix(filmeEscuro(cor1)*.62, filme(cor1), borda*.85);
    c += pow(1.-abs(sin(f*21.+qy*7.)), 14.) * smoothstep(.42,.70,ry) * 85. * borda;
    c = clamp((c + rnd(ivec2(px), 73)*7.)/255., 0., 1.);
    cor = vec4(c*a, a);
  }`;

  // um único contexto WebGL desenha todas as poças; cada uma recebe a cópia num canvas comum
  // (navegadores de celular limitam quantos contextos WebGL uma página pode ter)
  const motor = document.createElement('canvas');
  const gl = motor.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  const medida = img => [Math.round(img.getAttribute('width') * RESOLUCAO), Math.round(img.getAttribute('height') * RESOLUCAO)];
  // o motor cresce até a maior peça que já precisou desenhar
  function caber(w, h) {
    if (motor.width < w) motor.width = w;
    if (motor.height < h) motor.height = h;
  }
  const ESCALA_SOLTO = CELULAR ? .4 : .45;
  const fundo = document.createElement('canvas');
  fundo.className = 'oleo-solto'; fundo.setAttribute('aria-hidden', 'true');
  document.body.prepend(fundo);
  const ctxFundo = fundo.getContext('2d');
  function medirFundo() {
    fundo.width = Math.round(innerWidth * ESCALA_SOLTO); fundo.height = Math.round(innerHeight * ESCALA_SOLTO);
    caber(fundo.width, fundo.height);
  }
  medirFundo();

  function programa(frag, nomes) {
    const prog = gl.createProgram();
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(tipo); gl.shaderSource(s, fonte); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; }
      gl.attachShader(prog, s);
    }
    gl.bindAttribLocation(prog, 0, 'a');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return null; }
    return { prog, u: Object.fromEntries(nomes.map(n => [n, gl.getUniformLocation(prog, n)])) };
  }
  const oleo = programa(FRAG, ['tam', 'tela', 'P', 'livres', 'sem', 't', 'desl', 'solto']);
  const ondaGl = programa(FRAG_ONDA, ['tam', 'tela', 'sem', 't', 'onda']);
  if (!oleo || !ondaGl) return;
  const u = oleo.u;
  gl.useProgram(oleo.prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  function criar(img) {
    const cfg = POCAS[img.dataset.oleo], sem = +img.dataset.sem;
    const W = +img.getAttribute('width'), H = +img.getAttribute('height'), [w, h] = medida(img);
    caber(w, h);
    const tela = document.createElement('canvas');
    tela.width = w; tela.height = h; tela.className = img.className; tela.setAttribute('aria-hidden', 'true');
    const ctx = tela.getContext('2d');
    img.after(tela); img.style.display = 'none';
    return { tela, img, visivel: false, desenhar(t) {
      gl.viewport(0, 0, w, h);
      gl.uniform2f(u.tam, W, H); gl.uniform2f(u.tela, w, h);
      gl.uniform4fv(u.P, cfg.p); gl.uniform4fv(u.livres, cfg.livres); gl.uniform1i(u.sem, sem);
      gl.uniform1f(u.t, t); gl.uniform1f(u.desl, 0); gl.uniform1f(u.solto, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(motor, 0, motor.height - h, w, h, 0, 0, w, h);   // o WebGL conta de baixo para cima
    } };
  }

  const solto = { visivel: true, desenhar(t) {
    const w = fundo.width, h = fundo.height;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(u.tam, innerWidth, innerHeight); gl.uniform2f(u.tela, w, h);
    gl.uniform4fv(u.P, [0, 0, 1, 1]); gl.uniform4fv(u.livres, [0, 0, 0, 0]); gl.uniform1i(u.sem, 5);
    gl.uniform1f(u.t, t); gl.uniform1f(u.desl, scrollY * .6); gl.uniform1f(u.solto, FORCA_ESPALHADO);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ctxFundo.clearRect(0, 0, w, h);
    ctxFundo.drawImage(motor, 0, motor.height - h, w, h, 0, 0, w, h);
  } };
  let tempo = scrollY * FORCA_ROLAGEM;   // posição atual do líquido
  addEventListener('resize', () => { medirFundo(); solto.desenhar(tempo); });

  // só desenha o que está na tela
  let pocas = [];
  const olho = new IntersectionObserver(es => es.forEach(e => {
    const p = pocas.find(p => p.tela === e.target); if (p) p.visivel = e.isIntersecting;
  }), { rootMargin: '100px' });
  // os cartões de vidro refazem o desfoque a cada quadro do fundo: com eles na tela, o líquido só anda com a rolagem
  let vidroNaTela = false;
  const olhoVidro = new IntersectionObserver(es => { vidroNaTela = es[es.length - 1].isIntersecting; });
  function lerPagina() {
    olho.disconnect(); olhoVidro.disconnect(); vidroNaTela = false;
    pocas = [...document.querySelectorAll('img[data-oleo]')].map(criar);
    pocas.forEach(p => olho.observe(p.tela));
    pocas.push(solto);
    const cartoes = document.querySelector('.carrossel, .projeto-largo');
    if (cartoes) olhoVidro.observe(cartoes);
  }
  lerPagina();
  motor.addEventListener('webglcontextlost', () => {
    pocas.forEach(p => { if (p.img) { p.tela.remove(); p.img.style.display = ''; } p.visivel = false; });
    fundo.remove(); cortina.remove(); cancelAnimationFrame(laco); perdido = true;
    delete window.oleo;   // sem óleo, as páginas trocam sem animação
  });

  let fluxo = tempo, deriva = 0, antes = 0, ultimo = 0, laco = 0, perdido = false;
  let mexeu = performance.now();   // última rolagem ou troca de página
  addEventListener('scroll', () => { mexeu = performance.now(); }, { passive: true });
  function quadro(agora) {
    laco = requestAnimationFrame(quadro);
    if (document.querySelector('dialog[open]') || onda) return;   // janela aberta ou onda cobrindo o fundo
    const passo = Math.min(3, (agora - antes) / 16.7 || 1); antes = agora;
    const falta = scrollY * FORCA_ROLAGEM - fluxo;
    fluxo += falta * (1 - Math.pow(1 - INERCIA, passo));
    const forca = Math.min(1, Math.max(0, 1 - (agora - mexeu - DESCANSA) / FREIA));   // 1 = solto, 0 = em repouso
    // sem rolagem, poucos quadros bastam; em repouso, nenhum
    if (Math.abs(falta) < .01 && (!forca || vidroNaTela || agora - ultimo < PAUSA_PARADO)) return;
    deriva += Math.min(100, agora - ultimo) / 1000 * DERIVA * forca;   // o teto evita um salto ao voltar de uma pausa
    ultimo = agora;
    tempo = fluxo + deriva;
    pocas.forEach(p => p.visivel && p.desenhar(tempo));
  }
  pocas.forEach(p => p.desenhar(fluxo));
  // aba escondida: o laço para de vez e recomeça quando ela volta
  function ligar() {
    cancelAnimationFrame(laco); antes = 0;
    if (!document.hidden && !perdido) laco = requestAnimationFrame(quadro);
  }
  document.addEventListener('visibilitychange', ligar);
  ligar();

  /* TROCA DE PÁGINA (chamada em app/partes/casca.tsx): cobrir() → a página muda → atualizar() → revelar() */
  const cortina = document.createElement('canvas');
  cortina.className = 'onda'; cortina.setAttribute('aria-hidden', 'true');
  document.body.append(cortina);
  const ctxCortina = cortina.getContext('2d');
  let onda = null;
  function desenharOnda(frente, tras) {
    const w = cortina.width, h = cortina.height;
    gl.useProgram(ondaGl.prog);
    gl.viewport(0, 0, w, h);
    gl.uniform2f(ondaGl.u.tam, onda.W, onda.H); gl.uniform2f(ondaGl.u.tela, w, h);
    gl.uniform1i(ondaGl.u.sem, 5); gl.uniform1f(ondaGl.u.t, onda.t + (performance.now() - onda.inicio) / 1000 * .35);
    gl.uniform4f(ondaGl.u.onda, onda.x, onda.y, frente, tras);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ctxCortina.clearRect(0, 0, w, h);
    ctxCortina.drawImage(motor, 0, motor.height - h, w, h, 0, 0, w, h);
    gl.useProgram(oleo.prog);
  }
  // anima de 0 a 1; o relógio à parte garante o fim mesmo se a aba for para segundo plano
  const animar = (ms, passo) => new Promise(fim => {
    const inicio = performance.now(); let feito = false;
    const acabar = () => { if (!feito) { feito = true; passo(1); fim(); } };
    (function q() {
      if (feito) return;
      const k = (performance.now() - inicio) / ms;
      if (k >= 1) return acabar();
      passo(k); requestAnimationFrame(q);
    })();
    setTimeout(acabar, ms + 250);
  });
  // mesma curva do cubic-bezier() do CSS
  const curva = (x1, y1, x2, y2) => k => {
    const p = (a, b, s) => 3 * a * s * (1 - s) * (1 - s) + 3 * b * s * s * (1 - s) + s * s * s;
    let de = 0, ate = 1;
    for (let i = 0; i < 18; i++) { const m = (de + ate) / 2; if (p(x1, x2, m) < k) de = m; else ate = m; }
    return p(y1, y2, (de + ate) / 2);
  };
  const VEM = curva(.7, 0, .2, 1), VAI = curva(.2, .8, .2, 1);
  const FOLGA = 330;   // quanto a borda ondula: com ela, a onda começa e termina fora da vista
  async function cobrir(x, y) {
    const W = innerWidth, H = innerHeight;
    onda = { x, y, W, H, t: tempo, inicio: performance.now(), max: Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + FOLGA };
    cortina.width = Math.round(W * ONDA_RESOLUCAO); cortina.height = Math.round(H * ONDA_RESOLUCAO);
    caber(cortina.width, cortina.height);
    cortina.style.display = 'block';
    await animar(ONDA_COBRE, k => !perdido && desenharOnda(-FOLGA / 2 + (onda.max + FOLGA / 2) * VEM(k), -1e4));
  }
  async function revelar() {
    if (!onda) return;
    await animar(ONDA_PASSA, k => !perdido && desenharOnda(1e4, -FOLGA / 2 + (onda.max + FOLGA / 2) * VAI(k)));
    cortina.style.display = 'none';
    onda = null;
  }
  function atualizar() {
    mexeu = performance.now();
    lerPagina();
    fluxo = scrollY * FORCA_ROLAGEM;   // página nova começa no topo: sem isto, o líquido correria até lá
    tempo = fluxo + deriva;
    pocas.forEach(p => p.desenhar(tempo));
  }
  window.oleo = { atualizar, cobrir, revelar, desenhar: t => pocas.forEach(p => p.desenhar(t)) };   // desenhar: para conferência
})();
