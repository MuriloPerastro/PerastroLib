# 09 — Testes e validação

## 1. Estratégia

O projeto combina:

- **testes automatizados** das regras críticas de backup (Node puro);
- **testes manuais guiados** dos fluxos de cadastro, empréstimo, devolução e restauração;
- **validação com a escola**, durante a implantação e o treinamento.

## 2. Testes automatizados

Arquivo: `teste-backup.mjs`  
Comando: `npm run test:backup`

Cobrem:

| # | Teste | O que valida |
| --- | --- | --- |
| 1 | Nome do arquivo | Data local no formato `PerastroLib_Backup_AAAA-MM-DD.json` |
| 2 | Round-trip | Exportar e validar sem perda de dados |
| 3 | Envelope | `app`, `backupVersion` e `exportedAt` corretos |
| 4 | Arquivo vazio | Rejeitado |
| 5 | JSON inválido | Rejeitado |
| 6 | JSON aleatório | Rejeitado |
| 7 | Array no lugar de objeto | Rejeitado |
| 8 | App errado | Rejeitado |
| 9 | Versão futura | Rejeitada com orientação de atualização |
| 10 | Sem `data` | Rejeitado |
| 11 | Livros não-lista | Rejeitado |
| 12 | Item vazio `{}` | Rejeitado |
| 13 | IDs repetidos | Rejeitados |
| 14 | Configuração sem modo | Rejeitada |
| 15 | Modo desconhecido | Rejeitado |
| 16 | Turmas não-texto | Rejeitadas |
| 17 | Backup vazio válido | Aceito (biblioteca nova) |
| 18 | Restauração em instalação limpa | Grava as seis chaves corretamente |
| 19 | Falha no meio da gravação | Reverte todas as chaves |
| 20 | Histórico preservado | Registros devolvidos e ativos idênticos |
| 21 | Capa em base64 | Preservada no round-trip |

**Resultado esperado:** `23 testes passaram`.

## 3. Testes manuais

### 3.1 Configuração

| ID | Cenário | Passos | Resultado esperado |
| --- | --- | --- | --- |
| CT-01 | Primeiro acesso | Abrir o app sem configuração | Tela de configuração inicial |
| CT-02 | Nome vazio | Tentar salvar sem nome | Alerta e não avança |
| CT-03 | Modo não escolhido | Tentar salvar sem modo | Alerta e não avança |
| CT-04 | Troca de modo | Configurações → mudar CDD/Estante | Confirmação e remoção dos campos antigos |

### 3.2 Livros

| ID | Cenário | Passos | Resultado esperado |
| --- | --- | --- | --- |
| CT-05 | Cadastro mínimo | Título, autor, categoria e quantidade | Livro aparece no acervo |
| CT-06 | Quantidade inválida | Informar 0 ou fração | Alerta e não salva |
| CT-07 | Capa | Enviar JPG grande | Imagem redimensionada e exibida |
| CT-08 | Remover capa | Editar → Remover capa → Salvar | Card volta para “Sem capa” |
| CT-09 | Trocar capa | Editar → Escolher imagem → Salvar | Nova capa em todos os lugares |
| CT-10 | Categoria nova | Cadastrar com categoria inédita | Categoria entra na lista |
| CT-11 | Busca | Pesquisar por título/autor/localização | Lista filtrada |
| CT-12 | Excluir sem histórico | Excluir livro novo | Livro removido |
| CT-13 | Excluir com histórico | Excluir livro já emprestado | Bloqueado com explicação |
| CT-14 | Quantidade abaixo do emprestado | Emprestar 2 e tentar quantidade 1 | Bloqueado |

### 3.3 Pessoas

| ID | Cenário | Passos | Resultado esperado |
| --- | --- | --- | --- |
| CT-15 | Aluno sem turma | Cadastrar aluno sem turma | Bloqueado |
| CT-16 | Gênero Outro | Selecionar Outro sem descrição | Bloqueado |
| CT-17 | Edição | Alterar nome/turma | Dados atualizados |
| CT-18 | Exclusão com empréstimo ativo | Excluir leitor com livro emprestado | Bloqueado |
| CT-19 | Renomear turma | Configurações → renomear | Pessoas da turma atualizadas |
| CT-20 | Remover turma com pessoas | Tentar remover | Bloqueado |

### 3.4 Empréstimos

