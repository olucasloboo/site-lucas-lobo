import { useEffect, useRef, useState } from 'react';
import { gsap, MOVE } from './base.jsx';
import { LOBO_SVG } from './lobo-malha.js';
import { carga } from './carga.js';

const OLHO = LOBO_SVG.split('Z')[1] + 'Z';
const OLHAR = [23, -52.8]; // centro do olho, para onde a câmera mergulha

export default function Carregador() {
  const caixa = useRef(null), svg = useRef(null), [fim, setFim] = useState(false);
  useEffect(() => {
    const el = caixa.current, s = svg.current, calmo = !matchMedia(MOVE).matches;
    const olho = s.querySelector('.olho'), nivel = s.querySelector('.nivel');
    let repetida = false;
    try { repetida = sessionStorage.getItem('lobo') === '1'; sessionStorage.setItem('lobo', '1'); } catch { /* sem armazenamento */ }
    const minimo = calmo ? .5 : repetida ? .8 : 2.5, limite = 9;
    const zoom = { t: 0 };
    const enquadrar = () => {
      const asp = innerWidth / innerHeight, h0 = Math.max(226 / .5, 158 / .56 / asp), h1 = 6.2 / Math.hypot(1, asp);
      const h = h0 * (h1 / h0) ** zoom.t, k = (h0 - h) / (h0 - h1);
      s.setAttribute('viewBox', `${OLHAR[0] * k - h * asp / 2} ${OLHAR[1] * k - h / 2} ${h * asp} ${h}`);
    };
    enquadrar();
    addEventListener('resize', enquadrar);
    const segura = e => e.preventDefault();
    el.addEventListener('wheel', segura, { passive: false }); el.addEventListener('touchmove', segura, { passive: false });
    document.documentElement.classList.add('carregando');

    let tempo = 0, mostra = 0, tl;
    const largar = () => {
      document.documentElement.classList.remove('carregando');
      gsap.to(el, { autoAlpha: 0, duration: calmo ? .4 : .25, onComplete: () => setFim(true) });
      carga.abrir();
    };
    const sair = () => {
      olho.classList.add('aceso');
      if (calmo) return largar();
      tl = gsap.timeline({ onComplete: largar }).timeScale(repetida ? 1.6 : 1)
        .to({}, { duration: .55 })
        .to(zoom, { t: -.035, duration: .35, ease: 'power2.out', onUpdate: enquadrar })
        .to(zoom, { t: 1, duration: 1.05, ease: 'power3.in', onUpdate: enquadrar });
    };
    const passo = (_, dt) => {
      tempo += Math.min(dt, 100) / 1000;
      const real = tempo > limite ? 1 : carga.valor;
      mostra = Math.min(real, mostra + dt / 1000 / minimo);
      nivel.setAttribute('y', 113.5 - 227 * Math.max(0, (mostra - .16) / .84));
      el.setAttribute('aria-valuenow', Math.round(mostra * 100));
      if (mostra >= 1) { gsap.ticker.remove(passo); sair(); }
    };
    gsap.ticker.add(passo);
    return () => { gsap.ticker.remove(passo); tl?.kill(); removeEventListener('resize', enquadrar); document.documentElement.classList.remove('carregando'); };
  }, []);
  if (fim) return null;
  return (
    <div className="carregador" ref={caixa} data-lenis-prevent role="progressbar" aria-label="Carregando o site" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
      <svg ref={svg} aria-hidden="true">
        <path className="contorno" pathLength="1" transform="translate(-78.5 -112.6)" d={LOBO_SVG} />
        <clipPath id="nivel"><rect className="nivel" x="-90" y="113.5" width="180" height="240" /></clipPath>
        <g clipPath="url(#nivel)"><path className="lobo-liso" transform="translate(-78.5 -112.6)" d={LOBO_SVG} /></g>
        <path className="olho" transform="translate(-78.5 -112.6)" d={OLHO} />
      </svg>
    </div>
  );
}
