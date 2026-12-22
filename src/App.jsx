import { useEffect } from 'react';
import { useRolagemSuave, ScrollTrigger, irPara } from './base.jsx';
import Topo from './secoes/Topo.jsx';
import Abertura from './secoes/Abertura.jsx';
import Frase from './secoes/Frase.jsx';
import Projetos from './secoes/Projetos.jsx';
import Servicos from './secoes/Servicos.jsx';
import Metodo from './secoes/Metodo.jsx';
import Quadro from './secoes/Quadro.jsx';
import Sobre from './secoes/Sobre.jsx';
import Fim from './secoes/Fim.jsx';

export default function App() {
  useRolagemSuave();
  useEffect(() => { ScrollTrigger.refresh(); const id = location.hash.slice(1); if (id) irPara({ preventDefault() {} }, id); }, []);
  return (
    <>
      <Topo />
      <main>
        <div className="sobrepoe"><Abertura /><Frase /></div>
        <Projetos />
        <Servicos />
        <Metodo />
        <Quadro />
        <Sobre />
        <Fim />
      </main>
    </>
  );
}
