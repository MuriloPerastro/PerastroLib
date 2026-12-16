# 02 — Requisitos funcionais

Os requisitos abaixo descrevem o comportamento esperado do sistema. A coluna **Situação** indica o que já existe no código atual.

**Prioridade:** `Essencial` (sem isso o sistema não cumpre o objetivo), `Importante` (melhora o uso) e `Desejável` (evolução).

## 1. Configuração da instituição

| ID | Requisito | Prioridade | Situação |
| --- | --- | --- | --- |
| RF-01 | Solicitar o nome da escola/biblioteca antes do primeiro uso | Essencial | Implementado |
| RF-02 | Permitir escolher o modo de organização do acervo: CDD ou Estante/Seção | Essencial | Implementado |
| RF-03 | Impedir o uso do sistema enquanto nome e modo não estiverem configurados | Essencial | Implementado |
| RF-04 | Permitir alterar o nome da instituição depois | Importante | Implementado |
| RF-05 | Permitir trocar o modo de organização, avisando que os campos de localização antigos serão apagados | Importante | Implementado |

## 2. Acervo / livros

| ID | Requisito | Prioridade | Situação |
| --- | --- | --- | --- |
| RF-06 | Cadastrar livro com título, autor, categoria, ISBN, quantidade, sinopse e capa | Essencial | Implementado |
| RF-07 | Exigir título, autor e categoria no cadastro | Essencial | Implementado |
| RF-08 | Validar quantidade como inteiro maior ou igual a 1 | Essencial | Implementado |
| RF-09 | Permitir mais de uma categoria por livro (separadas por vírgula) | Importante | Implementado |
| RF-10 | Cadastrar localização conforme o modo: CDD ou estante + seção | Essencial | Implementado |
| RF-11 | Fazer upload de capa no cadastro, com prévia | Importante | Implementado |
| RF-12 | Listar livros em cards com capa, título, autor, status e localização | Essencial | Implementado |
| RF-13 | Pesquisar por título, autor e localização (CDD, estante ou seção) | Essencial | Implementado |
| RF-14 | Filtrar por categoria e por disponibilidade | Importante | Implementado |
| RF-15 | Exibir página de detalhes com capa, dados, localização, sinopse e histórico | Essencial | Implementado |
| RF-16 | Editar todos os dados do livro depois de publicado | Essencial | Implementado |
| RF-17 | Substituir ou remover a capa de um livro já publicado | Importante | Implementado |
| RF-18 | Impedir quantidade menor que o número de exemplares emprestados | Essencial | Implementado |
| RF-19 | Excluir livro somente quando não houver histórico de empréstimos | Essencial | Implementado |
| RF-20 | Calcular e exibir quantos exemplares estão disponíveis | Essencial | Implementado |
| RF-21 | Exibir total de livros, disponíveis e emprestados no resumo do acervo | Importante | Implementado |

## 3. Pessoas / leitores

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

## 4. Turmas e categorias

| ID | Requisito | Prioridade | Situação |
| --- | --- | --- | --- |
| RF-32 | Listar turmas cadastradas | Essencial | Implementado |
| RF-33 | Adicionar turma com nome único | Essencial | Implementado |
| RF-34 | Renomear turma e atualizar as pessoas vinculadas | Importante | Implementado |
| RF-35 | Remover turma somente se não houver pessoas vinculadas | Essencial | Implementado |
| RF-36 | Reservar o valor `N/D` para pessoas sem turma | Importante | Implementado |
| RF-37 | Gerenciar categorias em uma tela própria | Desejável | **Parcial** (existe o botão “Nova Categoria”, mas o formulário ainda não salva) |
| RF-38 | Adicionar automaticamente uma categoria nova ao cadastrar um livro | Importante | Implementado |

## 5. Empréstimos e devoluções

