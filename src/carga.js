// Liga o carregamento real da cena 3D à tela do lobo
const ouvintes = new Set();
export const carga = {
  valor: 0,
  aberta: false,
  avisar(v) { carga.valor = Math.max(carga.valor, v); },
  aoAbrir(fn) { if (carga.aberta) { fn(); return () => {}; } ouvintes.add(fn); return () => ouvintes.delete(fn); },
  abrir() { carga.aberta = true; ouvintes.forEach(f => f()); ouvintes.clear(); },
};
