# Onde procurar

| Área | Fonte | Verificação |
| --- | --- | --- |
| Estrutura HTML e símbolos SVG | `dist/index.html`, `dist/src/domain.js` | `icons.test.mjs`, navegador |
| Estilos e experiência móvel | `dist/concursos.css`, `dist/mobile.css`, `dist/identity.css` | navegador, 320/390/1024 px |
| Fontes, instalação e licenças visuais | `dist/fonts/`, `dist/icon*`, `dist/THIRD-PARTY-NOTICES.txt` | `offline.test.mjs`, navegador |
| Paletas do modo claro e preferências | `dist/src/appearance.js`, `settings.js` | `appearance.test.mjs`, navegador |
| Entrada e inicialização | `dist/src/app.js`, `bootstrap.js`, `state.js` | sintaxe, imports, regressão de dados |
| Plano IBGE, rotina, calendário e perfil incorporado | `dist/src/ibge-plan.js`, `ibge-ui.js`, `ibge-data.js`, `dist/plan.css` | `ibge-plan.test.mjs`, `ibge-persistence.test.mjs`, navegador |
| Dados, datas e formatação | `dist/src/domain.js` | `data.test.mjs` |
| Busca e próximos passos por concurso | `dist/src/catalog.js` | `catalog.test.mjs` |
| Cartões e gerenciamento | `dist/src/contest-ui.js` | `contest-rendering.test.mjs`, navegador |
| Cadastro manual, prévia e atualização por JSON | `dist/src/importing.js`, `import-ui.js`, `forms.js` | `importing.test.mjs`, navegador |
| Persistência, migração e backup | `dist/src/repository.js`, `snapshots.js` | `data.test.mjs`, `checkup.test.mjs` |
| Navegação e abas | `dist/src/navigation.js`, `history.js` | `navigation.test.mjs` |
| Gestos | `dist/src/gestures.js` | `gestures.test.mjs`, `catalog.test.mjs`, Android |
| Renderização de estudos e comparação | `dist/src/rendering.js`, `study.js` | `study-rendering.test.mjs`, navegador |
| Editores e preferências | `dist/src/forms.js`, `settings.js` | `data.test.mjs`, navegador |
| Gist, conflitos e conexão | `dist/src/sync/engine.js` | `data.test.mjs`, `checkup.test.mjs` |
| Instalação e offline | `dist/src/pwa.js`, `dist/manifest.webmanifest`, `dist/sw.js` | `offline.test.mjs` |
| Compatibilidade das ações existentes | `dist/src/legacy-actions.js` | navegação, editores |
| Preparação e CI | `scripts/`, `.github/workflows/verify.yml` | `npm run verify` |

Todos os módulos de funcionalidades usam o contexto explícito `app` importado de `state.js`. A ponte de ações legadas existe para preservar os editores e templates atuais durante a migração; novos controles usam eventos delegados. `bootstrap.js` mantém a sequência de inicialização dos dados antigos.

Versão exibida e cache offline usam publicVersion. A versão do pacote segue o formato semântico do npm.
