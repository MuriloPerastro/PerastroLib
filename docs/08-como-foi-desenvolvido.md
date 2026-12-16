# 08 — Como o projeto foi desenvolvido

## 1. Origem

O PerastroLib nasceu de um **Projeto de Extensão Universitária** na biblioteca do Colégio Estadual de Tempo Integral Edivaldo Machado Boaventura, em Barra do Mendes – BA. O controle do acervo era manual, em cadernos, e a equipe não tinha uma visão rápida de disponibilidade, prazos e responsáveis.

A proposta foi construir um sistema **simples, gratuito, offline e instalável**, que coubesse na realidade da escola: um computador na biblioteca, sem servidor e sem internet obrigatória.

## 2. Abordagem de desenvolvimento

O trabalho seguiu uma lógica **incremental e participativa**:

```mermaid
flowchart LR
    A["Diagnóstico<br/>entrevistas e observação"] --> B["Requisitos<br/>funcionais, não funcionais e regras"]
    B --> C["Modelagem<br/>dados e fluxos"]
    C --> D["MVP<br/>cadastros, empréstimo e devolução"]
    D --> E["Validação com a escola<br/>feedback da gestão"]
    E --> F["Evolução<br/>capas, dashboard, backup"]
    F --> G["Implantação<br/>instalador e treinamento"]
    G --> H["Manutenção<br/>correções e documentação"]
    H -.-> B
```

1. **Diagnóstico** — conversas e entrevistas com a gestão e com um aluno para entender o fluxo real.
2. **Levantamento de requisitos** — transformação das dores em funcionalidades e regras.
3. **Modelagem** — definição dos dados (livros, pessoas, registros) e dos fluxos.
4. **Construção do MVP** — cadastros, empréstimo, devolução e disponibilidade.
5. **Validação com a escola** — ajustes a partir do feedback da gestão.
6. **Evolução** — capas, dashboard, backup, melhorias de usabilidade e empacotamento.
7. **Implantação e treinamento** — instalação da versão oficial e capacitação prática da equipe.
8. **Manutenção** — correções, otimizações e documentação.

## 3. Etapas e evidências

| Etapa | O que foi feito | Onde aparece no projeto |
| --- | --- | --- |
| Diagnóstico | Entrevistas e observação do fluxo manual | [Visão geral](01-visao-geral.md) |
| Requisitos | Funcionalidades, prioridades e regras | [RF](02-requisitos-funcionais.md) e [RN](04-regras-de-negocio.md) |
| Modelagem | Entidades, campos e relacionamentos | [Modelo de dados](05-modelo-de-dados.md) |
| Interface | Telas de acervo, pessoas, registros, configurações | `src/pages/` |
| Regras | Disponibilidade, prazos, exclusões, snapshots | `src/pages/Emprestimo.jsx`, `Registros.jsx` |
| Persistência | `localStorage` com uma chave por conjunto | `BibliotecaContext.jsx` |
| Backup | Validação, restauração atômica e capas | `src/utils/backup.js` |
| Desktop | Janela, diálogos nativos e ponte | `src/desktop/`, `neutralino.config.json` |
| Testes | Validação do backup em Node | `teste-backup.mjs` |
| Implantação | Instalador NSIS leve e treinamento | `installer/`, `scripts/`, Releases |
| Documentação | Esta pasta | `docs/` |

## 4. Como cada módulo foi construído

### 4.1 Acervo

- Estado `livros` no `BibliotecaContext`.
- Cadastro pelo modal da `Navbar` e edição pela página `LivroDetalhes`.
- Busca e filtros no cliente (`Livros.jsx`, `Acervo.jsx`).
- Disponibilidade calculada a partir dos registros ativos, não digitada manualmente.
- Capa tratada por `utils/imagem.js` antes de ir para o estado.

### 4.2 Pessoas

- Cadastro no modal da `Navbar`, edição na página `Pessoas`.
- Validação de campos obrigatórios e da turma para alunos.
- Exclusão bloqueada quando há empréstimo ativo.
- Turmas vêm do contexto e são gerenciadas em `Configuracoes`.

### 4.3 Empréstimos

- Página dedicada em três etapas: pessoa → devolução → conferência.
- Validação de disponibilidade, data e dia útil.
- Registro com **snapshots** para preservar o histórico.
- Recalculo da disponibilidade após cada operação.
- Devolução disponível em dois lugares: detalhes do livro e lista de registros.

### 4.4 Dashboard

- Dados derivados dos registros: totais, tempo médio, livros/categorias populares, gênero, turma e faixa etária.
- Gráficos em SVG (rosca, colunas e barras) em `src/components/Graficos.jsx`, sem biblioteca externa, com valores visíveis, tooltips nativos e contraste AA.
- Enriquecimento de registros antigos com dados atuais quando o snapshot não existe.

### 4.5 Backup

