import { useEffect, useRef, useState } from 'react';
import { Logo, irPara, travar } from '../base.jsx';
import { LOBO_SVG } from '../lobo-malha.js';

const LINKS = [['projetos', 'Projetos'], ['servicos', 'Serviços'], ['metodo', 'Método'], ['sobre', 'Sobre'], ['contato', 'Conversar']];

export default function Topo() {
  const [aberto, setAberto] = useState(false), [visivel, setVisivel] = useState(false);
  const botao = useRef(null);
  useEffect(() => {
    const ver = () => setVisivel(scrollY > innerHeight * .7);
    ver();
    addEventListener('scroll', ver, { passive: true });
    return () => removeEventListener('scroll', ver);
  }, []);
  useEffect(() => {
    travar(aberto);
    document.querySelector('main').inert = aberto;
    const tecla = e => { if (e.key === 'Escape' && aberto) { setAberto(false); botao.current.focus(); } };
    const larga = matchMedia('(min-width: 801px)'), fecha = () => setAberto(false);
    addEventListener('keydown', tecla); larga.addEventListener('change', fecha);
    return () => { removeEventListener('keydown', tecla); larga.removeEventListener('change', fecha); };
  }, [aberto]);
  const vai = (e, id) => { setAberto(false); travar(false); irPara(e, id); };
  return (
    <header className={`topo ${visivel || aberto ? 'com-logo' : ''} ${aberto ? 'aberto' : ''}`}>
      <a className="topo-logo" href="#inicio" onClick={e => vai(e, 'inicio')} aria-label="Voltar ao início" tabIndex={visivel || aberto ? 0 : -1}><svg className="lobinho" viewBox="0 0 157 225" aria-hidden="true"><path fillRule="evenodd" d={LOBO_SVG} /></svg><Logo /></a>
      <button ref={botao} className="menu-botao" type="button" aria-expanded={aberto} aria-controls="menu" onClick={() => setAberto(!aberto)}>{aberto ? 'Fechar' : 'Menu'}</button>
      <nav id="menu" aria-label="Principal">
        {LINKS.map(([id, t]) => <a key={id} href={`#${id}`} onClick={e => vai(e, id)}><span className="gira" data-t={t}><span>{t}</span></span></a>)}
      </nav>
    </header>
  );
}
