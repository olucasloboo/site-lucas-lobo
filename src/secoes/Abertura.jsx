import { gsap, useCena, SplitText, Botao, irPara, surgir } from '../base.jsx';
import Lobo from '../Lobo.jsx';
import { carga } from '../carga.js';

export default function Abertura() {
  const ref = useCena((el, $) => {
    const linhas = SplitText.create($('h1'), { type: 'words' }).words;
    const entra = gsap.timeline({ paused: true }).add(surgir(linhas, { y: 40, stagger: .05 })).add(surgir($('.abertura-acao'), { y: 40 }), .35);
    const solta = carga.aoAbrir(() => gsap.delayedCall(1.4, () => entra.play()));
    gsap.fromTo($('.abertura-frente')[0], { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -90, ease: 'none', scrollTrigger: { start: 0, end: () => innerHeight * .3, scrub: true } });
    return solta;
  });
  return (
    <section className="abertura" id="inicio" ref={ref}>
      <Lobo versao="abertura" gatilho />
      <div className="abertura-frente">
        <h1>Ajudo negócios a construir razões para serem escolhidos.</h1>
        <div className="abertura-acao"><Botao href="#contato" onClick={e => irPara(e, 'contato')}>Vamos conversar</Botao></div>
      </div>
    </section>
  );
}