- Formato JSON versionado.
- Validação antes de qualquer alteração.
- Restauração atômica com rollback.
- Exportação prepara as capas: converte caminhos/URLs em base64 e recomprime imagens antigas.
- Testes automatizados em Node puro para as regras críticas.

### 4.6 Aplicativo desktop

- A primeira versão empacotava o navegador inteiro e gerava um instalador de ~99 MiB.
- O tamanho do pacote motivou a adoção de **Neutralinojs + WebView2**, mantendo todo o front-end React.
- A ponte `src/desktop/neutralino.js` expõe `window.perastroDesktop` com exportação e importação de backup pelos diálogos nativos.
- A porta é fixa (`45871`) para manter a mesma origem do `localStorage` entre execuções.
- O instalador é gerado por `installer/instalador.nsi` + `scripts/gerar-instalador.mjs`, com NSIS em modo por usuário.
- Para computadores em que o antivírus bloqueia o runtime do Neutralino, foi criado o host opcional em C# + WebView2 (`host/`), com a mesma ponte e a mesma pasta de dados.
- Resultado: instalador de **~1,76 MiB** e pasta instalada de **~3,51 MiB**, contra ~99 MiB e ~310 MiB da primeira versão.
- O dashboard foi redesenhado com gráficos SVG leves (rosca, colunas e barras) e a paleta passou por auditoria de contraste.

## 5. Desafios e soluções

| Desafio | Solução adotada |
| --- | --- |
| Dados sem servidor | `localStorage` + backup em arquivo |
| Transferir dados entre computadores | Backup JSON com todos os conjuntos e capas |
| Evitar perda de histórico ao editar/excluir | Snapshot nos registros + bloqueio de exclusão |
| Evitar empréstimo sem exemplar | Cálculo de empréstimos ativos vs quantidade |
| Evitar datas inválidas | Limite de 15 dias e bloqueio de fins de semana |
| Capas grandes | Redimensionamento para 600×900 e compressão WebP |
| Backup com imagens | Capas embutidas em base64 e recompressão na exportação |
| Restauração insegura | Validação prévia + confirmação + rollback |
| Instalador grande | Adoção do Neutralino + WebView2, sem reescrever a interface |
| Textos com pouco contraste no tema escuro | Texto secundário mais claro, estados desabilitados e placeholders com contraste AA |
| Bloqueio por antivírus em alguns computadores | Host alternativo em C# + WebView2 e plano de assinatura de código ([doc 12](12-assinatura-e-antivirus.md)) |
| Manter o projeto compreensível | Separação por pastas + documentação + testes |

## 6. Uso de Inteligência Artificial

Ferramentas de IA foram usadas como **apoio à aprendizagem e à produtividade**, especialmente para:

- discutir abordagens e alternativas de implementação;
- revisar trechos de código e mensagens de erro;
- apoiar a escrita da documentação;
- organizar requisitos e regras de negócio.

O projeto também exigiu trabalho que não é substituído por IA: levantamento de requisitos com os usuários, modelagem dos dados, definição das regras de negócio, identidade visual, testes, validação com a escola e treinamento da equipe.

## 7. Implantação e treinamento

A versão oficial foi implantada na biblioteca e a equipe recebeu treinamento prático. O roteiro de treinamento segue o [manual de uso](10-manual-de-uso.md):

1. abrir o aplicativo e conferir a instituição;
2. revisar turmas e categorias;
3. cadastrar alguns livros com capa;
4. cadastrar leitores;
5. simular um empréstimo e uma devolução;
6. gerar um backup e restaurá-lo em ambiente de teste;
7. orientar sobre onde guardar o backup.

## 8. Aprendizados

- **Requisito bom é requisito testado com quem usa.** Muitas regras (turma do aluno, exclusão com histórico, dia útil) só apareceram no uso real.
- **Simplicidade é uma decisão técnica.** Um JSON validado resolve o backup sem servidor.
- **Histórico não é detalhe.** Guardar snapshots evita que o passado mude quando o cadastro é editado.
- **Tamanho importa na distribuição.** Empacotar o navegador inteiro carrega o Chromium; usar o WebView2 do Windows com o Neutralino reduziu o instalador de ~99 MiB para ~1,76 MiB.
- **Documentar é parte do produto.** A pasta `docs/` reduz a dependência de conhecimento informal.

## 9. O que eu faria diferente hoje

1. Começar com **IndexedDB** para as capas, deixando o `localStorage` só para metadados.
2. Usar `crypto.randomUUID()` para os IDs desde o início.
3. Criar testes de interface (Vitest/Testing Library) junto com os testes de backup.
4. Definir desde cedo o cálculo automático de atraso.
5. Avaliar alternativas leves (**Neutralino + WebView2** ou Tauri) antes de assumir o tamanho de empacotar o navegador inteiro — a troca foi feita depois, mas poderia ter sido decidida antes.
