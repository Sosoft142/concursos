# Histórico

## 1.02 - 30/12/2026
- Limpeza de estilos antigos e recuperação da versão offline em falhas temporárias do servidor.

## 1.01 - 30/12/2026
- Atualização de ícones e remoção do atalho externo do Silhuetta. Ajuste do subtítulo em telas estreitas e da revisão de fichas repetidas.

## 0.35.23 - 30/12/2026
- Cadastro unificado, formulário manual compacto, prévia automática do JSON e atualização opcional de fichas existentes.

## 0.35.22 — 26/12/2026
- Configurações no padrão da suíte, mantendo o tema claro, acesso a backup JSON por arquivo com validação e confirmação de restauração, e opções de copiar/colar preservadas.

## 0.35.21
- Combinação de alterações independentes entre aparelhos, com base na última cópia confirmada.

## 0.35.20 — 26/12/2026
- Bloqueio de envio manual ou pendente quando o armazenamento local não confirmou a gravação.

## 0.35.19 — 26/12/2026
- Restauração local e remota confirma releitura e preserva original corrompido antes de substituir.

## 0.35.18 — 26/12/2026
- Confirmação de gravação local e proteção de respostas atrasadas da sincronização.

## 0.35.17 — 23/12/2026
- Agenda recupera o visual anterior em branco e azul-petróleo, incluindo a fonte de destaque e a contagem regressiva; cartões mais baixos e empilhados em todas as larguras.

## 0.35.16 — 23/12/2026
- Agenda compacta com o próximo passo de cada concurso ativo, incluindo eventos do cronograma além de inscrições e provas.
- Recolher/expandir junto ao título, lembrando a escolha no aparelho; atalho de cada cartão para o cronograma.

## 0.35.15 — 22/12/2026

- Exibe a data de abertura das inscrições antes de começarem, depois o prazo final; inclui campo de início no editor e reconhece eventos claros no cronograma existente.

## 0.35.14 — 22/12/2026

- Oculta o plano, o cronograma e o atalho do IBGE quando o concurso é arquivado ou removido; restaura a tela genérica e mantém o histórico de estudos.

## 0.35.13 — 21/12/2026

- Erro de título associado ao campo; proteção de gestos sobre controles e rolagem horizontal, cancelamento de múltiplos toques e movimento reduzido; refinamento dos controles de edição.

## 0.35.12 — 21/12/2026

- Padronização de busca, filtros ativos e estados vazios; limpeza independente da busca e restauração de todos os concursos.

## 0.35.11 — 21/12/2026

- Padroniza foco, navegação por teclado, nomes de janelas e fechamento com proteção de rascunhos.

## 0.35.10 — 21/12/2026

- Mantém a versão mostrada na interface alinhada com a versão do cache e verifica essa correspondência automaticamente.

## 0.35.9 — 21/12/2026

- Corrige a leitura de estados de sincronização, pesquisa todas as páginas de Gists e separa a chave de recuperação do token de acesso.
- Ajustes de instalação, mensagens e estilos compartilhados.

## 0.35.8 — 21/12/2026

- Etapa 3 da suíte Retomar: superfícies, cartões, hierarquia, espaçamentos e painel de aparência harmonizados, preservando as cores de concursos e áreas.

## 0.35.7 — 21/12/2026

- Padronização de botões, campos, janelas de edição, menus e aviso breve de cópia com a suíte Retomar; sem alteração dos dados ou da sincronização.

## 0.35.0 — 12/11/2026

- Preparação direcionada ao IBGE Recenseador: próxima sessão e progresso semanal na tela inicial; cronograma no início de Estudos e acesso direto no menu.
- Sugestão de quatro sessões de 60 min por semana, com 50% de Técnicos, 25% de Português e 25% de Matemática; tópicos distribuídos até a revisão final e simulados completos opcionais em 17 e 24/01/2027.
- Rotina ajustável, navegação semanal, acesso às matérias, marcação de sessões e prazos da seleção separados do plano de estudo.
- Histórico e rotina entram no backup e no payload da nuvem; falha de gravação preserva estado anterior. Perfil incorporado prepara aparelhos novos e restaura fichas arquivadas sem duplicar ou apagar dados.
- Revisão em 320/390/760/1024 px e 127 testes automatizados; continuidade de gestos, persistência, documentos legados e funcionamento offline.

## 0.34.0 — 08/11/2026

- Nova identidade exclusivamente clara: azul-petróleo, verde profundo, terracota e ocre; cartões com cantos discretos, divisórias e cabeçalhos sólidos.
- Ícones Material Sharp, fontes IBM Plex Sans e Space Grotesk locais, incluídas no cache offline. Ícones da instalação atualizados.
- Navegação em faixas, resumo de prazos dividido e formulários com campos brancos e títulos mais claros; revisão em 320/390/760/1024 px.
- Dados, sincronização, gestos, identificadores históricos e endereço preservados; 112 testes automatizados aprovados.

## 0.33.3 — 08/11/2026

