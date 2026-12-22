import { gsap, useCena, SplitText, surgir } from '../base.jsx';

// Do banner pixelado ao logo nítido
const NITIDEZ = [15, 21, 30, 43, 62, 90, 140, 240, 480, 1720];

function pintar(tela, img, largura) {
  const h = Math.max(1, Math.round(largura * 524 / 1720)), m = pintar.m ||= document.createElement('canvas');
  m.width = largura; m.height = h;
  const p = m.getContext('2d');
  p.drawImage(img, 0, 0, largura, h);
  const c = tela.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, tela.width, tela.height);
  c.drawImage(m, 0, 0, tela.width, tela.height);
}

export default function Sobre() {
  const ref = useCena((el, $) => {
    const tela = $('canvas')[0], img = new Image();
    let nivel = -1, pronto = false, p = 0;
    const desenha = () => {
      const n = Math.min(NITIDEZ.length - 1, Math.floor(p * NITIDEZ.length));
      if (pronto && n !== nivel) pintar(tela, img, NITIDEZ[nivel = n]);
    };
    img.onload = () => { pronto = true; desenha(); };
    img.src = './img/logo-claro.svg';
    gsap.to({}, { scrollTrigger: { trigger: $('.sobre-texto')[0], start: 'top 75%', end: 'bottom 72%', scrub: true, onUpdate: s => { p = s.progress; desenha(); } } });
    $('.sobre-texto p').forEach(t => surgir(SplitText.create(t, { type: 'lines' }).lines, { y: 50, blur: 10, scrollTrigger: { trigger: t, start: 'top 86%' } }));
  });
  return (
    <section className="sobre" id="sobre" ref={ref} aria-label="Sobre Lucas Lobo">
      <div className="sobre-tela"><canvas width="1720" height="524" role="img" aria-label="O logo Lucas Lobo, que começa em pixels grandes e fica nítido conforme a página rola." /></div>
      <div className="sobre-texto">
        <p className="grande">Comecei no design fazendo um banner para o meu canal de Minecraft.</p>
        <p>Durante anos, meu trabalho foi essencialmente visual. Quando estudei estratégia de marca, entendi que muitas decisões importantes acontecem antes da criação.</p>
        <p>Meu primeiro projeto estratégico foi com uma psicóloga e economista. Investigando o que ela acreditava sobre a relação das pessoas com o dinheiro, chegamos à direção da marca dela.</p>
        <p className="grande">O design continua no centro do que faço. O que mudou foi o que vem antes dele.</p>
        <p>Sou designer e estrategista de marcas em Salvador, com 5 anos de experiência.</p>
      </div>
    </section>
  );
}
