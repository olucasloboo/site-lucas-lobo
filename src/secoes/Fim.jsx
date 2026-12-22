import { gsap, useCena, ScrollTrigger, Botao, irPara } from '../base.jsx';
import Lobo from '../Lobo.jsx';
import { PERGUNTAS, CONTATOS, linkPrincipal } from '../dados.js';

export default function Fim() {
  const ref = useCena((el, $) => {
    // As faixas aceleram com a rolagem e mudam de sentido com ela
    const faixas = $('.convite-trilha').map((t, i) => gsap.fromTo(t, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 26, ease: 'none', repeat: -1 }).totalTime(2600));
    const volta = gsap.to(faixas, { timeScale: 1, duration: 1.4, ease: 'power2.out', paused: true, overwrite: false });
    ScrollTrigger.create({ trigger: $('.convite')[0], start: 'top bottom', end: 'bottom top',
      onToggle: s => faixas.forEach(f => f.paused(!s.isActive)),
      onUpdate: s => { const v = gsap.utils.clamp(-9, 9, s.getVelocity() / 260); if (Math.abs(v) > 1) { gsap.set(faixas, { timeScale: v }); volta.invalidate().restart(); } } });
  });
  const externo = { target: '_blank', rel: 'noopener' };
  return (
    <div ref={ref}>
      <section className="perguntas" aria-labelledby="t-perguntas">
        <h2 id="t-perguntas">Antes de mudar a marca</h2>
        <div>{PERGUNTAS.map(([p, r]) => <details key={p} name="faq" onToggle={() => ScrollTrigger.refresh()}><summary>{p}</summary><p>{r}</p></details>)}</div>
      </section>
      <section className="convite" id="contato" aria-labelledby="t-contato">
        <h2 id="t-contato" className="so-leitor">Vamos conversar</h2>
        <a className="convite-faixas" href={linkPrincipal} {...externo} aria-label={CONTATOS.whatsapp ? 'Conversar no WhatsApp' : 'Conversar no Instagram'}>
          {[0, 1].map(i => <span className="convite-faixa" key={i} aria-hidden="true"><span className="convite-trilha">{Array.from({ length: 6 }, (_, k) => <span key={k}>Vamos conversar</span>)}</span></span>)}
        </a>
        <div className="convite-pe">
          <p>A primeira conversa se chama Sala da Estratégia. Ela dura de 45 a 60 minutos, é gratuita, e você sai com uma leitura do problema.</p>
          <div>
            <Botao href={linkPrincipal} {...externo}>{CONTATOS.whatsapp ? 'Chamar no WhatsApp' : 'Chamar no Instagram'}</Botao>
            <ul>
              {CONTATOS.whatsapp ? <li><a href={`https://www.instagram.com/${CONTATOS.instagram}/`} {...externo}>Instagram</a></li> : <li className="pendente">WhatsApp a preencher</li>}
              {CONTATOS.email ? <li><a href={`mailto:${CONTATOS.email}`}>{CONTATOS.email}</a></li> : <li className="pendente">E-mail a preencher</li>}
            </ul>
          </div>
        </div>
      </section>
      <footer className="rodape">
        <Lobo versao="rodape" />
        <div className="rodape-texto"><p>Estratégia de marca, identidade visual e narrativa.</p><a href="#inicio" onClick={e => irPara(e, 'inicio')}>Voltar ao início</a></div>
      </footer>
    </div>
  );
}
