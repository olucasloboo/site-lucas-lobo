import { Fragment } from 'react';
import { gsap, useCena, surgir } from '../base.jsx';
import { FRASE } from '../dados.js';
import { LOBO_SVG } from '../lobo-malha.js';

const ONDAS = [.55, .85, 1.25, 1.8, 2.5, 3.4, 4.6, 6.2, 8.4];
const PALAVRAS = FRASE.split(' ').map(w => { const m = w.match(/^\*(.+)\*(.*)$/); return m ? { forte: m[1], resto: m[2] } : { resto: w }; });
// A câmera entra na letra "i" da última palavra em destaque que tiver uma: em Anton ela é um bloco preto inteiro
const PORTA = PALAVRAS.findLastIndex(p => /i/i.test(p.forte ?? ''));
// Quanto a rolagem dura, em alturas de tela: ler, mergulhar e revelar os projetos
const LEITURA = .4, MERGULHO = .95, REVELA = .2, TOTAL = 1.7;

const Forte = ({ texto, porta }) => {
  const i = porta ? texto.toLowerCase().lastIndexOf('i', texto.length / 2) : -1;
  return <b>{i < 0 ? texto : <>{texto.slice(0, i)}<span className="porta">{texto[i]}</span>{texto.slice(i + 1)}</>}</b>;
};

export default function Frase() {
  const ref = useCena((el, $) => {
    const caixa = el.closest('.sobrepoe'), texto = $('.frase-texto')[0], porta = $('.porta')[0], ondas = $('.frase-ondas g');
    el.classList.add('animada');
    // As palavras surgem quando a tela já está toda vermelha e a frase para um pouco para ser lida
    const chegada = { trigger: el, start: 'top 12%', toggleActions: 'play none none reverse' };
    surgir($('.p'), { y: innerHeight * .14, blur: 18, stagger: .045, limpa: false, scrollTrigger: chegada });
    gsap.from($('.frase-ondas'), { autoAlpha: 0, duration: 1.2, scrollTrigger: chegada });

    let alvo;
    const medir = () => {
      if (!porta) return;
      const p = porta.closest('.p'), rp = p.getBoundingClientRect(), r = porta.getBoundingClientRect(), k = p.offsetWidth / rp.width;
      const st = getComputedStyle(porta), c = document.createElement('canvas').getContext('2d');
      c.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
      const m = c.measureText('I'), larg = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, alt = m.actualBoundingBoxAscent;
      // Centro do bloco preto da letra, dentro do parágrafo
      const x = p.offsetLeft + (r.left - rp.left) * k + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
      const y = p.offsetTop + (r.top - rp.top) * k + m.fontBoundingBoxAscent - alt / 2;
      const W = el.offsetWidth, H = el.offsetHeight;
      alvo = { x, y, dx: W / 2 - texto.offsetLeft - x, dy: H / 2 - texto.offsetTop - y, zoom: 1.12 * Math.max(W / larg, H / alt) };
      texto.style.transformOrigin = `${x}px ${y}px`;
    };
    const passo = { u: 0 }, centra = gsap.parseEase('sine.inOut'), acelera = gsap.parseEase('power1.in');
    const mostrar = () => {
      const u = passo.u;
      caixa.classList.toggle('mergulhando', u > 0);
      if (!alvo) return;
      // Zoom exponencial: a velocidade parece constante do começo ao fim
      const q = centra(Math.min(1, u / .75));
      texto.style.transform = u ? `translate(${alvo.dx * q}px,${alvo.dy * q}px) scale(${alvo.zoom ** acelera(u)})` : '';
    };
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, pin: true, scrub: .35, start: 'top top', end: () => `+=${innerHeight * TOTAL}`, invalidateOnRefresh: true, onRefresh: () => { medir(); mostrar(); } } })
      .fromTo(ondas, { scale: .8, svgOrigin: '0 0' }, { scale: 1.25, svgOrigin: '0 0', duration: LEITURA }, 0)
      .to(ondas, { scale: 5, ease: 'power2.in', duration: MERGULHO }, LEITURA)
      .to(passo, { u: 1, duration: MERGULHO, onUpdate: mostrar }, LEITURA)
      .fromTo($('.frase-preto'), { opacity: 0 }, { opacity: 1, duration: .02 }, LEITURA + MERGULHO - .02)
      .to(el, { autoAlpha: 0, duration: REVELA }, LEITURA + MERGULHO)
      .set({}, {}, TOTAL);
    let vivo = true;
    document.fonts.ready.then(() => vivo && (medir(), mostrar()));
    return () => { vivo = false; el.classList.remove('animada'); caixa.classList.remove('mergulhando'); texto.style.transform = ''; };
  });
  return (
    <section className="frase" ref={ref} aria-label="No que eu acredito">
      <svg className="frase-ondas" viewBox="-400 -225 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g>{ONDAS.map(k => <path key={k} transform={`scale(${k}) translate(-78.5 -112.6)`} d={LOBO_SVG.split('Z')[0] + 'Z'} />)}</g>
      </svg>
      <p className="frase-texto">
        {PALAVRAS.map((p, i) => <Fragment key={i}><span className="p">{p.forte && <Forte texto={p.forte} porta={i === PORTA} />}{p.resto}</span>{' '}</Fragment>)}
      </p>
      <div className="frase-preto" aria-hidden="true" />
    </section>
  );
}
