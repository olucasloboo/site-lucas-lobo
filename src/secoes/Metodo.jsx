import { gsap, useCena, Letras } from '../base.jsx';
import { ETAPAS } from '../dados.js';

export default function Metodo() {
  const ref = useCena((el, $) => {
    el.classList.add('animado');
    const etapas = $('.etapa');
    // Cada nome ocupa a largura inteira da tela
    const ajustar = () => etapas.forEach(e => {
      const h = e.querySelector('h3'), l = h.querySelector('.letras');
      h.style.fontSize = '100px';
      const livre = h.clientWidth;
      h.style.fontSize = `${Math.min(livre / l.getBoundingClientRect().width * 99, innerHeight * .56)}px`;
    });
    ajustar();
    addEventListener('resize', ajustar);
    gsap.set(el, { backgroundColor: ETAPAS[0].fundo, color: ETAPAS[0].cor });
    const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' }, scrollTrigger: { trigger: el, pin: true, scrub: .6, end: () => `+=${innerHeight * 4.4}` } });
    etapas.forEach((e, i) => {
      const q = gsap.utils.selector(e), t = i * 2;
      if (i) {
        tl.fromTo(q('.letra'), { yPercent: 125 }, { yPercent: 0, duration: 1, stagger: { amount: .35 } }, t - .95)
          .fromTo(q('p'), { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, duration: .7 }, t - .35)
          .to(el, { backgroundColor: ETAPAS[i].fundo, color: ETAPAS[i].cor, duration: .7, ease: 'none' }, t - .8);
      }
      if (i < etapas.length - 1) {
        tl.to(q('.letra'), { yPercent: -125, duration: 1, stagger: { amount: .35 } }, t + .95)
          .to(q('p'), { autoAlpha: 0, y: -70, duration: .6 }, t + .85);
      }
    });
    tl.to({}, { duration: .5 });
    gsap.from($('.etapa:first-child .letra'), { rotation: -20, scale: .4, stagger: .03, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 5%', scrub: true } });
    return () => { removeEventListener('resize', ajustar); el.classList.remove('animado'); etapas.forEach(e => { e.querySelector('h3').style.fontSize = ''; }); };
  });
  return (
    <section className="metodo" id="metodo" ref={ref} aria-labelledby="t-metodo">
      <h2 id="t-metodo">Método Lobo</h2>
      <div className="etapas">
        {ETAPAS.map(e => <div className="etapa" key={e.nome}><h3><Letras>{e.nome}</Letras></h3><p>{e.texto}</p></div>)}
      </div>
      <p className="metodo-credito">Adaptado do Método N.A.V.E., de André Lona</p>
    </section>
  );
}
