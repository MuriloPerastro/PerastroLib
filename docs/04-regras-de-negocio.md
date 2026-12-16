# 04 — Regras de negócio

As regras abaixo foram extraídas do código atual. Cada regra indica **onde está implementada** para facilitar a manutenção e a defesa do projeto.

> **Legenda de situação:** ✅ implementada · ⚠️ parcial · ❌ não implementada

---

## 1. Configuração da instituição

| ID | Regra | Situação | Onde está |
| --- | --- | --- | --- |
| RN-01 | O sistema só pode ser usado depois que o nome da instituição e o modo de organização estiverem preenchidos. Caso contrário, mostra a tela de configuração inicial. | ✅ | `src/App.jsx` e `src/pages/ConfiguracaoInicial.jsx` |
| RN-02 | O nome da instituição é obrigatório e não pode conter apenas espaços. | ✅ | `ConfiguracaoInicial.jsx`, `Configuracoes.jsx` |
| RN-03 | O modo de organização aceito é apenas `cdd` ou `estante`. | ✅ | `ConfiguracaoInicial.jsx`, `src/utils/backup.js` (`MODOS_VALIDOS`) |
| RN-04 | Ao trocar o modo de organização, os campos de localização do modo anterior são apagados de **todos** os livros, após confirmação. A operação é irreversível. | ✅ | `Configuracoes.jsx` (`alterarModoOrganizacao`) |
| RN-05 | No modo CDD, o livro usa `cdd`; no modo estante, usa `estante` e `secao`. Campos do outro modo ficam indefinidos. | ✅ | `Navbar.jsx`, `LivroDetalhes.jsx` |

---

## 2. Livros

| ID | Regra | Situação | Onde está |
| --- | --- | --- | --- |
| RN-06 | Título, autor e categoria são obrigatórios no cadastro. | ✅ | `Navbar.jsx` (`salvarLivro`) |
| RN-07 | A quantidade deve ser um número inteiro maior ou igual a 1. | ✅ | `Navbar.jsx`, `LivroDetalhes.jsx` |
| RN-08 | A quantidade não pode ser reduzida abaixo do número de empréstimos ativos daquele livro. | ✅ | `LivroDetalhes.jsx` (`salvarEdicao`) |
| RN-09 | A categoria digitada é adicionada à lista de categorias se ainda não existir (comparação sem diferenciar maiúsculas/minúsculas). | ✅ | `Navbar.jsx` |
| RN-10 | Um livro pode ter várias categorias, separadas por vírgula na edição. A primeira vira a categoria principal (`categoria`) por compatibilidade. | ✅ | `LivroDetalhes.jsx` (`salvarEdicao`) |
| RN-11 | A capa é opcional. Quando enviada, precisa ser uma imagem; é redimensionada para no máximo 600×900 e comprimida em WebP (ou PNG como reserva) até caber em cerca de 60 KB. | ✅ | `src/utils/imagem.js` |
| RN-12 | A capa pode ser trocada ou removida depois que o livro já foi publicado. | ✅ | `LivroDetalhes.jsx` (campo “Capa do livro”) |
| RN-13 | Um livro só pode ser excluído se **nunca** teve empréstimo registrado, nem devolvido. O histórico é preservado. | ✅ | `LivroDetalhes.jsx` (`excluirLivro`) |
| RN-14 | Um livro está disponível enquanto `empréstimos ativos < quantidade`. | ✅ | `LivroDetalhes.jsx`, `Emprestimo.jsx`, `Registros.jsx` |
| RN-15 | O campo `disponibilidade` é recalculado ao emprestar, devolver, excluir registro e editar quantidade. | ✅ | `Emprestimo.jsx`, `Registros.jsx`, `LivroDetalhes.jsx` |
| RN-16 | O ISBN e a sinopse são opcionais. | ✅ | `Navbar.jsx`, `LivroDetalhes.jsx` |
| RN-17 | A busca do acervo considera título, autor e localização (CDD, estante ou seção), mas não ISBN nem sinopse. | ✅ | `Livros.jsx`, `Acervo.jsx` |

