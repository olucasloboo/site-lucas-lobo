// Cena 3D do lobo: dois mundos renderizados ao mesmo tempo e uma máscara líquida que abre um dentro do outro.
import * as T from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { LOBO_SVG } from './lobo-malha.js';
import { LETRAS } from './logo.js';

T.ColorManagement.enabled = false;
const ALT = 225, FOV = 26;

const RUIDO = `
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;

const VERT_LOBO = `
attribute float lado; varying vec2 vUv2, vP, vN; varying float vLado;
void main(){
  vP=position.xy; vN=normal.xy;
  vUv2=vec2(position.x/${ALT}.*.5625+.5,position.y/${ALT}.+.5); vLado=lado;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
// Símbolo chapado, como no logo; só a espessura muda de tom
const FRAG_LOBO = `
precision highp float;
uniform sampler2D uA, uB; uniform float uTroca, uPan, uPele, uFecha; uniform vec3 uBase, uClaro;
uniform sampler2D uBorda; uniform vec2 uGiro; uniform float uLuz;
varying vec2 vUv2, vP, vN; varying float vLado;
void main(){
  vec3 cor=mix(uBase,uClaro,vLado), preto=vec3(.137,.122,.125);
  if(uPele>.5){
    vec2 uv=vUv2+vec2(uPan,0.);
    vec3 t=mix(texture2D(uA,uv).rgb,texture2D(uB,uv).rgb,smoothstep(0.,.04,uTroca*1.7-(vUv2.x-.32)*1.1-(1.-vUv2.y)*.7));
    cor=mix(preto,vec3(.96),smoothstep(.04,.88,dot(t,vec3(.299,.587,.114))));
    cor=mix(cor,preto,max(vLado,uFecha));
  }
  // Luz de contorno: um fio logo para dentro da borda e um brilho curto, só do lado virado para a luz
  vec3 b=texture2D(uBorda,vP/vec2(170.,238.)+.5).rgb;
  float vira=max(0.,dot(normalize(mix(b.yz,vN,vLado)+1e-5),uGiro)); vira*=vira;
  float fio=smoothstep(.5,1.1,b.x)*smoothstep(2.1,1.2,b.x)*.75+exp(-max(b.x-1.1,0.)*.3)*smoothstep(.5,1.1,b.x)*.08;
  cor=mix(cor,vec3(.97),mix(fio,.55,vLado)*vira*uLuz);
  gl_FragColor=vec4(cor,1.);
}`;
const VERT_TELA = `varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}`;
// Vídeo dos lobos em retícula de impressão: quanto mais escuro o ponto do vídeo, maior a bolinha
const FRAG_VIDEO = `
precision highp float; varying vec2 vUv;
uniform sampler2D uVideo; uniform vec2 uTam, uCobre; uniform vec3 uFundo, uTinta; uniform float uPonto, uVe;
void main(){
  vec2 p=vUv*uTam; mat2 g=mat2(.7071,.7071,-.7071,.7071);
  vec2 q=g*p/uPonto, c=(floor(q)+.5)*uPonto*g;
  float claro=texture2D(uVideo,(c/uTam-.5)*uCobre+.5).r;
  float raio=sqrt(clamp(1.-claro,0.,1.))*.66*uVe, d=length(fract(q)-.5), borda=.75/uPonto;
  gl_FragColor=vec4(mix(uFundo,uTinta,smoothstep(raio+borda,raio-borda,d)*step(.04,raio)),1.);
}`;
const FRAG_RASTRO = `
precision highp float; varying vec2 vUv; ${RUIDO}
uniform sampler2D uAntes; uniform vec2 uDe, uPara, uPx; uniform float uAsp, uRaio, uForca, uCai, uTempo;
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/max(dot(d,d),1e-6),0.,1.));}
void main(){
  vec2 flui=(vec2(ruido(vUv*5.+uTempo*.25),ruido(vUv*5.+9.-uTempo*.2))-.5)*uPx*2.4;
  vec2 u=vUv+flui;
  float v=texture2D(uAntes,u).r*.4+(texture2D(uAntes,u+vec2(uPx.x,0.)).r+texture2D(uAntes,u-vec2(uPx.x,0.)).r+texture2D(uAntes,u+vec2(0.,uPx.y)).r+texture2D(uAntes,u-vec2(0.,uPx.y)).r)*.15;
  v=max(0.,v-uCai);
  float d=seg(vUv*vec2(uAsp,1.),uDe*vec2(uAsp,1.),uPara*vec2(uAsp,1.));
  v=max(v,smoothstep(uRaio,uRaio*.25,d)*uForca);
  gl_FragColor=vec4(v,0.,0.,1.);
}`;
const FRAG_CAMPO = `
precision highp float; varying vec2 vUv; ${RUIDO}
uniform sampler2D uRastro; uniform vec2 uPx; uniform float uAsp, uTempo, uCheio;
float macio(vec2 u){vec2 e=uPx*.75;return (texture2D(uRastro,u).r*2.+texture2D(uRastro,u+e).r+texture2D(uRastro,u+vec2(-e.x,e.y)).r+texture2D(uRastro,u+vec2(e.x,-e.y)).r+texture2D(uRastro,u-e).r)/6.;}
void main(){
  vec2 q=vUv*vec2(uAsp,1.);
  float n=ruido(q*4.5+uTempo*.35)*.6+ruido(q*10.-uTempo*.4)*.25;
  float m=macio(vUv+(vec2(ruido(q*7.+uTempo*.5),ruido(q*7.+4.-uTempo*.4))-.5)*.022)+(n-.42)*.16;
  float c=uCheio*(1.75+uAsp*.35)-length((vUv-vec2(.5,.12))*vec2(uAsp*.8,1.))-.35+n*.35;
  gl_FragColor=vec4(uCheio>.0001?max(m,.4+c):m,0.,0.,1.);
}`;
const FRAG_JUNTA = `
precision highp float; varying vec2 vUv;
uniform sampler2D uFora, uDentro, uCampo; uniform vec2 uPx, uTela; uniform float uCheio;
void main(){
  float m=texture2D(uCampo,vUv).r, L=.4;
  vec2 g=vec2(texture2D(uCampo,vUv+vec2(uPx.x,0.)).r-m,texture2D(uCampo,vUv+vec2(0.,uPx.y)).r-m);
  float larg=max(length(g/uPx*uTela),.0004);
  float a=max(smoothstep(-.9,.9,(m-L)/larg),step(.9999,uCheio));
  float beira=(1.-smoothstep(L,L+.2,m))*(1.-uCheio);
  gl_FragColor=vec4(mix(texture2D(uFora,vUv).rgb,texture2D(uDentro,vUv-g*beira*1.1).rgb,a),1.);
}`;

/** Mapa do contorno: quanto cada ponto dista da borda (r) e para que lado ela fica (g, b). */
function mapaDaBorda(linhas) {
  const L = 170, A = 238, w = 204, h = 286, dados = new Uint16Array(w * h * 4), meio = T.DataUtils.toHalfFloat;
  const segs = linhas.flatMap(l => l.map((p, i) => [p, l[(i + 1) % l.length]]));
  for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < w; i++, o += 4) {
    const x = ((i + .5) / w - .5) * L, y = ((j + .5) / h - .5) * A;
    let perto = 1e9, nx = 0, ny = 0, dentro = false;
    for (const [a, b] of segs) {
      const ex = b.x - a.x, ey = b.y - a.y, k = Math.min(1, Math.max(0, ((x - a.x) * ex + (y - a.y) * ey) / (ex * ex + ey * ey || 1)));
      const dx = a.x + ex * k - x, dy = a.y + ey * k - y, d = dx * dx + dy * dy;
      if (d < perto) { perto = d; nx = dx; ny = dy; }
      if ((a.y > y) !== (b.y > y) && x < a.x + ex * (y - a.y) / ey) dentro = !dentro;
    }
    const d = Math.sqrt(perto) || 1e-4, s = dentro ? 1 : -1;
    dados[o] = meio(d * s); dados[o + 1] = meio(nx / d * s); dados[o + 2] = meio(ny / d * s); dados[o + 3] = meio(1);
  }
  const t = new T.DataTexture(dados, w, h, T.RGBAFormat, T.HalfFloatType);
  t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true;
  return t;
}

