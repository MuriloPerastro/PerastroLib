# Documento de requisitos — PerastroLib

**Projeto:** PerastroLib — Sistema de Gerenciamento de Biblioteca Escolar  
**Versão do documento:** 1.0 — dezembro de 2026  
**Autor:** Murilo Perastro  
**Licença:** MIT

Este documento consolida, em um único arquivo, os **requisitos funcionais**, os **requisitos não funcionais** e as **regras de negócio** do PerastroLib. A versão detalhada de cada assunto continua disponível nos documentos [02](02-requisitos-funcionais.md), [03](03-requisitos-nao-funcionais.md) e [04](04-regras-de-negocio.md).

> **Legenda de situação:** `Implementado` · `Parcial` · `Planejado`  
> **Prioridade:** `Essencial` · `Importante` · `Desejável`

---

## 1. Visão geral

O PerastroLib é um aplicativo **desktop, offline e gratuito** para controlar o acervo e os empréstimos de bibliotecas escolares e institucionais. Ele foi criado a partir de um projeto de extensão universitária e substitui o controle manual em cadernos por cadastros, busca, indicadores e backup.

### 1.1 Objetivo

Modernizar o controle do acervo e dos empréstimos, dando visibilidade à disponibilidade dos livros, aos prazos de devolução e ao histórico de cada leitor.

### 1.2 Público-alvo

- bibliotecário(a) ou responsável pela biblioteca;
- gestão escolar;
- alunos e professores (leitores);
- equipe de TI / desenvolvedor.

### 1.3 Escopo da versão atual

**Incluído:** livros e capas, pessoas, turmas, categorias, empréstimos, devoluções, histórico, dashboard, configurações da instituição, backup/restauração e instalador Windows.

**Fora do escopo:** múltiplos usuários simultâneos, nuvem, reserva de obras, multas, código de barras, relatórios em PDF e integração com sistemas acadêmicos.

### 1.4 Tecnologias

React 19, JavaScript, Vite, React Router (HashRouter), CSS, `localStorage`, Neutralinojs, Microsoft Edge WebView2 e NSIS. Há ainda uma alternativa opcional de host em C# + WebView2 para computadores com bloqueio de antivírus. O armazenamento é local; nenhum dado é enviado para servidores.

---

## 2. Requisitos funcionais

Os requisitos funcionais descrevem **o que o sistema faz**.

### 2.1 Configuração da instituição

| ID | Requisito | Prioridade | Situação |
| --- | --- | --- | --- |
| RF-01 | Solicitar o nome da escola/biblioteca antes do primeiro uso | Essencial | Implementado |
| RF-02 | Permitir escolher o modo de organização: CDD ou Estante/Seção | Essencial | Implementado |
| RF-03 | Impedir o uso enquanto nome e modo não estiverem configurados | Essencial | Implementado |
| RF-04 | Permitir alterar o nome da instituição depois | Importante | Implementado |
| RF-05 | Permitir trocar o modo de organização, avisando que a localização antiga será apagada | Importante | Implementado |

### 2.2 Acervo e livros

| ID | Requisito | Prioridade | Situação |
| --- | --- | --- | --- |
| RF-06 | Cadastrar livro com título, autor, categoria, ISBN, quantidade, sinopse e capa | Essencial | Implementado |
| RF-07 | Exigir título, autor e categoria no cadastro | Essencial | Implementado |
| RF-08 | Validar quantidade como inteiro maior ou igual a 1 | Essencial | Implementado |
| RF-09 | Permitir mais de uma categoria por livro | Importante | Implementado |
| RF-10 | Cadastrar localização conforme o modo: CDD ou estante + seção | Essencial | Implementado |
| RF-11 | Fazer upload de capa no cadastro, com prévia | Importante | Implementado |
| RF-12 | Listar livros em cards com capa, título, autor, status e localização | Essencial | Implementado |
| RF-13 | Pesquisar por título, autor e localização | Essencial | Implementado |
| RF-14 | Filtrar por categoria e por disponibilidade | Importante | Implementado |
| RF-15 | Exibir detalhes com capa, dados, localização, sinopse e histórico | Essencial | Implementado |
| RF-16 | Editar todos os dados do livro depois de publicado | Essencial | Implementado |
| RF-17 | Substituir ou remover a capa de um livro já publicado | Importante | Implementado |
| RF-18 | Impedir quantidade menor que o número de exemplares emprestados | Essencial | Implementado |
| RF-19 | Excluir livro somente quando não houver histórico de empréstimos | Essencial | Implementado |
| RF-20 | Calcular e exibir quantos exemplares estão disponíveis | Essencial | Implementado |
| RF-21 | Exibir total de livros, disponíveis e emprestados no resumo do acervo | Importante | Implementado |

