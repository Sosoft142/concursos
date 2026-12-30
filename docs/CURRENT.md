# Estado atual — Concursos

- Configurações com categorias expansíveis, versão, estado confirmado e horário da sincronização; backup JSON por arquivo e opções legadas de copiar/colar. Identidade de modo claro preservada.

- Sincronização combina campos de registros identificados usando a última cópia confirmada. Sem referência comum ou com listas incompatíveis, preserva ambas as versões.

- Revisão da suíte: busca todas as páginas de Gists; token atual e chave original separados; estado confirmado somente após verificação.
- Etapa 2 da suíte: controles, formulários, janelas, menu e aviso de cópia seguem a referência Retomar; cores e fluxos próprios são preservados.
- Cabeçalho: nuvem no padrão Retomar, com estados reais e configurações ao lado.

- Versão: **1.01**. Produção: https://sosoft142.github.io/concursos/.
- Atalhos superiores para Retomar, Leituras e Minha estante. A versão pública usa publicVersion do package.json.
- Repositório: `Sosoft142/concursos`, branch principal `main`.
- PWA sem framework ou bundler; fonte pública em `dist/`, com módulos ES e CSS separado. Organização inspirada no Retomar.
- Raiz do Pages preservada por arquivos gerados. `npm run build` prepara shell, manifesto e workers compatíveis.
- Visual exclusivamente claro, com superfícies brancas, fundo cinza-claro e cores de destaque com contraste verificado. Sem seleção de modo escuro ou ajuste automático pelo sistema.
- Identidade por área: azul-petróleo em Concursos, verde profundo em Estudos, terracota em Comparar e ocre em prazos. Cores ocupam fundos e cabeçalhos; textos e ícones identificam cada função. `identity.css` concentra essa camada visual.
- Ícones Material Sharp, cantos discretos de 3–6 px, navegação por faixas e cabeçalhos sólidos. IBM Plex Sans para leitura e Space Grotesk para títulos/numerais, locais e disponíveis offline. Nuvem mantém descrição acessível.
- Preparação IBGE Recenseador: somente quando o concurso estiver ativo; sem oferta de reinstalação na tela inicial, cronograma vazio ou atalho no menu após arquivamento/exclusão. Resumo em Meu plano e cronograma no início de Estudos, com acesso direto pelo menu. Rotina sugerida seg/ter/qui/sex, 60 min, ajustável; Técnicos ocupa metade das sessões. Conteúdos, revisões e dois simulados completos opcionais até 31/01/2027. [Plano e verificação](IBGE-0.35.0.md).
- Rotina e conclusões em `d.planoIBGE`, incluídas no backup e no payload existente da nuvem; gravação atômica. Marcar sessão não altera os estágios dos tópicos. Reativar a ficha arquivada exibe o plano novamente sem apagar as marcações.
- Fontes para novos concursos ficam recolhidas e abrem também pelo menu lateral.
- Agenda: cartões compactos empilhados em branco e azul-petróleo, com contagem na tipografia original; um por concurso ativo, em ordem de próximo prazo, considerando todas as datas do cronograma (inclusive isenção e resultados); seta recolhe a lista no aparelho. Cartões abrem o cronograma.
- Cartões mostram a próxima abertura de inscrições quando futura e, após a abertura, o encerramento. O editor permite informar as duas datas; fichas existentes com abertura identificada no cronograma funcionam sem reimportação. Cartões priorizam título, cargo, prova, inscrição e vagas; engrenagem abre gerenciamento. Busca sem acentos e filtros de inscrição, em uma barra única e compacta.
- Em **Meus concursos**, selecione **Adicionar** e escolha **Importar arquivo** ou **Cadastrar manualmente**. Escolha uma ficha .json de até 5 MB ou cole o JSON. Confira a prévia antes de confirmar. Para uma ficha com o mesmo identificador, mantenha a atual ou revise a atualização. A atualização preserva as anotações, a inscrição e a ordem dos tópicos já cadastrados. Para restaurar um backup completo, use Configurações. Pacotes concursos-pacote v1 podem incluir várias fichas e matérias.
- Navegação inferior no celular; editor com campos essenciais primeiro, informações opcionais recolhidas e rótulos associados aos campos.
- Gestos de toque: arraste com acompanhamento entre abas, inclusive sobre cartões, botões, links e tópicos de estudo. Toques mantêm suas ações; arrastes cancelam o clique. Abertura do menu pela primeira aba e fechamento lateral; campos, áreas horizontais e bordas do sistema ficam fora do gesto.
- Voltar percorre áreas e fecha menus/janelas; usa a ação real do editor, preservando confirmação de descarte.
- Chaves `ocdf-prep` e `ocdf:sync`, arquivo Gist `organizador-concursos.json`, esquema e identidade PWA mantidos.
- Worker prepara módulos para offline, limita limpeza aos caches do Concursos e não devolve HTML para módulos ausentes.
- Pesquisa datada em [OPORTUNIDADES-2026-11-06.md](OPORTUNIDADES-2026-11-06.md). Critérios pessoais de região/escolaridade ainda não constam do repositório; pesquisa inicial com foco no DF.
- Otimização: tópicos são montados só nas matérias abertas; busca indexada atualiza apenas a lista, e próximo prazo usa uma passagem. Marcações continuam em `S.t`, sem mudar o formato dos dados.
- Revisão das caixas: rótulos e campos legíveis, controles de linha separados, rodapé dos modais organizado e ficha com textos de apoio. Registro de questões tem rótulos persistentes.
- Validação e medição desta revisão: [REVISAO-0.31.0.md](REVISAO-0.31.0.md).
- Critérios de cores e ícones em [UI.md](UI.md); conferência realizada em [REVISAO-0.33.0.md](REVISAO-0.33.0.md).
- Revisão 0.33.1: busca conferida em 320/390/1024 px ([captura](screenshots/0.33.1-search.jpg)); seis cenários de gestos com eventos sintéticos no navegador e 73 testes automatizados aprovados.
- Correção 0.33.3: restaura compatibilidade com documentos sem `id`, formato usado pelo editor; recupera abertura local e sincronização sem apagar dados. [Detalhes](RECUPERACAO-0.33.3.md).
- Check-up 0.33.2: validação atômica de backup/nuvem, controle de concorrência e respostas atrasadas, preservação de marcas/URLs ao editar tópicos, proteção de conteúdo externo e correções de cartões/teclado. [Relatório](CHECKUP-0.33.2.md).
- Redesign 0.34.0: revisão visual em 320/390/760/1024 px, formulários, estudos e comparação. [Registro e capturas](VISUAL-0.34.0.md).
- Verificação: `npm run verify` (127 testes aprovados); resultados completos em `.work/verification.log`. Testes de domínio, persistência, migração, sync, navegação, gestos e offline.
- Limite da validação: testes de eventos de toque e revisão responsiva em navegador; a sensação e a integração com o gesto nativo devem ser conferidas também no aparelho Android físico.

- Etapa 5: busca com X independente do filtro de inscrição; resumo de resultados e ação Limpar filtros restauram a lista sem alterar o cadastro, os resumos ou a navegação.

- Etapas 6–8: erro de título junto ao campo; rolagem e cancelamento de gestos protegidos; ajustes de foco, rodapé e tipografia sem mudar o fluxo de cadastro.

- Persistência local confirma a releitura antes de agendar sincronização; transporte rejeita respostas de conexões trocadas.
