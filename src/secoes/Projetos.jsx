import { useEffect, useRef, useState } from 'react';
import { gsap, useCena, Foto, Letras, surgir, travar, MOVE } from '../base.jsx';
import { PROJETOS } from '../dados.js';

const TOTAL = PROJETOS.length, MEIO = Math.floor(TOTAL / 2);
// Distância de um cartão até o do centro, dando a volta no leque
const casa = (i, centro) => ((i - centro + MEIO) % TOTAL + TOTAL) % TOTAL - MEIO;
// O cartão mostra 32% da largura da foto; `foco` diz onde fica o meio desse recorte
const recorte = foco => `${Math.min(100, Math.max(0, (foco / 100 - .16) / .68 * 100))}% 50%`;

/** O projeto aberto, com as imagens inteiras. */
function Aberto({ projeto, fechar }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    d.showModal(); d.scrollTop = 0; travar(true);
    if (matchMedia(MOVE).matches) {
      surgir(d.querySelectorAll('.letra'), { y: 50, blur: 12, stagger: .025, duration: .8 });
      gsap.fromTo(d.querySelectorAll('img'), { y: 90, clipPath: 'inset(100% 0% 0% 0%)' }, { y: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, stagger: .1, ease: 'expo.out' });
    }
    return () => travar(false);
  }, []);
  return (
    <dialog className="aberto-projeto" ref={ref} aria-labelledby="t-aberto" data-lenis-prevent onClose={fechar} onClick={e => e.target === ref.current && ref.current.close()}>
      <div className="aberto-topo"><h3 id="t-aberto"><Letras>{projeto.nome}</Letras></h3><button type="button" onClick={() => ref.current.close()}>Fechar</button></div>
      {projeto.imagens.map(([nome, alt]) => <Foto key={nome} nome={nome} alt={alt} tamanhos="94vw" />)}
    </dialog>
  );
}

export default function Projetos() {
  const [centro, setCentro] = useState(MEIO), [sobre, setSobre] = useState(null), [aberto, setAberto] = useState(null);
  const leque = useRef(null), toque = useRef({ x: 0, arrastou: false });
  const ref = useCena((el, $) => {
    surgir($('.projetos-titulo .letra'), { y: 120, blur: 18, stagger: .04, scrollTrigger: { trigger: $('.projetos-titulo')[0], start: 'top 46%' } });
    // Os cartões chegam empilhados e o leque se abre com a rolagem
    gsap.fromTo(leque.current, { '--abre': 0 }, { '--abre': 1, ease: 'power1.out', scrollTrigger: { trigger: leque.current, start: 'top 82%', end: 'top 34%', scrub: .6 } });
  });
  // Quando o centro muda, cada cartão gira até a nova casa
  useEffect(() => {
    const calmo = !matchMedia(MOVE).matches;
    leque.current.querySelectorAll('.cartao').forEach((c, i) => gsap.to(c, { '--casa': casa(i, centro), duration: calmo ? 0 : .9, ease: 'expo.out', overwrite: 'auto' }));
  }, [centro]);

  const solta = e => {
    const d = e.clientX - toque.current.x;
    if (!toque.current.preso) return;
    toque.current.preso = false;
    if (Math.abs(d) > 30) { toque.current.arrastou = true; setSobre(null); setCentro(c => (c - Math.sign(d) + TOTAL) % TOTAL); }
  };
  const legenda = PROJETOS[sobre ?? centro].nome;
  return (
    <section className="projetos" id="projetos" ref={ref} aria-labelledby="t-projetos">
      <h2 className="projetos-titulo" id="t-projetos"><Letras>Projetos</Letras></h2>
      <div className="leque" ref={leque}
        onPointerDown={e => { toque.current = { x: e.clientX, preso: true, arrastou: false }; }} onPointerUp={solta} onPointerCancel={() => { toque.current.preso = false; }}>
        {PROJETOS.map((p, i) => (
          <button key={p.nome} type="button" className="cartao" aria-label={`Abrir projeto ${p.nome}`} aria-haspopup="dialog"
            style={{ '--casa': casa(i, MEIO), zIndex: 10 - Math.abs(casa(i, centro)) }}
            onPointerEnter={e => e.pointerType === 'mouse' && setSobre(i)} onPointerLeave={() => setSobre(null)}
            onFocus={e => e.target.matches(':focus-visible') && (setSobre(null), setCentro(i))}
            onClick={() => { if (!toque.current.arrastou) setAberto(p); toque.current.arrastou = false; }}>
            <span className="cartao-foto"><Foto nome={p.imagens[0][0]} tamanhos="(max-width: 800px) 200vw, 56vw" loading="lazy" style={{ objectPosition: recorte(p.foco) }} /></span>
          </button>
        ))}
      </div>
      <p className="leque-nome" aria-hidden="true"><span key={legenda}>{legenda}</span></p>
      {aberto && <Aberto projeto={aberto} fechar={() => setAberto(null)} />}
    </section>
  );
}
