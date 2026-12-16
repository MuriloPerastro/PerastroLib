<p align="center">
  <img src="docs/assets/PerastroLibBanner.png" alt="PerastroLib — Sistema de Gerenciamento de Biblioteca" width="900"/>
</p>

<h3 align="center">Gestão de bibliotecas escolares: simples, gratuita, offline e leve.</h3>

<p align="center">
  <a href="https://github.com/MuriloPerastro/PerastroLib/releases/latest"><strong>Baixar para Windows</strong></a>
  &nbsp;•&nbsp;
  <a href="#funcionalidades">Funcionalidades</a>
  &nbsp;•&nbsp;
  <a href="#telas">Telas</a>
  &nbsp;•&nbsp;
  <a href="#backup-dos-dados">Backup</a>
  &nbsp;•&nbsp;
  <a href="docs/README.md">Documentação</a>
  &nbsp;•&nbsp;
  <a href="#desenvolvimento">Desenvolvedores</a>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB"/>
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white"/>
  <img alt="Neutralinojs" src="https://img.shields.io/badge/Neutralinojs-FFB000?logo=neutralinojs&logoColor=black"/>
  <img alt="WebView2" src="https://img.shields.io/badge/WebView2-0078D4?logo=microsoftedge&logoColor=white"/>
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black"/>
  <img alt="Windows" src="https://img.shields.io/badge/Windows-0078D6?logo=windows&logoColor=white"/>
  <img alt="Licença MIT" src="https://img.shields.io/badge/licen%C3%A7a-MIT-3DA639?logo=opensourceinitiative&logoColor=white"/>
  <img alt="Instalador com cerca de 1,8 MB" src="https://img.shields.io/badge/instalador-~1%2C8%20MB-2563EB"/>
</p>

<p align="center">
  <img src="docs/assets/demonstracao.gif" alt="Demonstração do PerastroLib: dashboard com gráficos, acervo, página do livro, registros e backup" width="880"/>
  <br/>
  <sub>Dashboard, acervo, livro, registros e backup — capturas com dados de demonstração</sub>
</p>

---

## Sobre o projeto

O **PerastroLib** é um aplicativo desktop para controlar o acervo e os empréstimos de bibliotecas escolares. Ele nasceu de um **Projeto de Extensão Universitária** na biblioteca do **Colégio Estadual de Tempo Integral Edivaldo Machado Boaventura**, em Barra do Mendes – BA, onde o controle era todo feito em cadernos.

Foi pensado para uma comunidade escolar de cerca de 300 pessoas, mas pode ser usado por qualquer escola ou biblioteca: cada instituição informa o próprio nome, escolhe o modo de organização e cadastra as suas turmas. Funciona **offline**, guarda os dados no próprio computador e cabe em um instalador de **~1,8 MB**.

### Como o projeto foi construído

- Entrevistas com a gestão e os alunos, além de vistoria no espaço da biblioteca
- Levantamento de requisitos funcionais, não funcionais e regras de negócio
- Modelagem dos dados e dos fluxos de empréstimo, devolução e backup
- Desenvolvimento dos módulos de acervo, pessoas, registros e indicadores
- Ajustes a partir do feedback da equipe da escola
- Implantação da versão oficial e treinamento prático em novembro de 2026

> Toda a documentação — requisitos, regras de negócio, modelo de dados, arquitetura, fluxogramas e manual de uso — está em **[`docs/`](docs/README.md)**.

---

## Como baixar e usar

Não precisa configurar ambiente de desenvolvimento nem ter internet.