---

## 3. Pessoas

| ID | Regra | Situação | Onde está |
| --- | --- | --- | --- |
| RN-18 | Nome, tipo, gênero e data de nascimento são obrigatórios. | ✅ | `Navbar.jsx` (`salvarPessoa`), `Pessoas.jsx` (`salvarEdicao`) |
| RN-19 | O tipo deve ser `Aluno`, `Professor` ou `Outro`. | ✅ | Formulários de pessoa |
| RN-20 | Quando o gênero for `Outro`, a descrição é obrigatória. | ✅ | `Navbar.jsx`, `Pessoas.jsx` |
| RN-21 | Quando o tipo for `Aluno`, a turma é obrigatória. | ✅ | `Navbar.jsx`, `Pessoas.jsx` |
| RN-22 | A turma `N/D` existe para pessoas sem turma e não pode ser cadastrada como turma normal. | ✅ | `Configuracoes.jsx`, formulários de pessoa |
| RN-23 | Matrícula, e-mail e telefone são opcionais. | ✅ | Formulários de pessoa |
| RN-24 | A data de nascimento não pode ser futura (limite no campo `date`). | ✅ | `max={hoje}` nos formulários |
| RN-25 | Uma pessoa com empréstimo ativo (`Em andamento` ou `Atrasado`) não pode ser excluída. | ✅ | `Pessoas.jsx` (`excluirPessoa`) |
| RN-26 | A exclusão de pessoa sempre pede confirmação. | ✅ | `Pessoas.jsx` |
| RN-27 | Ao renomear uma turma, todas as pessoas daquela turma são atualizadas. | ✅ | `Configuracoes.jsx` (`salvarEdicao`) |
| RN-28 | Uma turma só pode ser removida se não houver nenhuma pessoa vinculada. | ✅ | `Configuracoes.jsx` (`removerTurma`) |
| RN-29 | Não pode haver duas turmas com o mesmo nome (comparação sem diferenciar maiúsculas/minúsculas). | ✅ | `Configuracoes.jsx` |

---

## 4. Empréstimos

| ID | Regra | Situação | Onde está |
| --- | --- | --- | --- |
| RN-30 | Só é possível emprestar se houver exemplar disponível. | ✅ | `Emprestimo.jsx` (`confirmarEmprestimo`) |
| RN-31 | A data do empréstimo é sempre a data atual do sistema. | ✅ | `Emprestimo.jsx` |
| RN-32 | A data prevista de devolução deve estar entre hoje e **15 dias** à frente. | ✅ | `Emprestimo.jsx` (`limite.setDate(+15)`) |
| RN-33 | A devolução não pode ser marcada para sábado ou domingo. | ✅ | `Emprestimo.jsx` (`escolherData` e `confirmarEmprestimo`) |
| RN-34 | Existe uma lista de feriados no código, mas ela está vazia; feriados ainda não são bloqueados. | ⚠️ | `Emprestimo.jsx` (`const feriados = []`) |
| RN-35 | O status inicial do empréstimo é `Em andamento`. | ✅ | `Emprestimo.jsx` |
| RN-36 | O registro guarda um **snapshot** do livro (título, autor, categorias) e da pessoa (nome, matrícula, tipo, turma, gênero e idade na data). | ✅ | `Emprestimo.jsx` (`novoRegistro`) |
| RN-37 | Ao devolver, o status vira `Devolvido` e a data real é gravada. | ✅ | `Emprestimo`, `Registros`, `LivroDetalhes` |
| RN-38 | A exclusão de um registro é definitiva e pede confirmação. Se o empréstimo estava ativo, a disponibilidade é recalculada. | ✅ | `Registros.jsx` (`excluirRegistro`) |
| RN-39 | O status `Atrasado` aparece nos filtros e indicadores, mas **não é calculado automaticamente** pela data prevista. | ⚠️ | `Registros.jsx` |
| RN-40 | Não há limite de empréstimos simultâneos por pessoa. | ❌ | — |
| RN-41 | Não há bloqueio para a mesma pessoa pegar o mesmo título duas vezes. | ❌ | — |
| RN-42 | A mensagem de erro do empréstimo informa o limite real de 15 dias. | ✅ | `Emprestimo.jsx` (`confirmarEmprestimo`) |

