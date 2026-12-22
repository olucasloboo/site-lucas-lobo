import { useRef, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import Lenis from 'lenis';
import { LETRAS } from './logo.js';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, Draggable, InertiaPlugin);
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, useGSAP, ScrollTrigger, SplitText, Draggable };
export const MOVE = '(prefers-reduced-motion: no-preference)';

let lenis;
export function useRolagemSuave() {
  useLayoutEffect(() => {
    if (!matchMedia(MOVE).matches) return;
    lenis = new Lenis({ lerp: 0.11 });
    lenis.on('scroll', ScrollTrigger.update);
    const passo = t => lenis.raf(t * 1000);
    gsap.ticker.add(passo);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(passo); lenis.destroy(); lenis = null; };
  }, []);
}
export const travar = sim => { sim ? lenis?.stop() : lenis?.start(); document.body.style.overflow = sim ? 'hidden' : ''; };
export function irPara(e, id) {
  const alvo = document.getElementById(id);
  if (!alvo) return;
  e.preventDefault();
  history.pushState(null, '', `#${id}`);
  // Seções fixadas ganham um espaçador; é dele que sai a posição certa
  const caixa = alvo.parentElement.classList.contains('pin-spacer') ? alvo.parentElement : alvo;
  const y = caixa.getBoundingClientRect().top + scrollY;
  lenis ? lenis.scrollTo(y, { duration: 1.4, force: true }) : scrollTo(0, y);
  alvo.setAttribute('tabindex', '-1');
  alvo.focus({ preventScroll: true });
}

/** Texto que surge desfocado, de baixo para cima. */
export const surgir = (alvos, { y = 60, blur = 14, limpa = true, ...o } = {}) => gsap.fromTo(alvos,
  { y, autoAlpha: 0, filter: `blur(${blur}px)` },
  { y: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 1.1, stagger: .07, ease: 'power3.out', ...(limpa && { clearProps: 'filter,willChange' }), ...o });

/** Componente com as animações presas ao próprio escopo. */
export function useCena(fn) {
  const ref = useRef(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOVE, () => fn(ref.current, gsap.utils.selector(ref.current)));
  }, { scope: ref });
  return ref;
}

export const Foto = ({ nome, alt = '', tamanhos = '100vw', ...r }) => (
  <img src={`./img/${nome}-960.webp`} srcSet={`./img/${nome}-560.webp 560w, ./img/${nome}-960.webp 960w, ./img/${nome}.webp 1920w`}
    sizes={tamanhos} width="1920" height="1080" alt={alt} draggable="false" decoding="async" {...r} />
);

/** Texto quebrado em letras para animar; o leitor de tela lê a palavra inteira. */
export const Letras = ({ children }) => (
  <><span className="so-leitor">{children}</span><span aria-hidden="true" className="letras">
    {children.split(' ').map((p, i) => <span className="palavra" key={i}>{[...p].map((l, j) => <span className="letra-caixa" key={j}><span className="letra">{l}</span></span>)}</span>)}
  </span></>
);

/** Logo em vetor, uma peça por palavra para poder empilhar no celular. */
export const Logo = ({ className = '' }) => (
  <span className={`logo ${className}`} role="img" aria-label="Lucas Lobo">
    {[['1892.5 226 229.5 131', 0, 5], ['2134.5 226 187 131', 5, 9]].map(([vb, a, b]) => (
      <svg key={a} viewBox={vb} aria-hidden="true">
        {LETRAS.slice(a, b).map((l, i) => <g className="logo-letra" key={i}><path transform={`matrix(${l.m})`} d={l.d} /></g>)}
      </svg>
    ))}
  </span>
);

/** Botão com o texto que gira no hover. */
export const Botao = ({ href, children, className = '', ...r }) => (
  <a className={`botao ${className}`} href={href} {...r}><span className="gira" data-t={children}><span>{children}</span></span></a>
);
