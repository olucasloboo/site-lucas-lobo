import { useState } from 'react';
import { gsap, useCena, SplitText, ScrollTrigger } from '../base.jsx';
import { SERVICOS } from '../dados.js';

export default function Servicos() {
  const [aberto, setAberto] = useState(0);
  const ref = useCena((el, $) => {
    gsap.from(SplitText.create($('.servicos-intro'), { type: 'words' }).words, { opacity: .12, stagger: .05, ease: 'none', scrollTrigger: { trigger: $('.servicos-intro'), start: 'top 82%', end: 'bottom 48%', scrub: true } });
    $('.servico').forEach((s, i) => gsap.from(s, { xPercent: i % 2 ? 60 : -60, ease: 'power2.out', scrollTrigger: { trigger: $('.servicos-lista')[0], start: `top ${98 - i * 9}%`, end: `top ${48 - i * 9}%`, scrub: true } }));
  });
  // O preenchimento entra pelo lado por onde o ponteiro chegou
  const lado = e => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--de', e.clientY - r.top < r.height / 2 ? 'top' : 'bottom');
  };
  return (
    <section className="servicos" id="servicos" ref={ref} aria-label="Serviços">
      <p className="servicos-intro">Nem sempre o problema de uma empresa está na sua aparência. Às vezes, ela simplesmente não consegue explicar por que alguém deveria escolhê-la.</p>
      <div className="servicos-lista">
        {SERVICOS.map((s, i) => (
          <div className={`servico ${aberto === i ? 'aberto' : ''}`} key={s.nome}>
            <h2><button type="button" aria-expanded={aberto === i} aria-controls={`s${i}`} onPointerEnter={lado} onPointerLeave={lado} onClick={() => setAberto(aberto === i ? -1 : i)}>
              <span>{s.nome}</span><i aria-hidden="true" />
            </button></h2>
            <div className="servico-corpo" id={`s${i}`} inert={aberto !== i} onTransitionEnd={e => e.target === e.currentTarget && ScrollTrigger.refresh()}><div>
              <p>{s.texto}</p>
              <ul>{s.itens.map((t, k) => <li key={t} style={{ '--k': k }}>{t}</li>)}</ul>
            </div></div>
          </div>
        ))}
      </div>
    </section>
  );
}
