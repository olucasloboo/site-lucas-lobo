# Site Lucas Lobo (React)

- `npm run dev` abre o site para edição em http://127.0.0.1:4792
- `npm run build` gera a versão para publicar na pasta `dist`
- Contatos, projetos, serviços, etapas e perguntas ficam em `src/dados.js`

A pasta `dist` precisa estar em um servidor ou hospedagem. Abrir o `index.html` dela com dois cliques não funciona.

- O fundo da abertura é `public/video/lobos-largo.mp4` (computador) e `lobos-alto.mp4` (celular), montados por `ferramentas/lobos-fundo.py`. A força dele é a cor `tinta` em `src/Lobo.jsx`: quanto mais perto do fundo, mais discreto.
