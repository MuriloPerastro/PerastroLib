# 07 — Arquitetura

## 1. Visão geral

O PerastroLib é uma aplicação **desktop** dividida em quatro partes:

1. **Renderer (React + Vite)** — interface, estado e regras de negócio; persiste no `localStorage`.
2. **Ponte desktop (`src/desktop/neutralino.js`)** — expõe `window.perastroDesktop` para o restante do código.
3. **Runtime Neutralinojs** — binário nativo pequeno que cria a janela, serve os arquivos locais e executa as APIs nativas.
4. **WebView2** — navegador já presente no Windows 10/11 atualizado; renderiza a interface.

```mermaid
flowchart TB
    subgraph App["Aplicativo desktop"]
        REND["Renderer<br/>React + Vite"]
        PONTE["Ponte desktop<br/>src/desktop/neutralino.js"]
        NEU["Runtime Neutralinojs<br/>perastrolib-win_x64.exe"]
    end

    subgraph SO["Sistema operacional"]
        WV["Microsoft Edge WebView2"]
        DLG["Diálogos nativos de arquivo"]
        FS["Sistema de arquivos"]
    end

    subgraph Dados["Armazenamento local"]
        LS[("localStorage<br/>%APPDATA%\\PerastroLib.exe")]
        BK["Backup JSON"]
    end

    REND -- "window.perastroDesktop" --> PONTE
    PONTE -- "APIs nativas" --> NEU
    NEU --> WV
    NEU --> DLG
    DLG --> FS
    REND -- "estado React" --> LS
    REND -- "exportar/importar" --> BK
    PONTE -- "ler/gravar" --> FS
```

> O aplicativo usa **Neutralinojs** como runtime oficial. Para computadores em que o antivírus bloqueia o runtime do Neutralino, existe uma alternativa opcional em **C# + WebView2** (`host/`), gerada apenas com `npm run dist:host` e com a mesma interface React.

## 2. Estrutura de pastas

```text
PerastroLib/
├── bin/                      # binários do Neutralino baixados por "neu update" (não versionado)
├── host/                     # alternativa opcional em C# + WebView2 (npm run dist:host)
├── installer/
│   └── instalador.nsi        # instalador NSIS por usuário
├── public/
│   ├── perastrolib-icon.png  # ícone da janela/favicon
│   └── assets/
│       ├── muriloperastro.png
│       └── perastrolib-icon.ico
├── scripts/
│   ├── gerar-host.mjs        # compila o host C# + WebView2 (opcional)
│   └── gerar-instalador.mjs  # localiza o makensis e compila o NSIS
├── src/
│   ├── components/
│   │   ├── ErrorBoundary.jsx
│   │   ├── Footer.jsx
│   │   ├── Graficos.jsx      # gráficos SVG do dashboard (rosca, colunas e barras)
│   │   ├── LivroCard.jsx
│   │   └── Navbar.jsx
│   ├── context/
│   │   └── BibliotecaContext.jsx  # estado global + persistência
│   ├── data/                 # dados iniciais (listas vazias)
│   ├── desktop/
│   │   └── neutralino.js     # ponte com as APIs nativas do Neutralino
│   ├── pages/
│   │   ├── Acervo.jsx
│   │   ├── ConfiguracaoInicial.jsx
│   │   ├── Configuracoes.jsx
│   │   ├── Emprestimo.jsx
│   │   ├── LivroDetalhes.jsx
│   │   ├── Livros.jsx
│   │   ├── Pessoas.jsx
│   │   └── Registros.jsx
│   ├── styles/
│   ├── utils/
│   │   ├── backup.js         # validação, serialização e restauração
│   │   └── imagem.js         # redimensionamento/compressão de capas
│   ├── App.jsx
│   └── main.jsx              # HashRouter + provider + ErrorBoundary
├── docs/                     # esta documentação
├── neutralino.config.json    # janela, porta fixa, allowlist e build
├── index.html
├── package.json
├── vite.config.js
└── teste-backup.mjs          # testes automatizados do backup
```

Pastas geradas e ignoradas pelo Git:

- `dist/` — build do Vite.
- `release-neutralino/` — executável, `resources.neu` e instalador gerados por `npm run dist`.
- `release-host/` — executável, DLLs do WebView2 e instalador da alternativa opcional (`npm run dist:host`).
- `bin/` — binários nativos baixados por `npx neu update`.
- `.tmp/` e `.storage/` — artefatos de execução/build do Neutralino.