> **Recomendação:** implementar o cálculo da RN-39 (comparar `dataPrevistaDevolucao` com a data atual ao carregar os registros) para que o status `Atrasado` reflita a realidade.

---

## 5. Devoluções

| ID | Regra | Situação | Onde está |
| --- | --- | --- | --- |
| RN-43 | Um empréstimo já devolvido não pode ser devolvido novamente. | ✅ | `devolverLivro` verifica `status === 'Devolvido'` |
| RN-44 | A devolução pode ser feita pela página do livro ou pela tela de registros. | ✅ | `LivroDetalhes.jsx`, `Registros.jsx` |
| RN-45 | A data real da devolução é a data do clique, no formato `AAAA-MM-DD`. | ✅ | `devolverLivro` |

---

## 6. Categorias

| ID | Regra | Situação | Onde está |
| --- | --- | --- | --- |
| RN-46 | O sistema começa com as categorias `Infantojuvenil`, `Fantasia`, `Romance` e `Aventura`. | ✅ | `BibliotecaContext.jsx` |
| RN-47 | Categorias são armazenadas como uma lista de textos. | ✅ | `perastrolib_categorias` |
| RN-48 | O cadastro de livro pode criar uma categoria nova automaticamente. | ✅ | `Navbar.jsx` |
| RN-49 | O modal “Nova Categoria” do menu ainda não salva a categoria. | ⚠️ | `Navbar.jsx` |

---

## 7. Backup e restauração

| ID | Regra | Situação | Onde está |
| --- | --- | --- | --- |
| RN-50 | O backup tem a identificação `PerastroLib`, versão, data de exportação e o conjunto de dados. | ✅ | `src/utils/backup.js` (`criarBackup`) |
| RN-51 | O backup contém livros, pessoas, registros, categorias, configurações e turmas. | ✅ | `criarBackup` |
| RN-52 | As capas fazem parte de cada livro (`capa`) e são embutidas em base64 no JSON. | ✅ | `prepararLivrosParaBackup` |
| RN-53 | Capas já em base64 são compactadas; capas em caminho/URL são lidas e convertidas antes de exportar. | ✅ | `obterCapaEmbutida` + `compactarCapa` |
| RN-54 | Se uma capa não puder ser incluída, o backup continua e o usuário é avisado. | ✅ | `Configuracoes.jsx` |
| RN-72 | Ao importar um backup, as capas em base64 são recompactadas antes de gravar, reduzindo o espaço ocupado e evitando estourar o armazenamento. | ✅ | `compactarCapasDosLivros` |
| RN-73 | A otimização de capas altera apenas capas em data URL; caminhos externos e imagens fora do padrão são preservados. | ✅ | `compactarCapasDosLivros` |
| RN-55 | O arquivo é rejeitado se não for JSON, não for do PerastroLib, tiver versão inválida/maior que a atual, não tiver dados, tiver listas inválidas, IDs repetidos ou configuração incompleta. | ✅ | `validarBackup` |
| RN-56 | A importação substitui **todos** os dados atuais e só acontece após confirmação com resumo. | ✅ | `Configuracoes.jsx` (`processarTextoDoBackup`) |
| RN-57 | A gravação é atômica: se uma chave falhar, todas as chaves voltam ao valor anterior. | ✅ | `restaurarNoArmazenamento` |
| RN-58 | O limite de leitura do arquivo de backup é 512 MB (dados + capas). | ✅ | `backup.js`, `src/desktop/neutralino.js` e `host/PonteDesktop.cs` (opcional) |
| RN-59 | O backup não é criptografado e contém dados pessoais. | ⚠️ | Aviso na tela de configurações |
| RN-60 | Backups de versão futura são rejeitados com pedido de atualização. | ✅ | `validarBackup` |