### 2.3 Pessoas e leitores

| ID | Requisito | Prioridade | Situação |
| --- | --- | --- | --- |
| RF-22 | Cadastrar pessoa com nome, tipo, gênero, nascimento, turma e contatos | Essencial | Implementado |
| RF-23 | Tipos de pessoa: Aluno, Professor e Outro | Essencial | Implementado |
| RF-24 | Gêneros: Masculino, Feminino e Outro (com descrição livre) | Importante | Implementado |
| RF-25 | Exigir turma quando o tipo for Aluno | Essencial | Implementado |
| RF-26 | Permitir matrícula, e-mail e telefone opcionais | Desejável | Implementado |
| RF-27 | Pesquisar pessoas por nome ou matrícula | Essencial | Implementado |
| RF-28 | Filtrar pessoas por tipo | Importante | Implementado |
| RF-29 | Editar dados da pessoa | Essencial | Implementado |
| RF-30 | Impedir exclusão de pessoa com empréstimo ativo | Essencial | Implementado |
| RF-31 | Exibir totais de pessoas, alunos e professores | Importante | Implementado |

### 2.4 Turmas e categorias

| ID | Requisito | Prioridade | Situação |
| --- | --- | --- | --- |
| RF-32 | Listar turmas cadastradas | Essencial | Implementado |
| RF-33 | Adicionar turma com nome único | Essencial | Implementado |
| RF-34 | Renomear turma e atualizar as pessoas vinculadas | Importante | Implementado |
| RF-35 | Remover turma somente se não houver pessoas vinculadas | Essencial | Implementado |
| RF-36 | Reservar o valor `N/D` para pessoas sem turma | Importante | Implementado |
| RF-37 | Gerenciar categorias em tela própria | Desejável | Parcial |
| RF-38 | Adicionar automaticamente uma categoria nova ao cadastrar um livro | Importante | Implementado |

### 2.5 Empréstimos e devoluções

| ID | Requisito | Prioridade | Situação |
| --- | --- | --- | --- |
| RF-39 | Iniciar empréstimo a partir da página do livro | Essencial | Implementado |
| RF-40 | Selecionar o leitor por nome ou matrícula | Essencial | Implementado |
| RF-41 | Definir a data prevista de devolução | Essencial | Implementado |
| RF-42 | Impedir empréstimo sem exemplar disponível | Essencial | Implementado |
| RF-43 | Registrar data do empréstimo, data prevista, status e snapshots | Essencial | Implementado |
| RF-44 | Registrar devolução com a data real | Essencial | Implementado |
| RF-45 | Recalcular a disponibilidade após empréstimo, devolução ou exclusão | Essencial | Implementado |
| RF-46 | Listar registros com busca e filtro por status | Essencial | Implementado |
| RF-47 | Excluir registro de empréstimo com confirmação | Importante | Implementado |
| RF-48 | Identificar automaticamente empréstimos atrasados | Importante | Parcial |
| RF-49 | Exibir histórico de empréstimos na página do livro | Importante | Implementado |
| RF-50 | Permitir devolução pela página do livro e pela lista de registros | Importante | Implementado |

