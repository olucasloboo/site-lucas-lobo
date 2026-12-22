import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/anton/latin.css';
import '@fontsource-variable/inter/wght.css';
import './estilo.css';
import App from './App.jsx';
import Carregador from './Carregador.jsx';
import { carga } from './carga.js';

function Site() {
  const [fontes, setFontes] = useState(false), [aberto, setAberto] = useState(false);
  useEffect(() => {
    // As medidas dos títulos gigantes dependem das fontes, então elas vêm antes
    const letras = Promise.all([document.fonts.load('100px Anton', 'Ação'), document.fonts.load('500 20px "Inter Variable"', 'Ação')]);
    Promise.race([letras, new Promise(r => setTimeout(r, 1800))]).catch(() => {}).then(() => { carga.avisar(.25); setFontes(true); });
    return carga.aoAbrir(() => setAberto(true));
  }, []);
  return <><Carregador />{fontes && <div inert={!aberto}><App /></div>}</>;
}
createRoot(document.getElementById('root')).render(<Site />);