| ID | Requisito | Prioridade | Situação |
| --- | --- | --- | --- |
| RF-39 | Iniciar empréstimo a partir da página do livro | Essencial | Implementado |
| RF-40 | Selecionar o leitor por nome ou matrícula | Essencial | Implementado |
| RF-41 | Definir a data prevista de devolução | Essencial | Implementado |
| RF-42 | Impedir empréstimo sem exemplar disponível | Essencial | Implementado |
| RF-43 | Registrar data do empréstimo, data prevista, status e dados históricos | Essencial | Implementado |
| RF-44 | Registrar devolução com a data real | Essencial | Implementado |
| RF-45 | Recalcular a disponibilidade após empréstimo, devolução ou exclusão de registro | Essencial | Implementado |
| RF-46 | Listar registros com busca por livro/pessoa e filtro por status | Essencial | Implementado |
| RF-47 | Excluir registro de empréstimo com confirmação | Importante | Implementado |
| RF-48 | Identificar automaticamente empréstimos atrasados | Importante | **Parcial** (status/filtro existem, mas nada marca o registro como `Atrasado` pela data) |
| RF-49 | Exibir histórico de empréstimos na página do livro | Importante | Implementado |
| RF-50 | Permitir devolução tanto pela página do livro quanto pela lista de registros | Importante | Implementado |

## 6. Indicadores (dashboard)

| ID | Requisito | Prioridade | Situação |
| --- | --- | --- | --- |
| RF-51 | Exibir total de empréstimos, ativos, devolvidos e leitores | Importante | Implementado |
| RF-52 | Exibir tempo médio de empréstimo | Desejável | Implementado |
| RF-53 | Exibir gráfico de barras com os livros mais emprestados | Importante | Implementado |
| RF-54 | Exibir gráfico de rosca com as categorias mais emprestadas | Importante | Implementado |
| RF-55 | Distribuir empréstimos por gênero, turma e faixa etária em gráficos | Desejável | Implementado |

## 7. Backup e restauração

| ID | Requisito | Prioridade | Situação |
| --- | --- | --- | --- |
| RF-56 | Exportar todos os dados em um único arquivo JSON | Essencial | Implementado |
| RF-57 | Incluir as capas dos livros no arquivo de backup | Importante | Implementado |
| RF-58 | Sugerir nome de arquivo com a data (`PerastroLib_Backup_AAAA-MM-DD.json`) | Desejável | Implementado |
| RF-59 | Validar o arquivo antes de importar | Essencial | Implementado |
| RF-60 | Mostrar um resumo do backup e pedir confirmação antes de substituir os dados | Essencial | Implementado |
| RF-61 | Restaurar de forma atômica (reverter tudo se alguma gravação falhar) | Essencial | Implementado |
| RF-62 | Permitir exportar/importar pelo diálogo nativo do sistema (Neutralino; host C# opcional) | Importante | Implementado |
| RF-63 | Avisar quando uma capa não puder ser incluída no backup | Desejável | Implementado |
| RF-70 | Otimizar as capas já armazenadas, reduzindo o acervo e os próximos backups | Desejável | Implementado |
| RF-71 | Recompactar as capas automaticamente ao importar backups antigos | Importante | Implementado |

## 8. Persistência e navegação

| ID | Requisito | Prioridade | Situação |
| --- | --- | --- | --- |
| RF-64 | Salvar automaticamente os dados no computador | Essencial | Implementado |
| RF-65 | Funcionar sem internet | Essencial | Implementado |
| RF-66 | Navegar entre Início, Livros, Pessoas, Registros e Configurações | Essencial | Implementado |
| RF-67 | Abrir links externos no navegador padrão, fora do aplicativo | Importante | Implementado |
| RF-68 | Exibir mensagem amigável em caso de erro inesperado | Desejável | Implementado (`ErrorBoundary`) |
| RF-69 | Manter os dados ao desinstalar o aplicativo | Importante | Implementado (`deleteAppDataOnUninstall: false`) |

## 9. Funcionalidades planejadas (não implementadas)

| Requisito | Situação |
| --- | --- |
| Reserva de obras | Planejado |
| Exportação de relatórios em PDF/CSV | Planejado |
| Limite de empréstimos por leitor | Planejado |
| Bloqueio de empréstimo duplicado do mesmo título para a mesma pessoa | Planejado |
| Cálculo automático de atraso e multa | Planejado |
| Backup automático periódico | Planejado |
| Busca por ISBN e sinopse | Planejado |
| Leitor de código de barras | Planejado |
| Múltiplos usuários/perfis de acesso | Planejado |