## 3. Camadas e responsabilidades

| Camada | Arquivos | Responsabilidade |
| --- | --- | --- |
| **Apresentação** | `pages/`, `components/`, `styles/` | Telas, formulários, listagens e feedback |
| **Estado** | `context/BibliotecaContext.jsx` | Fonte única dos dados, carregamento e persistência |
| **Regras/utilitários** | `utils/backup.js`, `utils/imagem.js` | Validação, serialização, compressão de imagem |
| **Desktop** | `src/desktop/neutralino.js` | Ponte entre o renderer e as APIs nativas (Neutralino e host C# opcional) |
| **Runtime** | `neutralino.config.json`, `bin/`, `host/` | Janela, servidor local, allowlist e ícone |
| **Build** | `vite.config.js`, `package.json`, `scripts/`, `installer/` | Empacotamento e instalador |

## 4. Fluxo de dados

```mermaid
sequenceDiagram
    participant U as Usuário
    participant P as Página/Componente
    participant C as BibliotecaContext
    participant L as localStorage

    U->>P: cadastra/edita/empresta
    P->>C: setLivros / setPessoas / setRegistros
    C-->>P: novo estado (React re-renderiza)
    C->>L: useEffect grava a lista inteira
    U->>P: recarrega o app
    P->>C: inicializa com carregarDados(chave)
    C->>L: getItem(chave)
    L-->>C: JSON salvo
    C-->>P: dados restaurados
```

Pontos importantes:

- O estado é carregado de forma **síncrona** na inicialização (`useState(() => carregarDados(...))`).
- Cada lista tem seu próprio `useEffect`, que grava a lista inteira sempre que ela muda.
- A restauração de backup grava primeiro no `localStorage` e só depois atualiza o estado.
- Não há chamadas HTTP para servidor remoto; o servidor do Neutralino é local.

### Porta fixa e persistência

O aplicativo usa a porta **45871** (`port` em `neutralino.config.json`). Isso é intencional: o `localStorage` é separado por origem (`http://127.0.0.1:45871`). Se a porta mudasse a cada inicialização, o navegador entenderia que é outro site e o acervo pareceria vazio.

Os dados do WebView2 ficam em:

```text
%APPDATA%\PerastroLib.exe\
└── EBWebView\Default\Local Storage\leveldb\
```

O instalador e o desinstalador **não apagam essa pasta**.

## 5. Rotas

| Rota | Tela |
| --- | --- |
| `/` | Acervo/Início |
| `/livros` | Lista completa de livros |
| `/livros/:id` | Detalhes do livro |
| `/livros/:id/emprestimo` | Realizar empréstimo |
| `/pessoas` | Pessoas |
| `/registros` | Registros e dashboard |
| `/configuracoes` | Configurações, turmas e backup |

O `HashRouter` foi mantido para que as rotas funcionem no servidor local do Neutralino, no host C# opcional e em qualquer hospedagem estática.

## 6. Ponte desktop

Todo o front-end conversa apenas com `window.perastroDesktop`:

```js
window.perastroDesktop.exportarBackup(conteudo, nomeSugerido)
window.perastroDesktop.importarBackup()
```

No Neutralino, `src/desktop/neutralino.js` monta essa API com:

| Recurso | API nativa | Uso |
| --- | --- | --- |
| `os.showSaveDialog` | diálogo “Salvar como” | escolher onde salvar o backup |
| `os.showOpenDialog` | diálogo “Abrir” | escolher o backup para importar |
| `os.getPath('documents')` | pasta Documentos | nome sugerido do arquivo |
| `filesystem.writeFile` | escrita | gravar o JSON |
| `filesystem.readFile` | leitura | ler o JSON |
| `filesystem.getStats` | tamanho | recusar arquivos acima de 512 MB |

A leitura das capas empacotadas (exemplos do acervo) usa `fetch` na mesma origem, sem IPC de filesystem. Por isso a ponte do Neutralino **não expõe** `lerImagem`.

O host opcional em C# + WebView2 (`host/PonteDesktop.cs`) atende ao mesmo contrato: expõe `exportarBackup` e `importarBackup` via `window.chrome.webview.hostObjects`, e a ponte em `src/desktop/neutralino.js` converte as respostas para o mesmo formato usado no Neutralino. O restante do front-end não muda.

## 7. Segurança

| Medida | Implementação |
| --- | --- |
| API nativa mínima | `nativeAllowList` só com `app.*`, diálogos, `os.getPath`, leitura/escrita/estatísticas de arquivo e `debug.*` |
| Servidor apenas local | `enableServer: true`, `url: "/"`, sem exposição na rede |
| Token de sessão | `tokenSecurity: "one-time"` |
| Links externos | `newWindowPolicy: "browser"` — abrem no navegador padrão |
| Sem servidor remoto | Nenhum dado sai da máquina |
| Limite de arquivo | 512 MB no backup; imagens de capa até 12 MB antes da compressão |
| Host C# opcional | WebView2 com navegação externa bloqueada e ponte exposta apenas para backup |

**O que não existe:** autenticação, perfis de usuário, criptografia do backup e assinatura digital do instalador. Em uma biblioteca escolar, o controle de acesso é físico (o computador da biblioteca). O plano para reduzir falsos positivos de antivírus e assinar os binários está em [12 — Assinatura e antivírus](12-assinatura-e-antivirus.md).

## 8. Build e distribuição

```mermaid
flowchart LR
    DEV["npm run dev"] --> VITE["Vite dev server<br/>localhost:5173"]
    DEVD["npm run dev:desktop"] --> BUILD["npm run build"]
    BUILD --> DIST["dist/<br/>HTML + JS + CSS + assets"]
    DIST --> NEUB["neu build --release"]
    NEUB --> REL["release-neutralino/perastrolib/<br/>perastrolib-win_x64.exe + resources.neu"]
    REL --> NSIS["node scripts/gerar-instalador.mjs"]
    NSI["installer/instalador.nsi"] --> NSIS
    NSIS --> EXE["release-neutralino/<br/>PerastroLib Setup 1.0.0.exe"]
    BUILD -. "opcional: npm run dist:host" .-> HOSTREL["release-host/<br/>PerastroLib.exe + WebView2 + app/"]
    HOSTREL -.-> HOSTEXE["release-neutralino/<br/>PerastroLib Setup 1.0.0-host.exe"]
```

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Vite no navegador (desenvolvimento rápido da interface) |
| `npm run dev:desktop` | Gera `dist/` e abre a janela do Neutralino |
| `npm run app` | Abre o Neutralino usando o build existente |
| `npm run build` | Gera `dist/` |
| `npm run build:slim` | `vite build` + `neu build --release` |
| `npm run build:host` | Gera `dist/` e compila o host opcional em C# + WebView2 (`release-host/`) |
| `npm run dist` | Atalho para `dist:slim` |
| `npm run dist:slim` | Gera o build e o instalador oficial em `release-neutralino/` |
| `npm run dist:host` | Gera o build e o instalador da alternativa opcional (`...-host.exe`) |
| `npm run lint` | Executa o ESLint |
| `npm run test:backup` | Executa os testes do backup |

> Antes do primeiro build é preciso baixar os binários do runtime com `npx neu update`. O comando cria a pasta `bin/`, que não vai para o Git.

### Configuração do Neutralino

`neutralino.config.json` define:

- `port: 45871` — origem estável do `localStorage`.
- `documentRoot: "/dist/"` e `resourcesPath: "/dist/"` — o build do Vite é o conteúdo servido.
- `singlePageServe: true` — rotas do React com recarregamento direto.
- `binaryName: "perastrolib"` — nome do executável gerado.
- `distributionPath: "/release-neutralino"` — saída do build.
- `applicationIcon` — ícone embutido no `.exe`.
- `nativeAllowList` — permissões nativas mínimas.
- `resourcesExclude` — deixa fora do pacote os source maps e o `.ico`, que é usado apenas pelo instalador (a janela usa o PNG).

### Instalador

`installer/instalador.nsi` é compilado por `scripts/gerar-instalador.mjs`, que procura o `makensis.exe` na variável `MAKENSIS`, no PATH ou em uma instalação padrão do NSIS.

Características do instalador oficial (Neutralino):

- **Por usuário**, sem pedir administrador: instala em `%LOCALAPPDATA%\Programs\PerastroLib`.
- Arquivos: `PerastroLib.exe` (runtime `perastrolib-win_x64.exe` renomeado), `resources.neu` e `Uninstall.exe`.
- Atalhos na Área de Trabalho e no Menu Iniciar.
- Registro de desinstalação em `HKCU\Software\Microsoft\Windows\CurrentVersion\Uninstall\PerastroLib`.
- Verifica o WebView2 Runtime e oferece o link de download se necessário.
- **Preserva** `%APPDATA%\PerastroLib.exe` ao desinstalar.

### Alternativa opcional: host C# + WebView2

Em computadores em que o antivírus bloqueia o runtime do Neutralino, o projeto oferece uma alternativa opcional:

```bash
npm run dist:host
```

O comando gera `release-host/PerastroLib.exe` (host WinForms com WebView2) e o instalador `release-neutralino/PerastroLib Setup 1.0.0-host.exe`, usando o mesmo `installer/instalador.nsi` com a flag `/DHOST_BUILD`. O host serve o build em `http://127.0.0.1:45871/`, mantém a mesma origem e a mesma pasta de dados do aplicativo oficial e expõe a mesma ponte de backup.

## 9. Tamanho do instalador e do aplicativo

### Versão atual (Neutralino + WebView2)

Medições de dezembro de 2026, com Neutralinojs 6.11.0 e WebView2 já instalado no Windows:

| Componente | Tamanho medido |
| --- | --- |
| **Instalador NSIS** | **1.849.918 bytes (~1,76 MiB)** |
| Pasta instalada | **3.681.836 bytes (~3,51 MiB)** |
| `PerastroLib.exe` (runtime Neutralino) | 2.596.352 bytes (~2,48 MiB) |
| `resources.neu` (HTML, JS, CSS e assets) | 771.599 bytes (~0,74 MiB) |
| `Uninstall.exe` | 313.885 bytes (~0,30 MiB) |
| WebView2 | já faz parte do Windows 10/11 atualizado; não é empacotado |

### Comparação com a primeira versão

| Versão | Instalador | Pasta instalada |
| --- | --- | --- |
| Primeira versão (navegador empacotado) | 103.709.135 bytes (~99 MiB) | 325.413.813 bytes (~310 MiB) |
| **Neutralino (atual)** | **1.849.918 bytes (~1,76 MiB)** | **3.681.836 bytes (~3,51 MiB)** |

Redução aproximada:

- Instalador: **~98,2% menor**.
- Pasta instalada: **~98,8% menor**.

O ganho vem de não empacotar o Chromium nem o Node.js: o Neutralino usa o WebView2 que já existe no sistema. O custo é a dependência do WebView2 (presente por padrão no Windows 10/11 atualizado; o instalador orienta o download quando necessário).

> Os valores variam com a versão do Neutralino, do Vite e com os assets incluídos. Meça novamente com `npm run dist` antes de publicar uma release.

## 10. Decisões de arquitetura

| Decisão | Motivo |
| --- | --- |
| Estado global em Context | Evita passar dados por muitos níveis e mantém uma fonte única |
| `localStorage` em vez de banco | Simplicidade, zero configuração e funcionamento offline |
| Backup JSON em vez de ZIP | Um único arquivo, fácil de validar e restaurar; capas em base64 |
| Capas comprimidas no cliente | Reduz espaço e mantém o backup portátil; processamento em lotes evita travar a interface |
| `HashRouter` | Compatível com servidor local, `file://` e hospedagem estática |
| **Neutralino + WebView2** | Instalador e pasta instalada na casa de poucos MB, sem reescrever a interface React |
| Porta fixa `45871` | Mantém a mesma origem do `localStorage` entre execuções |
| Ponte `window.perastroDesktop` | Isola o restante do código das APIs de cada runtime |
| Host C# + WebView2 opcional | Alternativa quando o antivírus bloqueia o runtime do Neutralino, sem duplicar a interface |
| Gráficos em SVG sem biblioteca | Dashboard leve, acessível e sem dependências novas |
| Assinatura de código planejada | Reduzir alertas do SmartScreen e falsos positivos ([doc 12](12-assinatura-e-antivirus.md)) |
| Testes do backup em Node puro | Validação sem depender de interface gráfica |