- Corrige regressão da 0.33.2: documentos salvos sem `id` pelo próprio editor deixavam de ser aceitos na abertura e na sincronização. O formato histórico volta a ser aceito, mantendo documentos e progresso.
- Sessões protegidas exportam a cópia local original; mensagens identificam campos incompatíveis e explicam bloqueio de envio sem sobrescrever a nuvem.
- Testes reproduzem salvar/reabrir/enviar/baixar com documentos legados; 112 testes e verificação em navegador com nuvem simulada.

## 0.33.2 — 07/11/2026

- Restauração e carga remota validadas antes de substituir dados; armazenamento ilegível e falhas de gravação preservam a cópia anterior.
- Sincronização com operação exclusiva, revisão de envio congelada, proteção de edições durante download e descarte de respostas após desconexão. Reconexão de rede tenta novamente.
- Conexão lê o gist completo antes de confirmar a substituição, percorre páginas e recupera conteúdo truncado sem repassar credenciais ao host de arquivos.
- Editor mantém URLs e marcações dos tópicos preservados após inserção/reordenação; novos IDs não colidem com matérias existentes ou históricas.
- Histórico de questões mostra primeiro o registro mais novo na mesma data; notas pendentes são gravadas ao ocultar/sair do app.
- Importação recusa estrutura e datas inválidas; renderização protege links, cores e textos de conteúdo externo. Fontes e documentos vazios permanecem vazios após migração.
- Cartões arquivados alinhados; teclado ignora abas ocultas e continua disponível depois de deslizar. Mensagens distinguem envio pendente de concluído.
- Check-up documentado em `docs/CHECKUP-0.33.2.md`; 107 testes automatizados.

## 0.33.1 — 07/11/2026

- Busca em uma barra única, com filtro compacto na mesma linha; removidas as caixas sobrepostas e o contador visual.
- Campo com rótulo curto, foco visível e contagem acessível de resultados; busca por cargo/banca e filtros mantidos.
- Deslize entre abas funciona também sobre botões, links e caixas de estudo; o arraste evita cliques acidentais, mantendo toques simples, rolagem vertical e edição dos campos.

## 0.33.0 — 07/11/2026

- Identidade visual por área: índigo em Concursos, verde em Estudos, ameixa em Comparar e âmbar em prazos, com fundos e cabeçalhos coloridos.
- Cartões incorporam a cor do concurso em toda a superfície; inscrições, provas e ações ficam delimitadas em grupos próprios.
- Ícones lineares e arredondados alinhados às referências Silhuetta e Retomar; engrenagem, nuvem, calendário e comparação mais reconhecíveis.
- Nuvem SVG com estado acessível; os identificadores históricos dos ícones e os estados de sincronização são mantidos.
- Nova camada de estilo incluída nos arquivos da raiz e no cache offline.

## 0.32.0 — 06/11/2026

- Tema exclusivamente claro em páginas, campos, menu, janelas e instalação PWA; sem alternância automática pelo sistema.
- Nova paleta com contraste de texto e botões verificado; azul como padrão para novas configurações e compatibilidade com cores já escolhidas.
- Gradientes decorativos, brilho, transparência do cabeçalho e sombras dos cartões removidos; tipografia única e navegação mais discreta.
- Fontes para novos concursos recolhidas em uma seção que pode ser aberta também pelo menu lateral.
- Ícones de instalação atualizados para a nova identidade de cores, preservando o desenho e o endereço do app.
- Fechar configurações desfaz a prévia de cor que não foi salva.

## 0.31.0 — 06/11/2026

- Lista do edital monta tópicos sob demanda e libera os controles ao recolher a matéria, preservando o progresso.
- Busca reaproveita o índice textual e atualiza apenas a lista; próximo prazo calculado em uma passagem com empate estável.
- Caixas e formulários com rótulos maiores, foco visível e controles de remover/reordenar em uma faixa própria.
- Janelas no celular organizam Salvar e Cancelar na mesma linha e separam a remoção. Títulos de seções, textos longos e ficha do cargo têm melhor distribuição.
- Registro de questões com rótulos permanentes e campos uniformes.

## 0.30.1 — 06/11/2026

- Importação de concursos por arquivo JSON, com prévia e alternativa de colar texto.
- Pacotes podem incluir matérias e tópicos novos; colisões de IDs são remapeadas e reimportações não duplicam fichas.
- Importação preserva os demais concursos e progresso; ficha e matérias seguem juntas no payload de sincronização existente.
- Validação de formato, versão, referências de matérias e links antes de modificar os dados.

## 0.30.0 — 06/11/2026

- Código separado em módulos ES, estilos, dados de instalação, testes e documentação, seguindo a organização do Retomar.
- Cartões com informações legíveis e ações secundárias no gerenciamento; busca e filtros de inscrição.
- Navegação inferior e editores adaptados ao celular, com campos opcionais recolhidos.
- Gestos de toque com acompanhamento do arraste; histórico para Voltar em áreas, janelas e menu.
- Cache completo para uso offline e proteção dos caches de outros aplicativos.
- Preservados endereço, dados, backups, sincronização e identidade da instalação existente.
- Pesquisa inicial de novos editais com fontes e data de conferência.

## 0.29

Versão recuperada do repositório, com a aplicação concentrada em `index.html` e worker opcional.