export function criarCena(canvas, { imagens, fora, dentro, calmo = false, tomada = false, video = null, aoCarregar = () => {} }) {
  const r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  r.outputColorSpace = T.LinearSRGBColorSpace;
  const cam = new T.PerspectiveCamera(FOV, 1, 10, 9000), tela = new T.OrthographicCamera();

  // Lobo
  const [corpo, olho, orelha] = LOBO_SVG.split('Z').filter(Boolean).map(p => p.slice(1).split('L').map(q => { const [x, y] = q.split(' ').map(Number); return new T.Vector2(x - 78.5, 112.6 - y); }));
  const forma = new T.Shape(corpo); forma.holes.push(new T.Path(olho));
  const geo = new T.ExtrudeGeometry([forma, new T.Shape(orelha)], { depth: 12, bevelEnabled: false });
  geo.translate(0, 0, -6);
  const nor = geo.getAttribute('normal'), lados = Array.from({ length: nor.count }, (_, i) => Math.abs(nor.getZ(i)) < .5 ? 1 : 0);
  geo.setAttribute('lado', new T.Float32BufferAttribute(lados, 1));
  const cor = c => new T.Color(c), vazia = new T.DataTexture(new Uint8Array([35, 31, 32, 255]), 1, 1);
  vazia.needsUpdate = true;
  const comum = { uTempo: { value: 0 }, uA: { value: vazia }, uB: { value: vazia }, uTroca: { value: 0 }, uFecha: { value: 0 }, uPan: { value: 0 }, uBorda: { value: mapaDaBorda([corpo, olho, orelha]) }, uGiro: { value: new T.Vector2(-.6, .8) }, uLuz: { value: 1 } };
  const material = pele => new T.ShaderMaterial({ vertexShader: VERT_LOBO, fragmentShader: FRAG_LOBO, side: T.DoubleSide, uniforms: { ...comum, uPele: { value: pele }, uBase: { value: cor(fora.lobo) }, uClaro: { value: cor(fora.brilho) } } });

  // Letras do logo, uma malha por letra
  const formas = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg">${LETRAS.map(l => `<path transform="matrix(${l.m})" d="${l.d}"/>`).join('')}</svg>`).paths
    .map(p => { const g = new T.ShapeGeometry(p.toShapes(), 8); g.scale(1, -1, 1); return g; });
  const medir = gs => { const b = new T.Box3(); gs.forEach(g => { g.computeBoundingBox(); b.union(g.boundingBox); }); return b; };
  const cL = medir(formas.slice(0, 5)), cO = medir(formas.slice(5));

  const mundo = (cs, pele) => {
    const cena = new T.Scene(); cena.background = cor(cs.fundo);
    const lobo = new T.Mesh(geo, material(pele)); lobo.frustumCulled = false; cena.add(lobo);
    const palavras = [[formas.slice(0, 5), cL, cs.lucas], [formas.slice(5), cO, cs.loboTexto]].map(([gs, cx, k]) => {
      const g = new T.Group(), mat = new T.MeshBasicMaterial({ color: cor(k), side: T.DoubleSide });
      g.userData.letras = gs.map(f => { const m = new T.Mesh(f, mat); m.position.set(-cx.min.x, -(cx.min.y + cx.max.y) / 2, 0); m.userData.y = m.position.y; g.add(m); return m; });
      cena.add(g); return g;
    });
    return { cena, lobo, palavras };
  };
  const A = mundo(fora, 0), B = mundo(dentro, 1), mundos = [A, B];

  // Fundo em vídeo, atrás de tudo, nos dois mundos
  const fita = { uVideo: { value: vazia }, uTam: { value: new T.Vector2(1, 1) }, uCobre: { value: new T.Vector2(1, 1) }, uPonto: { value: 8 }, uVe: { value: 0 } };
  let filme, texFilme, propVideo = 16 / 9, veVideo = 0;
  const cobrir = () => { const a = W / H; fita.uCobre.value.set(Math.min(1, a / propVideo), Math.min(1, propVideo / a)); };
  if (video) [[A, fora.fundo, fora.tinta], [B, dentro.fundo, dentro.tinta]].forEach(([m, fundo, tinta]) => {
    const tapete = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: VERT_TELA, fragmentShader: FRAG_VIDEO, depthTest: false, depthWrite: false, uniforms: { ...fita, uFundo: { value: cor(fundo) }, uTinta: { value: cor(tinta) } } }));
    tapete.frustumCulled = false; tapete.renderOrder = -1; m.cena.add(tapete);
  });
  function ligarVideo() {
    if (!video || filme || texFilme) return;
    const nome = `./video/lobos-${canvas.clientWidth < canvas.clientHeight ? 'alto' : 'largo'}`;
    propVideo = nome.endsWith('alto') ? 9 / 16 : 16 / 9; cobrir();
    if (calmo) { texFilme = new T.TextureLoader().load(`${nome}.jpg`, t => { if (vivo) { fita.uVideo.value = t; fita.uVe.value = 1; quadroUnico(); } }); return; }
    if (navigator.connection?.saveData) return;
    filme = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto', src: `${nome}.mp4` });
    texFilme = new T.VideoTexture(filme); texFilme.generateMipmaps = false;
    filme.addEventListener('playing', () => { fita.uVideo.value = texFilme; }, { once: true });
    if (rodando) filme.play().catch(() => {});
  }

  const alvo = samples => new T.WebGLRenderTarget(2, 2, { samples });
  const rtA = alvo(4), rtB = alvo(2), op = { type: T.HalfFloatType, depthBuffer: false };
  let r1 = new T.WebGLRenderTarget(2, 2, op), r2 = new T.WebGLRenderTarget(2, 2, op);
  const r3 = new T.WebGLRenderTarget(2, 2, op);
  const quadro = new T.Mesh(new T.PlaneGeometry(2, 2)), cenaTela = new T.Scene(); quadro.frustumCulled = false; cenaTela.add(quadro);
  const v2 = () => ({ value: new T.Vector2() }), n = v => ({ value: v });
  const mRastro = new T.ShaderMaterial({ vertexShader: VERT_TELA, fragmentShader: FRAG_RASTRO, depthTest: false, uniforms: { uAntes: n(null), uDe: v2(), uPara: v2(), uPx: v2(), uAsp: n(1), uRaio: n(.16), uForca: n(0), uCai: n(.01), uTempo: comum.uTempo } });
  const mJunta = new T.ShaderMaterial({ vertexShader: VERT_TELA, fragmentShader: FRAG_JUNTA, depthTest: false, uniforms: { uFora: n(rtA.texture), uDentro: n(rtB.texture), uCampo: n(r3.texture), uPx: v2(), uTela: v2(), uCheio: n(0) } });
  const mCampo = new T.ShaderMaterial({ vertexShader: VERT_TELA, fragmentShader: FRAG_CAMPO, depthTest: false, uniforms: { uRastro: n(null), uPx: v2(), uAsp: n(1), uTempo: comum.uTempo, uCheio: n(0) } });

  // Peles: os projetos
  const peles = [], carregador = new T.TextureLoader();
  let atual = 0, vivo = true, chegaram = 0;
  const chegou = () => aoCarregar(++chegaram / imagens.length);
  imagens.forEach((nome, i) => carregador.load(`./img/${nome}-960.webp`, t => {
    if (!vivo) return t.dispose();
    chegou();
    t.wrapS = T.MirroredRepeatWrapping; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter;
    peles[i] = t; r.initTexture(t);
    if (i === 0) { comum.uA.value = t; if (comum.uB.value === vazia) comum.uB.value = t; if (calmo) quadroUnico(); }
  }, undefined, chegou));

  let folga = 1, W = 1, H = 1, D = 1, lay = {};
  function arrumar() {
    W = canvas.clientWidth || 1; H = canvas.clientHeight || 1;
    const dpr = Math.min(devicePixelRatio || 1, 1.5) * folga;
    r.setPixelRatio(dpr); r.setSize(W, H, false);
    [rtA, rtB].forEach(t => t.setSize(W * dpr, H * dpr));
    fita.uTam.value.set(W, H); fita.uPonto.value = Math.min(7, Math.max(4.2, W / 290)); cobrir();
    const mh = 220, ch = 420, cw = Math.round(ch * W / H), mw = Math.round(mh * W / H);
    [r1, r2].forEach(t => t.setSize(mw, mh)); r3.setSize(cw, ch);
    mRastro.uniforms.uPx.value.set(1 / mw, 1 / mh); mCampo.uniforms.uPx.value.set(1 / mw, 1 / mh); mJunta.uniforms.uPx.value.set(1 / cw, 1 / ch); mJunta.uniforms.uTela.value.set(1 / (W * dpr), 1 / (H * dpr));
    mRastro.uniforms.uAsp.value = mCampo.uniforms.uAsp.value = W / H;
    D = H / 2 / Math.tan(FOV * Math.PI / 360);
    cam.aspect = W / H; cam.position.z = D; cam.near = D * .05; cam.far = D * 4; cam.updateProjectionMatrix();
    const m = Math.min(60, Math.max(18, W * .032)), pe = W < H * 1.15, aL = cL.max.y - cL.min.y, lL = cL.max.x - cL.min.x, lO = cO.max.x - cO.min.x;
    if (pe) {
      const esc = (W - 2 * m) / (lL + lO + aL * .1), hl = esc * aL, h = Math.min(H * .49, W * 1.16), topo = H / 2 - 84;
      lay = { esc, h, x: 0, y: topo - hl * .72 - h / 2, tx: [-W / 2 + m, W / 2 - m - lO * esc], ty: topo - hl / 2 };
    } else {
      const h = Math.min(H * .9, W * .6), vao = h * .698 * .8, esc = Math.min((W - 2 * m - vao) / (lL + lO), H * .52 / aL);
      const x = -W / 2 + m + lL * esc + vao / 2;
      lay = { esc, h, x: x * .96, y: -H * .035, tx: [-W / 2 + m, W / 2 - m - lO * esc], ty: H * .035 };
    }
  }

  const mouse = { x: .5, y: .5, ax: .5, ay: .5, t: -1e9, forca: 0 }, suave = { x: 0, y: 0 };
  let abre = tomada && !calmo ? 1 : 0, cheio = 0, saida = 0, montagem = calmo ? 1 : 0, entrada = calmo ? 1 : 0;
  const mexe = e => {
    const q = canvas.getBoundingClientRect();
    if (e.clientY < q.top || e.clientY > q.bottom) return;
    mouse.x = (e.clientX - q.left) / q.width; mouse.y = 1 - (e.clientY - q.top) / q.height; mouse.t = performance.now();
  };
  if (!calmo) addEventListener('pointermove', mexe, { passive: true });

  function posicionar(t) {
    const s = lay.h / ALT, prof = -lay.h * .42, k = (D - prof) / D;
    suave.x += ((mouse.x - .5) * 2 - suave.x) * .06; suave.y += ((mouse.y - .5) * 2 - suave.y) * .06;
    const ent = 1 - Math.pow(1 - entrada, 4);
    // O olho vai para o centro e cresce até cobrir a tela
    const z = saida * saida * (3 - 2 * saida), razao = Math.hypot(W, H) / 2 / 3 / s, S = s * razao ** z;
    const vai = (1 - s / S) / (1 - 1 / razao), firme = 1 - Math.min(1, saida * 1.6);
    const px = lay.x + suave.x * W * .008 * firme, py = lay.y + Math.sin(t * .9) * lay.h * .006 * firme - (1 - ent) * H * 1.15;
    const ox = (px + 23 * s) * (1 - vai) - 23 * S, oy = (py + 52.8 * s) * (1 - vai) - 52.8 * S;
    mundos.forEach(({ lobo, palavras }) => {
      lobo.scale.set(S, S, s * (1 - z) + .001);
      lobo.position.set(ox, oy, 0);
      lobo.rotation.set(-suave.y * .16 * firme, (suave.x * .5 + Math.sin(t * .5) * .08) * firme + (1 - ent) * -1.6, suave.x * -.03 * firme);
      palavras.forEach((g, i) => {
        g.scale.setScalar(lay.esc * k);
        g.position.set((lay.tx[i] + (i ? 1 : -1) * saida * W * .75 - suave.x * W * .006) * k, (lay.ty - suave.y * H * .006) * k, prof);
        g.userData.letras.forEach((l, j) => {
          const a = Math.min(1, Math.max(0, entrada * 2.1 - .35 - (i * 5 + j) * .075)), e = Math.pow(1 - a, 4);
          l.position.y = l.userData.y - e * (H * 1.1) / (lay.esc * k); l.rotation.z = e * (j % 2 ? .5 : -.5);
        });
      });
    });
  }
  const passar = (mat, para) => { quadro.material = mat; r.setRenderTarget(para); r.render(cenaTela, tela); };
  function desenhar() {
    const toma = Math.max(cheio, abre * abre * (3 - 2 * abre));
    if (toma < 1) { r.setRenderTarget(rtA); r.render(A.cena, cam); }
    r.setRenderTarget(rtB); r.render(B.cena, cam);
    mCampo.uniforms.uRastro.value = r1.texture; mCampo.uniforms.uCheio.value = mJunta.uniforms.uCheio.value = toma;
    passar(mCampo, r3);
    passar(mJunta, null);
  }
  function quadroUnico() { arrumar(); posicionar(0); desenhar(); }

  // Troca de pele a cada 2,6 s
  let relogio = 0, ant = 0, tempo = 0;
  function trocar(dt) {
    relogio += dt;
    const p = Math.min(1, Math.max(0, (relogio - 1.9) / .9)), prox = (atual + 1) % imagens.length;
    if (p > 0 && peles[prox] && comum.uB.value !== peles[prox]) comum.uB.value = peles[prox];
    comum.uTroca.value = p;
    if (p === 1) { if (peles[prox]) { comum.uA.value = peles[prox]; atual = prox; } comum.uTroca.value = 0; relogio = 0; }
  }
  let atraso = 1 / 60;
  function passo(agora) {
    const dt = Math.min(.05, (agora - ant) / 1000 || .016); ant = agora; tempo += dt;
    // Se o aparelho não acompanha, a resolução cai um pouco
    atraso = atraso * .97 + dt * .03;
    if (tempo > 3 && atraso > 1 / 40 && folga > .5) { folga *= .75; atraso = 1 / 60; arrumar(); }
    comum.uTempo.value = tempo;
    if (podeMontar) { montagem = Math.min(1, montagem + dt / 2.3); entrada = Math.min(1, entrada + dt / 2.1); abre = Math.max(0, abre - dt / 1.9); }
    if (fita.uVideo.value !== vazia) veVideo = Math.min(1, veVideo + dt / 1.6);
    fita.uVe.value = veVideo * Math.max(0, 1 - saida * 2.5);
    comum.uPan.value = Math.sin(tempo * .22) * .2;
    trocar(dt);
    // A luz dá a volta no lobo devagar e se inclina um pouco com o ponteiro
    const giro = 2.2 - tempo * .55 - suave.x * .5;
    comum.uGiro.value.set(Math.cos(giro), Math.sin(giro)); comum.uLuz.value = Math.max(0, 1 - saida * 5);
    // Sem ponteiro, o rastro passeia sozinho pelo lobo
    const parado = performance.now() - mouse.t > 1600;
    if (parado) {
      const cx = .5 + lay.x / W, cy = .5 + lay.y / H, lx = lay.h * .34 / W, ly = lay.h * .36 / H, q = tempo * 1.15;
      const ax = cx + Math.sin(q) * lx + Math.sin(q * 2.3) * lx * .25, ay = cy + Math.sin(q * .73 + 1) * ly + lay.h * .08 / H;
      mouse.x += (ax - mouse.x) * .05; mouse.y += (ay - mouse.y) * .05;
    }
    const u = mRastro.uniforms;
    mouse.forca += ((montagem > .82 ? 1 : 0) - mouse.forca) * .05;
    u.uDe.value.set(mouse.ax, mouse.ay);
    mouse.ax += (mouse.x - mouse.ax) * .22; mouse.ay += (mouse.y - mouse.ay) * .22;
    u.uPara.value.set(mouse.ax, mouse.ay);
    u.uRaio.value = (W < H ? .15 : .23) * (.6 + .4 * mouse.forca); u.uForca.value = mouse.forca; u.uCai.value = dt * .62; u.uAntes.value = r1.texture;
    passar(mRastro, r2); [r1, r2] = [r2, r1];
    posicionar(tempo); desenhar();
  }
  let podeMontar = false;
  arrumar(); posicionar(0);
  mouse.x = mouse.ax = .5 + lay.x / W; mouse.y = mouse.ay = .5 + (lay.y + lay.h * .15) / H;
  const obs = new ResizeObserver(() => { arrumar(); if (calmo) quadroUnico(); }); obs.observe(canvas);
  let rodando = false;
  // Um quadro escondido atrás do carregamento já prepara tudo na placa de vídeo
  if (calmo) quadroUnico(); else desenhar();
  return {
    montar() { podeMontar = true; ligarVideo(); },
    progresso(p) { cheio = Math.min(1, p * 1.5); saida = p; comum.uFecha.value = Math.min(1, p * 4); },
    rodar(sim) { if (calmo || sim === rodando) return; rodando = sim; ant = performance.now(); r.setAnimationLoop(sim ? passo : null); if (sim) filme?.play().catch(() => {}); else filme?.pause(); },
    destruir() {
      vivo = false; filme?.pause(); filme?.removeAttribute('src'); filme?.load(); texFilme?.dispose(); r.setAnimationLoop(null); obs.disconnect(); removeEventListener('pointermove', mexe);
      peles.forEach(t => t?.dispose()); formas.forEach(f => f.dispose()); geo.dispose(); comum.uBorda.value.dispose(); [rtA, rtB, r1, r2, r3].forEach(t => t.dispose()); r.dispose();
    },
  };
}