### 2.6 Indicadores (dashboard)

| ID | Requisito | Prioridade | Situação |
| --- | --- | --- | --- |
| RF-51 | Exibir total de empréstimos, ativos, devolvidos e leitores | Importante | Implementado |
| RF-52 | Exibir tempo médio de empréstimo | Desejável | Implementado |
| RF-53 | Exibir gráfico de barras com os livros mais emprestados | Importante | Implementado |
| RF-54 | Exibir gráfico de rosca com as categorias mais emprestadas | Importante | Implementado |
| RF-55 | Distribuir empréstimos por gênero, turma e faixa etária em gráficos | Desejável | Implementado |

### 2.7 Backup e restauração

| ID | Requisito | Prioridade | Situação |
| --- | --- | --- | --- |
| RF-56 | Exportar todos os dados em um único arquivo JSON | Essencial | Implementado |
| RF-57 | Incluir as capas dos livros no arquivo de backup | Importante | Implementado |
| RF-58 | Sugerir nome de arquivo com a data | Desejável | Implementado |
| RF-59 | Validar o arquivo antes de importar | Essencial | Implementado |
| RF-60 | Mostrar resumo e pedir confirmação antes de substituir os dados | Essencial | Implementado |
| RF-61 | Restaurar de forma atômica, revertendo tudo se falhar | Essencial | Implementado |
| RF-62 | Exportar/importar pelo diálogo nativo do sistema (Neutralino; host C# opcional) | Importante | Implementado |
| RF-63 | Avisar quando uma capa não puder ser incluída no backup | Desejável | Implementado |
| RF-70 | Otimizar as capas já armazenadas, reduzindo o acervo e os backups | Desejável | Implementado |
| RF-71 | Recompactar as capas automaticamente ao importar backups antigos | Importante | Implementado |

### 2.8 Persistência e navegação

| ID | Requisito | Prioridade | Situação |
| --- | --- | --- | --- |
| RF-64 | Salvar automaticamente os dados no computador | Essencial | Implementado |
| RF-65 | Funcionar sem internet | Essencial | Implementado |
| RF-66 | Navegar entre Início, Livros, Pessoas, Registros e Configurações | Essencial | Implementado |
| RF-67 | Abrir links externos no navegador padrão | Importante | Implementado |
| RF-68 | Exibir mensagem amigável em caso de erro inesperado | Desejável | Implementado |
| RF-69 | Manter os dados ao desinstalar o aplicativo | Importante | Implementado |

### 2.9 Funcionalidades planejadas

Reserva de obras, exportação de relatórios em PDF/CSV, limite de empréstimos por leitor, bloqueio de empréstimo duplicado, cálculo automático de atraso/multa, backup automático periódico, busca por ISBN/sinopse, leitor de código de barras e múltiplos perfis de acesso.

---

## 3. Requisitos não funcionais

Os requisitos não funcionais descrevem **como** o sistema deve se comportar.

### 3.1 Usabilidade

| ID | Requisito | Critério de aceitação |
| --- | --- | --- |
| RNF-01 | Interface em português brasileiro | Todos os textos visíveis em pt-BR |
| RNF-02 | Curva de aprendizado curta | Cadastro completo após uma demonstração |
| RNF-03 | Fluxos guiados | Empréstimo em etapas numeradas |
| RNF-04 | Feedback claro | Ações relevantes exibem confirmação, erro ou aviso |
| RNF-05 | Consistência visual | Cores, botões e cards seguem o mesmo padrão |
| RNF-06 | Layout adaptável | Funciona em notebooks pequenos e monitores grandes |

### 3.2 Desempenho

| ID | Requisito | Critério de aceitação |
| --- | --- | --- |
| RNF-07 | Abertura rápida | App abre em poucos segundos em computador escolar |
| RNF-08 | Operações locais | Buscas e cálculos em memória, sem rede |
| RNF-09 | Capas otimizadas | Imagens redimensionadas (até 600×900) e comprimidas para cerca de 60 KB |
| RNF-10 | Backup eficiente | Capas compactadas na exportação e na importação |
| RNF-44 | Processamento em lotes | Capas processadas com concorrência limitada para não travar a interface |
| RNF-45 | Progresso visível | Exportação, importação e otimização mostram o andamento |

### 3.3 Confiabilidade e integridade

| ID | Requisito | Critério de aceitação |
| --- | --- | --- |
| RNF-11 | Persistência automática | Alterações salvas sem ação manual |
| RNF-12 | Validação antes da restauração | Backup inválido é rejeitado sem alterar dados |
| RNF-13 | Restauração atômica | Falha em uma chave reverte todas as chaves |
| RNF-14 | Histórico preservado | Registros mantêm snapshots de livro e pessoa |
| RNF-15 | Recuperação de erro | Erros de renderização capturados pelo `ErrorBoundary` |

### 3.4 Segurança e privacidade

| ID | Requisito | Critério de aceitação |
| --- | --- | --- |
| RNF-16 | Permissões nativas mínimas | `nativeAllowList` só com diálogos, `os.getPath`, leitura/escrita/estatísticas e `app.*` |
| RNF-17 | API mínima na ponte | `window.perastroDesktop` expõe apenas backup (Neutralino e host C# opcional) |
| RNF-18 | Navegação controlada | `newWindowPolicy: "browser"`; janela não navega para sites externos |
| RNF-19 | Leitura restrita de capas | Capas empacotadas via `fetch` na mesma origem local; sem IPC de filesystem arbitrário |
| RNF-20 | Dados pessoais locais | Nenhum dado enviado a servidores; sem telemetria |
| RNF-21 | Aviso de privacidade | Tela de backup informa que o arquivo tem dados pessoais |
| RNF-22 | Proteção do backup | Arquivo não é criptografado; recomenda-se local seguro |

### 3.5 Portabilidade e compatibilidade

| ID | Requisito | Critério de aceitação |
| --- | --- | --- |
| RNF-23 | Windows 10/11 64 bits | Instalador NSIS `x64` |
| RNF-24 | Funcionar offline | Nenhuma função essencial depende de internet |
| RNF-25 | Instalação simples | Atalhos na área de trabalho e no menu Iniciar |
| RNF-26 | Dados independentes da instalação | Desinstalar não apaga os dados |
| RNF-27 | Estrutura multiplataforma | Front-end único; ponte isolada em `src/desktop/`; caminhos com `path` |
| RNF-46 | Dependência do WebView2 | Windows 10/11 atualizado já traz; instalador verifica e oferece link oficial |

### 3.6 Armazenamento e limites

| ID | Requisito | Critério de aceitação |
| --- | --- | --- |
| RNF-28 | Armazenamento local | Dados em `localStorage`, separados por chave |
| RNF-29 | Limite de imagem | Upload de até 12 MB; imagem final reduzida |
| RNF-30 | Limite de backup | Arquivo de até 512 MB; capas recompactadas na importação |
| RNF-31 | Quota do navegador | Capas comprimidas e botão para otimizar as já existentes |

### 3.7 Manutenibilidade

| ID | Requisito | Critério de aceitação |
| --- | --- | --- |
| RNF-32 | Código organizado por responsabilidade | `pages/`, `components/`, `context/`, `desktop/`, `utils/`, `styles/`, `host/` (opcional) |
| RNF-33 | Regras centralizadas | Backup em `src/utils/backup.js`; imagens em `src/utils/imagem.js` |
| RNF-34 | Lint | `npm run lint` sem erros |
| RNF-35 | Testes de backup | `npm run test:backup` cobre validação, restauração e rollback |
| RNF-36 | Documentação versionada | Pasta `docs/` acompanha o código |

### 3.8 Acessibilidade (parcial)

| ID | Requisito | Situação |
| --- | --- | --- |
| RNF-37 | Contraste legível | Parcial (textos e estados revisados para WCAG AA) |
| RNF-38 | Navegação por teclado | Parcial |
| RNF-39 | Textos alternativos em imagens | Parcial |
| RNF-40 | Não depender apenas de cor | Parcial |

### 3.9 Distribuição e tamanho

| ID | Requisito | Critério de aceitação |
| --- | --- | --- |
| RNF-41 | Instalador único | Um `.exe` NSIS instala o aplicativo por usuário, sem administrador |
| RNF-42 | Tamanho otimizado | Neutralino + WebView2, compressão LZMA e somente o necessário no pacote |
| RNF-43 | Reprodutibilidade | `npm ci` + `npx neu update` + `npm run dist` gera o instalador |
| RNF-47 | Preservação dos dados | Instalar, atualizar ou desinstalar não apaga `%APPDATA%\PerastroLib.exe` |

> **Sobre o tamanho:** com **Neutralino + WebView2**, o instalador fica na casa de **~1,8 MB** e a pasta instalada em **~3,5 MiB**. A primeira versão, que empacotava o navegador, tinha instalador de ~99 MiB e pasta instalada de ~310 MiB. O WebView2 não é empacotado porque já faz parte do Windows 10/11 atualizado. Veja as medições no [documento de arquitetura](07-arquitetura.md).

---

## 4. Regras de negócio

As regras de negócio descrevem **as decisões que o sistema respeita**. A coluna “Onde está” indica o arquivo principal que implementa a regra.

### 4.1 Configuração

| ID | Regra | Situação | Onde está |
| --- | --- | --- | --- |
| RN-01 | O sistema só pode ser usado após nome da instituição e modo de organização | ✅ | `App.jsx`, `ConfiguracaoInicial.jsx` |
| RN-02 | O nome da instituição é obrigatório e não pode conter apenas espaços | ✅ | `ConfiguracaoInicial.jsx`, `Configuracoes.jsx` |
| RN-03 | O modo aceito é apenas `cdd` ou `estante` | ✅ | `ConfiguracaoInicial.jsx`, `backup.js` |
| RN-04 | Trocar o modo apaga a localização antiga de todos os livros, após confirmação | ✅ | `Configuracoes.jsx` |
| RN-05 | No modo CDD usa-se `cdd`; no modo estante, `estante` e `secao` | ✅ | `Navbar.jsx`, `LivroDetalhes.jsx` |

### 4.2 Livros e capas

| ID | Regra | Situação | Onde está |
| --- | --- | --- | --- |
| RN-06 | Título, autor e categoria são obrigatórios no cadastro | ✅ | `Navbar.jsx` |
| RN-07 | A quantidade deve ser inteiro ≥ 1 | ✅ | `Navbar.jsx`, `LivroDetalhes.jsx` |
| RN-08 | A quantidade não pode ficar abaixo dos empréstimos ativos | ✅ | `LivroDetalhes.jsx` |
| RN-09 | Categoria nova é adicionada à lista sem diferenciar maiúsculas/minúsculas | ✅ | `Navbar.jsx` |
| RN-10 | Um livro pode ter várias categorias; a primeira vira a principal | ✅ | `LivroDetalhes.jsx` |
| RN-11 | A capa é opcional; é redimensionada para até 600×900 e comprimida para cerca de 60 KB | ✅ | `src/utils/imagem.js` |
| RN-12 | A capa pode ser trocada ou removida depois que o livro já foi publicado | ✅ | `LivroDetalhes.jsx` |
| RN-13 | Um livro só pode ser excluído se nunca teve empréstimo registrado | ✅ | `LivroDetalhes.jsx` |
| RN-14 | O livro está disponível enquanto empréstimos ativos < quantidade | ✅ | `LivroDetalhes.jsx`, `Emprestimo.jsx`, `Registros.jsx` |
| RN-15 | A disponibilidade é recalculada ao emprestar, devolver, excluir e editar | ✅ | `Emprestimo.jsx`, `Registros.jsx`, `LivroDetalhes.jsx` |
| RN-16 | ISBN e sinopse são opcionais | ✅ | `Navbar.jsx`, `LivroDetalhes.jsx` |
| RN-17 | A busca considera título, autor e localização, mas não ISBN nem sinopse | ✅ | `Livros.jsx`, `Acervo.jsx` |

### 4.3 Pessoas

| ID | Regra | Situação | Onde está |
| --- | --- | --- | --- |
| RN-18 | Nome, tipo, gênero e nascimento são obrigatórios | ✅ | `Navbar.jsx`, `Pessoas.jsx` |
| RN-19 | O tipo deve ser `Aluno`, `Professor` ou `Outro` | ✅ | Formulários de pessoa |
| RN-20 | Gênero `Outro` exige descrição | ✅ | `Navbar.jsx`, `Pessoas.jsx` |
| RN-21 | Tipo `Aluno` exige turma | ✅ | `Navbar.jsx`, `Pessoas.jsx` |
| RN-22 | `N/D` é reservado para pessoas sem turma | ✅ | `Configuracoes.jsx`, formulários |
| RN-23 | Matrícula, e-mail e telefone são opcionais | ✅ | Formulários de pessoa |
| RN-24 | A data de nascimento não pode ser futura | ✅ | Campos `date` com `max` |
| RN-25 | Pessoa com empréstimo ativo não pode ser excluída | ✅ | `Pessoas.jsx` |
| RN-26 | A exclusão de pessoa sempre pede confirmação | ✅ | `Pessoas.jsx` |
| RN-27 | Renomear turma atualiza as pessoas vinculadas | ✅ | `Configuracoes.jsx` |
| RN-28 | Turma só pode ser removida sem pessoas vinculadas | ✅ | `Configuracoes.jsx` |
| RN-29 | Não pode haver duas turmas com o mesmo nome | ✅ | `Configuracoes.jsx` |

### 4.4 Empréstimos e devoluções

| ID | Regra | Situação | Onde está |
| --- | --- | --- | --- |
| RN-30 | Só é possível emprestar se houver exemplar disponível | ✅ | `Emprestimo.jsx` |
| RN-31 | A data do empréstimo é sempre a data atual | ✅ | `Emprestimo.jsx` |
| RN-32 | A devolução prevista deve estar entre hoje e 15 dias à frente | ✅ | `Emprestimo.jsx` |
| RN-33 | A devolução não pode ser marcada para sábado ou domingo | ✅ | `Emprestimo.jsx` |
| RN-34 | Feriados ainda não são bloqueados (lista vazia) | ⚠️ | `Emprestimo.jsx` |
| RN-35 | O status inicial é `Em andamento` | ✅ | `Emprestimo.jsx` |
| RN-36 | O registro guarda snapshots do livro e da pessoa | ✅ | `Emprestimo.jsx` |
| RN-37 | Ao devolver, o status vira `Devolvido` e a data real é gravada | ✅ | `Emprestimo`, `Registros`, `LivroDetalhes` |
| RN-38 | Excluir registro é definitivo e recalcula a disponibilidade | ✅ | `Registros.jsx` |
| RN-39 | O status `Atrasado` não é calculado automaticamente pela data | ⚠️ | `Registros.jsx` |
| RN-40 | Não há limite de empréstimos simultâneos por pessoa | ❌ | — |
| RN-41 | Não há bloqueio de empréstimo duplicado do mesmo título | ❌ | — |
| RN-42 | A mensagem de erro informa o limite real de 15 dias | ✅ | `Emprestimo.jsx` |
| RN-43 | Um empréstimo já devolvido não pode ser devolvido novamente | ✅ | `LivroDetalhes.jsx` |
| RN-44 | A devolução pode ser feita pela página do livro ou pela lista de registros | ✅ | `LivroDetalhes.jsx`, `Registros.jsx` |
| RN-45 | A data real da devolução é a data do clique | ✅ | `devolverLivro` |

### 4.5 Categorias

| ID | Regra | Situação | Onde está |
| --- | --- | --- | --- |
| RN-46 | Categorias iniciais: Infantojuvenil, Fantasia, Romance e Aventura | ✅ | `BibliotecaContext.jsx` |
| RN-47 | Categorias são uma lista de textos | ✅ | `perastrolib_categorias` |
| RN-48 | O cadastro de livro pode criar categoria automaticamente | ✅ | `Navbar.jsx` |
| RN-49 | O modal “Nova Categoria” ainda não salva a categoria | ⚠️ | `Navbar.jsx` |

### 4.6 Backup e restauração

| ID | Regra | Situação | Onde está |
| --- | --- | --- | --- |
| RN-50 | O backup tem identificação, versão, data de exportação e dados | ✅ | `backup.js` |
| RN-51 | O backup contém livros, pessoas, registros, categorias, configurações e turmas | ✅ | `criarBackup` |
| RN-52 | As capas fazem parte de cada livro e são embutidas em base64 no JSON | ✅ | `prepararLivrosParaBackup` |
| RN-53 | Capas em base64 são compactadas; capas em caminho/URL são lidas antes de exportar | ✅ | `obterCapaEmbutida` + `compactarCapa` |
| RN-54 | Se uma capa não puder ser incluída, o backup continua e o usuário é avisado | ✅ | `Configuracoes.jsx` |
| RN-55 | O arquivo é rejeitado se for inválido, de versão futura ou tiver listas/IDs inválidos | ✅ | `validarBackup` |
| RN-56 | A importação substitui todos os dados e só ocorre após confirmação com resumo | ✅ | `Configuracoes.jsx` |
| RN-57 | A gravação é atômica e reverte tudo se uma chave falhar | ✅ | `restaurarNoArmazenamento` |
| RN-58 | O limite de leitura do backup é 512 MB | ✅ | `backup.js`, `src/desktop/neutralino.js`, `host/PonteDesktop.cs` (opcional) |
| RN-59 | O backup não é criptografado e contém dados pessoais | ⚠️ | Aviso nas configurações |
| RN-60 | Backups de versão futura são rejeitados com pedido de atualização | ✅ | `validarBackup` |
| RN-72 | Ao importar, as capas em base64 são recompactadas antes de gravar | ✅ | `compactarCapasDosLivros` |
| RN-73 | A otimização de capas altera apenas capas em data URL; caminhos externos são preservados | ✅ | `compactarCapasDosLivros` |

### 4.7 Persistência e interface

| ID | Regra | Situação | Onde está |
| --- | --- | --- | --- |
| RN-61 | Cada conjunto de dados tem sua própria chave no `localStorage` | ✅ | `CHAVES_ARMAZENAMENTO` |
| RN-62 | Toda alteração de estado é salva automaticamente | ✅ | `BibliotecaContext.jsx` |
| RN-63 | Os IDs são gerados com `Date.now()` | ⚠️ | Pode haver colisão; ideal é UUID |
| RN-64 | Livros, pessoas e registros começam vazios; categorias e turmas têm padrão | ✅ | `src/data/*`, `BibliotecaContext.jsx` |
| RN-65 | Itens vazios (`{}`) de versões antigas são removidos ao carregar | ✅ | `removerItensVazios` |
| RN-66 | “Fazer empréstimo” fica desabilitado sem exemplar disponível | ✅ | `LivroDetalhes.jsx` |
| RN-67 | “Devolver livro” só aparece para registros não devolvidos | ✅ | `LivroDetalhes.jsx`, `Registros.jsx` |
| RN-68 | Registros antigos usam os dados atuais quando não têm snapshot | ✅ | `Registros.jsx` |
| RN-69 | Livro inexistente mostra “Livro não encontrado” e botão de volta | ✅ | `LivroDetalhes.jsx` |
| RN-70 | Links externos abrem no navegador padrão | ✅ | `neutralino.config.json` (`newWindowPolicy`) e `host/JanelaPrincipal.cs` (opcional) |
| RN-71 | O app usa `HashRouter`, compatível com servidor local e hospedagem estática | ✅ | `src/main.jsx` |
| RN-74 | A porta fixa `45871` mantém a mesma origem do `localStorage` | ✅ | `neutralino.config.json` |
| RN-75 | O dashboard exibe gráficos SVG (rosca, colunas e barras) com valores visíveis e tooltips nativos | ✅ | `src/components/Graficos.jsx` |
| RN-76 | Indicadores contam registros de empréstimo, exceto “Leitores”; dados ausentes viram “Não informado”/“N/D” | ✅ | `src/pages/Registros.jsx` |

---

## 5. Resumo e rastreabilidade

| Categoria | Total | Implementado | Parcial | Planejado |
| --- | --- | --- | --- | --- |
| Requisitos funcionais | 71 | 69 | 2 | — |
| Requisitos não funcionais | 47 | 43 | 4 | — |
| Regras de negócio | 76 | 69 | 5 | 2 |

### 5.1 Lacunas conhecidas

| Lacuna | Impacto | Prioridade sugerida |
| --- | --- | --- |
| Status `Atrasado` não é calculado pela data | Filtros e indicadores de atraso ficam vazios | Alta |
| Modal “Nova Categoria” não salva | Usuário pode achar que cadastrou | Média |
| Sem limite de empréstimos por pessoa | Pode gerar acúmulo | Média |
| Sem bloqueio de empréstimo duplicado | Pode gerar registros repetidos | Baixa |
| IDs com `Date.now()` | Risco baixo de colisão | Baixa |
| Backup sem criptografia | Exposição em caso de mau armazenamento | Média |
| Sem testes de interface | Regressões visuais não são detectadas | Média |

### 5.2 Decisões de projeto

1. **Offline por padrão:** os dados ficam no computador da biblioteca.
2. **Um único arquivo de backup:** facilita transportar o acervo para outro computador.
3. **Capas em base64:** simplificam o backup, mas exigem compressão para não inflar o arquivo.
4. **Snapshots no empréstimo:** preservam o histórico mesmo se o livro ou a pessoa mudar.
5. **Restauração atômica:** evita perda de dados em caso de falha.
6. **Neutralino + WebView2:** escolhido para reduzir o instalador de ~99 MiB para ~1,76 MiB, reaproveitando o navegador do Windows e mantendo o front-end React. Para computadores com bloqueio de antivírus, existe a alternativa opcional em C# + WebView2, sem duplicar a interface.
7. **Assinatura de código planejada:** o instalador ainda não é assinado; o plano para reduzir falsos positivos e obter um certificado gratuito (SignPath Foundation) ou de baixo custo (Certum Open Source) está em [12 — Assinatura e antivírus](12-assinatura-e-antivirus.md).

---

## 6. Referências internas

- [01 — Visão geral](01-visao-geral.md)
- [02 — Requisitos funcionais](02-requisitos-funcionais.md)
- [03 — Requisitos não funcionais](03-requisitos-nao-funcionais.md)
- [04 — Regras de negócio](04-regras-de-negocio.md)
- [05 — Modelo de dados](05-modelo-de-dados.md)
- [06 — Fluxos e casos de uso](06-fluxos-e-casos-de-uso.md)
- [07 — Arquitetura](07-arquitetura.md)
- [08 — Como foi desenvolvido](08-como-foi-desenvolvido.md)
- [09 — Testes e validação](09-testes-e-validacao.md)
- [10 — Manual de uso](10-manual-de-uso.md)
- [11 — Roadmap e melhorias](11-roadmap-e-melhorias.md)
- [12 — Assinatura e antivírus](12-assinatura-e-antivirus.md)
