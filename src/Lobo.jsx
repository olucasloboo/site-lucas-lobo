import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger, MOVE, Logo } from './base.jsx';
import { LOBO_SVG } from './lobo-malha.js';
import { PELES } from './dados.js';
import { carga } from './carga.js';

const VERSOES = {
  abertura: { video: true, fora: { fundo: '#E9E9E9', tinta: '#A19C9D', lucas: '#231F20', loboTexto: '#ED1733', lobo: '#231F20', brilho: '#6B6667' }, dentro: { fundo: '#ED1733', tinta: '#8E0F22', lucas: '#FFFFFF', loboTexto: '#231F20' } },
  rodape: { fora: { fundo: '#231F20', lucas: '#E9E9E9', loboTexto: '#ED1733', lobo: '#4A4546', brilho: '#C9C5C6' }, dentro: { fundo: '#ED1733', lucas: '#FFFFFF', loboTexto: '#231F20' } },
};

/** Lobo em 3D com o logo. Sem WebGL, fica o desenho do logo parado. */
export default function Lobo({ versao, gatilho }) {
  const tela = useRef(null), [falhou, setFalhou] = useState(false);
  useEffect(() => {
    const canvas = tela.current, calmo = !matchMedia(MOVE).matches;
    const abertura = versao === 'abertura';
    let cena, fim = false, perto = false, cheia = false, st, solta;
    const ligar = () => cena?.rodar(perto && !cheia && (!abertura || carga.aberta));
    // Tela toda vermelha: o 3D desliga e fica só a cor
    const rolou = p => { cena.progresso(p); cheia = p >= 1; canvas.parentElement.classList.toggle('mergulhou', cheia); ligar(); };
    const comecar = async () => {
      try {
        const { criarCena } = await import('./cena.js');
        if (fim) return;
        cena = criarCena(canvas, { ...VERSOES[versao], imagens: PELES, calmo, tomada: abertura, aoCarregar: p => abertura && carga.avisar(.4 + p * .6) });
        canvas.dataset.pronto = '';
        ligar();
        if (abertura) solta = carga.aoAbrir(() => { cena.montar(); ligar(); });
        else if (perto) cena.montar();
        if (gatilho && !calmo) st = ScrollTrigger.create({ start: 0, end: () => innerHeight * .8, onUpdate: s => rolou(s.progress), onRefresh: s => rolou(s.progress) });
      } catch (e) { console.warn('Cena 3D indisponível', e); carga.avisar(1); setFalhou(true); }
    };
    const chega = new IntersectionObserver(([e]) => { if (e.isIntersecting) { chega.disconnect(); comecar(); } }, { rootMargin: '100% 0px' });
    const vista = new IntersectionObserver(([e]) => { perto = e.isIntersecting; ligar(); if (!abertura && e.intersectionRatio > .25) cena?.montar(); }, { threshold: [0, .3] });
    if (abertura) comecar(); else chega.observe(canvas);
    vista.observe(canvas);
    return () => { fim = true; chega.disconnect(); vista.disconnect(); solta?.(); st?.kill(); cena?.destruir(); };
  }, []);
  if (falhou) return <div className="lobo-parado"><svg viewBox="0 0 157 225" aria-hidden="true"><path fillRule="evenodd" d={LOBO_SVG} /></svg><Logo /></div>;
  return <canvas className="lobo-tela" ref={tela} role="img" aria-label="Lucas Lobo: o lobo do logo em 3D, vestido com projetos de marca." />;
}