| ID | Cenário | Passos | Resultado esperado |
| --- | --- | --- | --- |
| CT-21 | Empréstimo normal | Livro disponível + pessoa + data válida | Registro criado, disponibilidade reduzida |
| CT-22 | Sem exemplar | Esgotar exemplares e tentar emprestar | Botão desabilitado / bloqueio |
| CT-23 | Data no passado | Escolher data anterior a hoje | Bloqueado |
| CT-24 | Data acima de 15 dias | Escolher data além do limite | Bloqueado |
| CT-25 | Fim de semana | Escolher sábado/domingo | Bloqueado |
| CT-26 | Devolução | Devolver empréstimo ativo | Status `Devolvido`, data real, disponibilidade recalculada |
| CT-27 | Devolver duas vezes | Clicar novamente | Botão não aparece / sem alteração |
| CT-28 | Excluir registro ativo | Excluir empréstimo em andamento | Registro removido e disponibilidade recalculada |
| CT-29 | Excluir registro devolvido | Excluir registro concluído | Registro removido sem afetar disponibilidade |
| CT-30 | Histórico | Abrir detalhes do livro | Lista de empréstimos correta |

### 3.5 Backup

| ID | Cenário | Passos | Resultado esperado |
| --- | --- | --- | --- |
| CT-31 | Exportar | Configurações → Exportar | JSON salvo com data e capas |
| CT-32 | Contagem de capas | Exportar biblioteca com capas | Aviso informa quantas foram incluídas |
| CT-33 | Restaurar em instalação limpa | Exportar, limpar dados, importar | Tudo restaurado, incluindo capas |
| CT-34 | Arquivo inválido | Importar `.txt` renomeado | Rejeitado sem alterar dados |
| CT-35 | Backup de versão futura | Alterar `backupVersion` | Rejeitado com aviso |
| CT-36 | Cancelar importação | Escolher arquivo e cancelar confirmação | Nada muda |
| CT-37 | Falha de quota | Simular erro no teste automatizado | Rollback e dados anteriores mantidos |
| CT-38 | Capa indisponível | Backupear livro com caminho inválido | Backup conclui com aviso |

## 4. Checklist de release

- [ ] `npm ci` sem erros
- [ ] `npx neu update` baixa o runtime para `bin/`
- [ ] `npm run lint` sem erros
- [ ] `npm run test:backup` com 23 testes passando
- [ ] `npm run build` gera `dist/`
- [ ] `npm run dist` gera o build e o instalador em `release-neutralino/`
- [ ] Instalar em uma máquina limpa (com WebView2 disponível)
- [ ] Configuração inicial, cadastro, empréstimo e devolução
- [ ] Fechar e abrir o aplicativo; conferir que os dados continuam lá
- [ ] Exportar backup com capas
- [ ] Restaurar backup em outra instalação
- [ ] Verificar se a desinstalação não apaga `%APPDATA%\PerastroLib.exe`
- [ ] Conferir tamanho do instalador e da pasta instalada

## 5. Resultado da última validação

Execução de dezembro de 2026, com Neutralinojs 6.11.0 e WebView2 158.0.4370.33:

| Verificação | Resultado |
| --- | --- |
| `npm run lint` | Sem erros |
| `node teste-backup.mjs` | 23 testes passaram |
| `npm run build` | `dist/` gerado (HTML + CSS + JS) |
| Dashboard | Gráficos de rosca, colunas e barras em SVG renderizados com dados fictícios, incluindo tooltips e estados vazios |
| Contraste | Textos secundários, placeholders, badges e estados desabilitados revisados (WCAG AA) |
| `npm run build:slim` | `perastrolib-win_x64.exe` + `resources.neu` gerados |
| `npm run dist:slim` | Instalador NSIS com **1.850.643 bytes (~1,76 MiB)** |
| Pasta instalada | **3.681.836 bytes (~3,51 MiB)** |
| Abertura da janela | Título `PerastroLib`, processo respondendo |
| Persistência | `%APPDATA%\PerastroLib.exe\EBWebView\Default\Local Storage\leveldb` criado |
| Desinstalação | Removeu programa, atalhos e registro; preservou a pasta de dados |
| WebView2 | Dependência do sistema, não empacotada |

Para comparação, a primeira versão (que empacotava o navegador) gerava instalador de 103.709.135 bytes (~99 MiB) e pasta instalada de 325.413.813 bytes (~310 MiB).

## 6. Lacunas de teste

| Lacuna | Risco | Sugestão |
| --- | --- | --- |
| Sem testes de interface | Regressões visuais e de fluxo | Vitest + Testing Library |
| Sem teste de quota real do `localStorage` | Falha ao salvar muitas capas | Teste com IndexedDB/migração |
| Sem teste de atraso automático | Indicador incorreto | Implementar e testar a RN-39 |
| Sem teste de concorrência de IDs | Colisão improvável | Migrar para `crypto.randomUUID()` |
| Sem teste de acessibilidade | Barreiras de uso | axe-core + navegação por teclado |
| Sem teste em Windows 10 real | Compatibilidade | Máquina virtual com Win10 |
