# 03 — Requisitos não funcionais

## 1. Usabilidade

| ID | Requisito | Critério de aceitação |
| --- | --- | --- |
| RNF-01 | Interface em português brasileiro | Todos os textos visíveis ao usuário estão em pt-BR |
| RNF-02 | Curva de aprendizado curta | Uma pessoa da biblioteca consegue cadastrar livro, pessoa e empréstimo após uma demonstração |
| RNF-03 | Fluxos guiados | Empréstimo dividido em etapas numeradas (pessoa → devolução → conferência) |
| RNF-04 | Feedback claro | Ações relevantes exibem confirmação, erro ou aviso |
| RNF-05 | Consistência visual | Cores, botões, cards e formulários seguem o mesmo padrão de CSS |
| RNF-06 | Layout adaptável | Telas funcionam em notebooks pequenos e monitores grandes; há ajustes para telas menores |

## 2. Desempenho

| ID | Requisito | Critério de aceitação |
| --- | --- | --- |
| RNF-07 | Abertura rápida | Aplicativo abre em poucos segundos em um computador escolar comum |
| RNF-08 | Operações locais | Buscas, filtros e cálculos são feitos em memória, sem chamadas de rede |
| RNF-09 | Capas otimizadas | Imagens são redimensionadas para até 600×900 e comprimidas para cerca de 60 KB antes de salvar |
| RNF-10 | Backup eficiente | Capas são compactadas na exportação e recompactadas na importação para reduzir o tamanho do arquivo |
| RNF-44 | Processamento em lotes | Capas são processadas com concorrência limitada, evitando travar a interface em acervos grandes |
| RNF-45 | Progresso visível | Exportação, importação e otimização mostram quantas capas já foram processadas |

## 3. Confiabilidade e integridade

| ID | Requisito | Critério de aceitação |
| --- | --- | --- |
| RNF-11 | Persistência automática | Alterações em livros, pessoas, registros, turmas, categorias e configurações são salvas sem ação manual |
| RNF-12 | Validação antes da restauração | Backup inválido é rejeitado sem alterar nenhum dado |
| RNF-13 | Restauração atômica | Se qualquer gravação falhar, todas as chaves voltam ao valor anterior |
| RNF-14 | Histórico preservado | Registros mantêm título, autor, leitor e demais dados do momento do empréstimo |
| RNF-15 | Recuperação de erro | Erros de renderização são capturados pelo `ErrorBoundary` |

## 4. Segurança e privacidade

| ID | Requisito | Critério de aceitação |
| --- | --- | --- |
| RNF-16 | Permissões nativas mínimas | `nativeAllowList` do Neutralino só inclui diálogos, `os.getPath`, leitura/escrita/estatísticas de arquivo e `app.*` |
| RNF-17 | API mínima na ponte | `window.perastroDesktop` expõe apenas `exportarBackup` e `importarBackup` (Neutralino e host C# opcional) |
| RNF-18 | Navegação controlada | A janela não navega para sites externos; `newWindowPolicy: "browser"` abre links no navegador padrão |
| RNF-19 | Leitura restrita de capas | Capas empacotadas são lidas por `fetch` na mesma origem local; não há IPC de filesystem arbitrário |
| RNF-20 | Dados pessoais locais | Nenhum dado é enviado para servidores; não há telemetria |
| RNF-21 | Aviso de privacidade | A tela de backup informa que o arquivo contém dados pessoais |
| RNF-22 | Proteção do backup | O arquivo não é criptografado; a recomendação é guardá-lo em local seguro |

> **Limitação conhecida:** o backup em JSON não tem senha nem criptografia. Para dados de menores de idade, recomenda-se armazenar o arquivo em local protegido e evitar compartilhamento por canais abertos.

## 5. Portabilidade e compatibilidade

| ID | Requisito | Critério de aceitação |
| --- | --- | --- |
| RNF-23 | Windows 10/11 64 bits | Instalador NSIS gerado para `x64` |
| RNF-24 | Funcionar offline | Nenhuma funcionalidade essencial depende de internet |
| RNF-25 | Instalação simples | Instalador com atalho na área de trabalho e menu Iniciar |
| RNF-26 | Dados independentes da instalação | Desinstalar não apaga automaticamente os dados do usuário |
| RNF-27 | Estrutura multiplataforma | Front-end único; ponte desktop isolada em `src/desktop/`; caminhos tratados com `path` nos geradores de build e instalador |
| RNF-46 | Dependência do WebView2 | Windows 10/11 atualizado já traz o WebView2; o instalador verifica e oferece o link oficial quando necessário |

## 6. Armazenamento e limites

| ID | Requisito | Critério de aceitação |
| --- | --- | --- |
| RNF-28 | Armazenamento local | Dados em `localStorage`, separados por chave |
| RNF-29 | Limite de imagem | Upload de capa até 12 MB; imagem final reduzida |
| RNF-30 | Limite de backup | Arquivo de leitura de até 512 MB; capas são recompactadas na importação |
| RNF-31 | Quota do navegador | O sistema deve continuar funcionando dentro do limite do `localStorage`; capas grandes são comprimidas e podem ser otimizadas pelo botão “Otimizar capas do acervo” |

> **Limitação conhecida:** o `localStorage` do Chromium tem quota relativamente baixa (da ordem de 5–10 MB por origem). Com muitas capas, pode ser necessário migrar as imagens para **IndexedDB** ou para arquivos no disco. Isso está no [roadmap](11-roadmap-e-melhorias.md).

## 7. Manutenibilidade

| ID | Requisito | Critério de aceitação |
| --- | --- | --- |
| RNF-32 | Código organizado por responsabilidade | `pages/`, `components/`, `context/`, `desktop/`, `utils/`, `styles/`, `host/` (opcional) |
| RNF-33 | Regras centralizadas | Regras de backup em `src/utils/backup.js`; imagens em `src/utils/imagem.js` |
| RNF-34 | Lint | `npm run lint` sem erros |
| RNF-35 | Testes de backup | `npm run test:backup` cobre validação, restauração e rollback |
| RNF-36 | Documentação versionada | Esta pasta `docs/` acompanha o código |

## 8. Acessibilidade (parcial)

| ID | Requisito | Situação |
| --- | --- | --- |
| RNF-37 | Contraste legível | Parcial — paleta escura com textos claros |
| RNF-38 | Navegação por teclado | Parcial — inputs e botões nativos, mas sem testes formais |
| RNF-39 | Textos alternativos em imagens | Parcial — capas e foto possuem `alt`; ícones decorativos não |
| RNF-40 | Não depender apenas de cor | Parcial — status também usam texto |

## 9. Distribuição e tamanho

| ID | Requisito | Critério de aceitação |
| --- | --- | --- |
| RNF-41 | Instalador único | Um `.exe` NSIS instala o aplicativo por usuário, sem exigir administrador |
| RNF-42 | Tamanho otimizado | Neutralino + WebView2, compressão LZMA e apenas o necessário no pacote |
| RNF-43 | Reprodutibilidade | `npm ci` + `npx neu update` + `npm run dist` gera o instalador |
| RNF-47 | Preservação dos dados | Instalar, atualizar ou desinstalar não apaga `%APPDATA%\PerastroLib.exe` |

> **Sobre o tamanho:** com **Neutralino + WebView2**, o instalador fica na casa de **~1,8 MB** e a pasta instalada em **~3,5 MiB**. O WebView2 não é empacotado porque já faz parte do Windows 10/11 atualizado. Veja as medições no [documento de arquitetura](07-arquitetura.md).