1. Acesse a página de [**Releases**](https://github.com/MuriloPerastro/PerastroLib/releases/latest).
2. Baixe o instalador para Windows (`PerastroLib Setup 2.0.0.exe`, cerca de **1,8 MB**).
3. Execute o arquivo e siga as instruções de instalação.
4. Abra o PerastroLib e informe o nome da sua instituição na configuração inicial.
5. Cadastre turmas, livros e pessoas, e comece a registrar os empréstimos.

O aplicativo usa o **Microsoft Edge WebView2**, que já vem instalado no Windows 10/11 atualizado. Se ele não estiver disponível, o instalador oferece o link oficial de download.

> [!NOTE]
> Os dados ficam armazenados **localmente** neste computador. Para trocar de máquina, reinstalar ou se proteger de falhas, use o [backup](#backup-dos-dados).

> [!IMPORTANT]
> O instalador ainda **não tem assinatura digital**, então alguns antivírus e o SmartScreen podem exibir alertas com arquivos novos. Baixe somente pelas Releases oficiais do GitHub e veja o plano em [Assinatura e antivírus](docs/12-assinatura-e-antivirus.md). Em computadores em que o runtime do Neutralino é bloqueado, existe a alternativa opcional `PerastroLib Setup 2.0.0-host.exe` (C# + WebView2), com a mesma interface e os mesmos dados.

---

## Funcionalidades

| Módulo | O que faz |
|---|---|
| **Acervo** | Cadastro, consulta, edição e busca de livros por título, autor, estante ou seção |
| **Capas** | Envio, troca e remoção da capa de qualquer livro, inclusive já cadastrado |
| **Pessoas** | Cadastro de alunos, professores e demais leitores, com busca por nome ou matrícula |
| **Empréstimos** | Registro de retiradas, prazos e devoluções, com bloqueio quando não há exemplar disponível |
| **Disponibilidade** | Cálculo automático de exemplares disponíveis e empréstimos ativos |
| **Histórico** | Registros com snapshots dos dados do livro e do leitor no momento da retirada |
| **Dashboard** | Indicadores, tempo médio e gráficos de situação, livros, categorias, gênero, faixa etária e turmas |
| **Organização** | Turmas, categorias e configurações da instituição nos modos CDD ou Estante/Seção |
| **Backup** | Exportação e restauração de todos os dados e capas em um único arquivo JSON |

---

## Telas

<p align="center">
  <img src="docs/assets/telas/dashboard.png" alt="Dashboard do PerastroLib com indicadores e gráficos em SVG" width="860"/>
  <br/>
  <sub><strong>Dashboard</strong> — indicadores e gráficos de rosca, colunas e barras feitos em SVG, sem bibliotecas externas</sub>
</p>

| Acervo | Página do livro |
| :---: | :---: |
| <img src="docs/assets/telas/acervo.png" alt="Acervo de livros com capas, disponibilidade e filtros" width="420"/> | <img src="docs/assets/telas/livro-detalhes.png" alt="Página do livro com dados, empréstimo e histórico" width="420"/> |
| **Acervo** — capas, disponibilidade, busca e filtros por categoria | **Livro** — dados, empréstimo, edição e histórico de leitores |
| **Pessoas** | **Registros** |
| <img src="docs/assets/telas/pessoas.png" alt="Lista de pessoas com busca e filtros por tipo" width="420"/> | <img src="docs/assets/telas/registros.png" alt="Registros de empréstimo com busca, filtros e status" width="420"/> |
| **Pessoas** — alunos, professores e leitores com busca por nome ou matrícula | **Registros** — empréstimos, atrasos, devoluções e gestão |

<details>
<summary><strong>Ver mais capturas</strong> — todos os livros e configurações</summary>
<br/>

| Todos os livros | Configurações e backup |
| :---: | :---: |
| <img src="docs/assets/telas/livros.png" alt="Todos os livros com filtros de categoria e status" width="420"/> | <img src="docs/assets/telas/configuracoes.png" alt="Configurações da instituição, turmas e backup" width="420"/> |

</details>

> Todas as capturas usam dados fictícios de uma biblioteca de demonstração.

---

## Backup dos dados

O backup é **manual** e fica em um único arquivo **JSON**. Em **Configurações → Backup e restauração**, clique em **Exportar backup** e escolha onde salvar (o nome sugerido é `PerastroLib_Backup_AAAA-MM-DD.json`). Para restaurar, clique em **Importar backup**, selecione o arquivo e confirme o resumo exibido.

O arquivo inclui **todos os dados** — livros, pessoas, registros, categorias, turmas e configurações — e **as capas dos livros**, que são redimensionadas e comprimidas durante a exportação. A restauração valida o arquivo antes de substituir qualquer coisa e é **atômica**: se algo falhar, os dados anteriores são mantidos.

Recomendo guardar uma cópia do backup **fora do computador da biblioteca** (pendrive ou nuvem institucional), para proteger os dados contra falhas do equipamento.

> [!WARNING]
> O arquivo de backup contém dados pessoais de alunos e leitores e **não é criptografado**. Guarde-o em local seguro e não o compartilhe por canais abertos.

---

## Tecnologias

| Tecnologia | Uso |
|---|---|
| **React 19** | Interface e componentes |
| **JavaScript** | Funcionalidades e regras de negócio |
| **Vite** | Desenvolvimento e build do front-end |
| **React Router (HashRouter)** | Navegação entre telas |
| **CSS** | Estilização, identidade visual e gráficos |
| **SVG** | Gráficos do dashboard (rosca, colunas e barras), sem biblioteca externa |
| **localStorage (JSON)** | Armazenamento local dos dados |
| **Neutralinojs** | Runtime desktop oficial para Windows |
| **Microsoft Edge WebView2** | Navegador usado para renderizar a interface (já vem no Windows) |
| **NSIS** | Geração do instalador (`installer/instalador.nsi`) |
| **C# + WebView2 (opcional)** | Host alternativo para computadores em que o antivírus bloqueia o runtime do Neutralino |
| **Node.js** | Testes automatizados do backup (`teste-backup.mjs`) |

---

## Desenvolvimento

Requisitos: [Node.js](https://nodejs.org/) e, para gerar o instalador, [NSIS](https://nsis.sourceforge.io/) instalado.

```bash
git clone https://github.com/MuriloPerastro/PerastroLib.git
cd PerastroLib
npm ci
npx neu update       # baixa o runtime do Neutralino para a pasta bin/
npm run dev          # Vite no navegador (desenvolvimento da interface)
npm run dev:desktop  # gera o build e abre a janela do aplicativo
```

| Comando | O que faz |
|---|---|
| `npm run app` | Abre a janela do Neutralino usando o build existente |
| `npm run build` | Gera `dist/` (front-end) |
| `npm run build:slim` | Gera o `dist/` e o pacote do Neutralino em `release-neutralino/` |
| `npm run build:host` | Gera o `dist/` e compila o host opcional em C# + WebView2 |
| `npm run lint` | Executa o ESLint |
| `npm run test:backup` | Executa os 23 testes automatizados do backup |
| `npm run dist` | Gera o build e o instalador oficial (`release-neutralino/`) |
| `npm run dist:host` | Gera o build e o instalador da alternativa opcional (`...-host.exe`) |

### Estrutura do repositório

```text
PerastroLib/
├── bin/                    # runtime do Neutralino baixado por "neu update" (não versionado)
├── docs/                   # documentação, diagramas e imagens do README
│   └── assets/             # banner, demonstração e capturas em telas/
├── host/                   # host opcional em C# + WebView2
├── installer/              # script NSIS do instalador
├── public/                 # ícone e assets usados pelo aplicativo
├── scripts/                # geradores do host e do instalador
├── src/                    # React: pages, components, context, desktop, utils, styles
├── neutralino.config.json  # janela, porta fixa, permissões e build
├── teste-backup.mjs        # testes automatizados do backup
└── package.json
```

As pastas `release-neutralino/`, `release-host/`, `dist/`, `bin/`, `.tmp/` e `node_modules/` são geradas pelo build e não são versionadas.

---

## Documentação

| Documento | Conteúdo |
|---|---|
| [Documento de requisitos](docs/DOCUMENTO-DE-REQUISITOS.md) | **Versão consolidada** de requisitos funcionais, não funcionais e regras de negócio |
| [Visão geral](docs/01-visao-geral.md) | Problema, objetivos, público e escopo |
| [Requisitos funcionais](docs/02-requisitos-funcionais.md) | Funcionalidades por módulo |
| [Requisitos não funcionais](docs/03-requisitos-nao-funcionais.md) | Qualidade, segurança e limites |
| [Regras de negócio](docs/04-regras-de-negocio.md) | Regras detalhadas com referência ao código |
| [Modelo de dados](docs/05-modelo-de-dados.md) | Entidades, dicionário de dados e ER |
| [Fluxos e casos de uso](docs/06-fluxos-e-casos-de-uso.md) | Fluxogramas Mermaid |
| [Arquitetura](docs/07-arquitetura.md) | Camadas, ponte desktop, build e tamanho do instalador |
| [Como foi desenvolvido](docs/08-como-foi-desenvolvido.md) | Metodologia, etapas e implantação |
| [Testes e validação](docs/09-testes-e-validacao.md) | Casos de teste, testes automatizados e lacunas |
| [Manual de uso](docs/10-manual-de-uso.md) | Passo a passo para a biblioteca |
| [Roadmap](docs/11-roadmap-e-melhorias.md) | Pendências e evolução |
| [Assinatura e antivírus](docs/12-assinatura-e-antivirus.md) | Situação da assinatura digital, falsos positivos e plano com SignPath/Certum |

---

## Assinatura e antivírus

O instalador oficial ainda **não é assinado digitalmente**. Um executável novo, pequeno e sem certificado começa sem reputação no Windows SmartScreen e pode ser sinalizado por engano por alguns antivírus — mesmo sendo open source e sem coletar dados.

O plano para resolver isso está documentado em [12 — Assinatura e antivírus](docs/12-assinatura-e-antivirus.md):

- enviar relatórios de falso positivo a cada versão publicada;
- candidatar o projeto à **SignPath Foundation** (assinatura gratuita para projetos open source);
- se necessário, usar o **Certum Open Source Code Signing** como alternativa de baixo custo;
- manter o host opcional em **C# + WebView2** para computadores em que o runtime do Neutralino seja bloqueado.

---

## Uso de Inteligência Artificial

Usei ferramentas de IA como apoio à aprendizagem, à resolução de problemas e à construção de funcionalidades. O projeto também exigiu levantamento de requisitos com os usuários, modelagem dos dados, definição das regras de negócio, identidade visual própria, testes e ajustes a partir do feedback da escola.

---

## Roadmap

**Já implementado**

- Acervo com capas, pessoas, turmas, categorias, empréstimos, devoluções e histórico com snapshots
- Dashboard com gráficos em SVG (rosca, colunas e barras)
- Backup JSON com capas, validação e restauração atômica
- Instalador leve com Neutralino + WebView2 (~1,8 MB)
- Host alternativo em C# + WebView2 para máquinas com bloqueio de antivírus (opcional)

**Próximos passos**

- Cálculo automático do status `Atrasado`
- Modal de nova categoria salvando de verdade
- Relatórios em PDF/CSV
- Reserva de obras
- Migração das capas para IndexedDB
- Assinatura digital do instalador e envio de relatórios de falso positivo

Veja os detalhes em [docs/11-roadmap-e-melhorias.md](docs/11-roadmap-e-melhorias.md).

---

## Licença

Distribuído sob a licença [MIT](LICENSE).

## Autor

**Murilo Perastro** — [GitHub](https://github.com/MuriloPerastro) · [muriloperastro@gmail.com](mailto:muriloperastro@gmail.com)