---

## 8. Persistência e identificação

| ID | Regra | Situação | Onde está |
| --- | --- | --- | --- |
| RN-61 | Cada conjunto de dados tem sua própria chave no `localStorage`. | ✅ | `CHAVES_ARMAZENAMENTO` |
| RN-62 | Toda alteração de estado é salva automaticamente por `useEffect`. | ✅ | `BibliotecaContext.jsx` |
| RN-63 | Os IDs são gerados com `Date.now()`. | ⚠️ | Pode haver colisão se dois cadastros ocorrerem no mesmo milissegundo; o ideal é `crypto.randomUUID()` |
| RN-64 | Ao abrir pela primeira vez, livros, pessoas e registros começam vazios; categorias e turmas têm valores padrão. | ✅ | `src/data/*`, `BibliotecaContext.jsx` |
| RN-65 | Itens vazios (`{}`) gravados por versões antigas são removidos ao carregar. | ✅ | `removerItensVazios` |
| RN-74 | O aplicativo usa a porta fixa `45871` para que o `localStorage` mantenha a mesma origem entre execuções. | ✅ | `neutralino.config.json` |

---

## 9. Regras de interface e navegação

| ID | Regra | Situação | Onde está |
| --- | --- | --- | --- |
| RN-66 | O botão “Fazer empréstimo” fica desabilitado quando não há exemplar disponível. | ✅ | `LivroDetalhes.jsx` |
| RN-67 | O botão “Devolver livro” só aparece para registros não devolvidos. | ✅ | `LivroDetalhes.jsx`, `Registros.jsx` |
| RN-68 | A lista de registros usa os dados atuais de livro/pessoa quando o registro antigo não tem snapshot. | ✅ | `Registros.jsx` (`registrosComDados`) |
| RN-69 | A página de livro inexistente exibe “Livro não encontrado” e um botão de volta. | ✅ | `LivroDetalhes.jsx` |
| RN-70 | Links externos abrem no navegador padrão, nunca dentro do app. | ✅ | `neutralino.config.json` (`newWindowPolicy`) e `host/JanelaPrincipal.cs` (opcional) |
| RN-71 | O aplicativo usa `HashRouter`, compatível com o servidor local do Neutralino, com o host C# opcional e com hospedagem estática. | ✅ | `src/main.jsx` |
| RN-75 | O dashboard exibe gráficos em SVG (rosca, colunas e barras) sem bibliotecas externas, com valores visíveis e tooltips nativos (`<title>`). | ✅ | `src/components/Graficos.jsx` |
| RN-76 | Indicadores contam registros de empréstimo, exceto “Leitores” (pessoas distintas); dados ausentes entram como “Não informado” ou “N/D”. | ✅ | `src/pages/Registros.jsx` |

---

## 10. Resumo das lacunas conhecidas

| Lacuna | Impacto | Prioridade sugerida |
| --- | --- | --- |
| Status `Atrasado` não é calculado | Indicadores e filtros de atraso ficam vazios | Alta |
| Modal “Nova Categoria” não salva | Usuário pode achar que cadastrou | Média |
| Sem limite de empréstimos por pessoa | Pode gerar acúmulo | Média |
| Sem bloqueio de empréstimo duplicado | Pode gerar registros repetidos | Baixa |
| IDs com `Date.now()` | Risco baixo de colisão | Baixa |
| `localStorage` com muitas capas | Pode atingir a quota | Alta (se o acervo crescer) |
| Backup sem criptografia | Exposição em caso de mau armazenamento | Média |
| Sem testes de interface | Regressões visuais não são detectadas | Média |
