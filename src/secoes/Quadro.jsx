import { useRef } from 'react';
import { gsap, useCena, Draggable, Foto, Letras } from '../base.jsx';
import { QUADRO } from '../dados.js';

export default function Quadro() {
  const cursor = useRef(null);
  const ref = useCena((el, $) => {
    const mesa = $('.mesa')[0], fotos = $('.mesa figure');
    gsap.set(mesa, { x: () => (el.clientWidth - mesa.offsetWidth) / 2, y: () => (el.clientHeight - mesa.offsetHeight) / 2 });
    const toque = matchMedia('(pointer: coarse)').matches;
    const [arrasta] = Draggable.create(mesa, { type: toque ? 'x' : 'x,y', bounds: el, inertia: true, edgeResistance: .8, allowNativeTouchScrolling: true, cursor: 'grab', activeCursor: 'grabbing' });
    // As fotos partem do centro e se espalham
    fotos.forEach(f => gsap.from(f, {
      x: () => mesa.offsetWidth / 2 - f.offsetLeft - f.offsetWidth / 2, y: () => mesa.offsetHeight / 2 - f.offsetTop - f.offsetHeight / 2,
      rotation: gsap.utils.random(-70, 70), scale: .3, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 75%', end: 'top 0%', scrub: true, invalidateOnRefresh: true },
    }));
    gsap.from($('.letra'), { yPercent: 120, stagger: .03, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 55%' } });
    // Etiqueta que acompanha o ponteiro
    const c = cursor.current, x = gsap.quickTo(c, 'x', { duration: .35, ease: 'power3' }), y = gsap.quickTo(c, 'y', { duration: .35, ease: 'power3' });
    const mexe = e => { const r = el.getBoundingClientRect(); x(e.clientX - r.left); y(e.clientY - r.top); };
    el.addEventListener('pointermove', mexe);
    const tecla = e => {
      const p = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (!p) return;
      e.preventDefault();
      const lim = (v, a, b) => gsap.utils.clamp(Math.min(a, b), Math.max(a, b), v);
      gsap.to(mesa, { x: lim(arrasta.x + p[0] * 260, arrasta.minX, arrasta.maxX), y: toque ? arrasta.y : lim(arrasta.y + p[1] * 180, arrasta.minY, arrasta.maxY), duration: .5, onUpdate: () => arrasta.update() });
    };
    el.addEventListener('keydown', tecla);
    return () => { el.removeEventListener('pointermove', mexe); el.removeEventListener('keydown', tecla); };
  });
  return (
    <section className="quadro" ref={ref} tabIndex={0} aria-label="Mais projetos. Arraste ou use as setas para explorar.">
      <h2><Letras>Mais projetos</Letras></h2>
      <div className="mesa">
        {QUADRO.map(q => (
          <figure key={q.img} style={{ left: `${q.x}%`, top: `${q.y}%`, width: `${q.l}%` }}>
            <div className="mesa-gira" style={{ transform: `rotate(${q.r}deg)` }}><Foto nome={q.img} alt={q.alt} tamanhos="(max-width: 800px) 70vw, 45vw" loading="lazy" /><figcaption>{q.nome}</figcaption></div>
          </figure>
        ))}
      </div>
      <span className="quadro-cursor" ref={cursor} aria-hidden="true"><b>Arraste</b></span>
    </section>
  );
}
