# 01 — Visão geral

## 1. Contexto

O **PerastroLib** é um aplicativo desktop para gerenciar o acervo e os empréstimos de bibliotecas escolares e institucionais. Ele foi criado a partir de um **Projeto de Extensão Universitária** na biblioteca do Colégio Estadual de Tempo Integral Edivaldo Machado Boaventura, em Barra do Mendes – BA, onde o controle era feito manualmente em cadernos.

O sistema foi pensado para uma comunidade escolar de aproximadamente **300 pessoas**, mas pode ser usado por qualquer escola ou biblioteca. Cada instituição configura o próprio nome e cadastra as próprias turmas.

## 2. Problema

As entrevistas com a gestão e com os alunos apontaram dificuldades recorrentes:

- falta de padronização dos registros;
- pouca visibilidade sobre quais livros estavam disponíveis;
- dificuldade para saber com quem cada livro estava;
- controle falho de prazos de devolução;
- registros de extravios e danos;
- dependência de cadernos e conhecimento informal da equipe.

## 3. Objetivo geral

Modernizar o controle do acervo e dos empréstimos da biblioteca por meio de um sistema desktop simples, gratuito, offline e de baixo custo de manutenção.

## 4. Objetivos específicos

1. Cadastrar livros com dados de identificação, localização e capa.
2. Cadastrar leitores (alunos, professores e outros) e turmas.
3. Registrar empréstimos com prazo e responsável.
4. Controlar a disponibilidade de exemplares em tempo real.
5. Registrar devoluções e manter o histórico.
6. Acompanhar indicadores de leitura por livro, categoria, turma, gênero e faixa etária.
7. Exportar e restaurar todos os dados, incluindo as capas, em um único arquivo.
8. Funcionar sem internet e sem servidor.

## 5. Público-alvo

| Perfil | Uso principal |
| --- | --- |
| Bibliotecário(a) / responsável pela biblioteca | Cadastros, empréstimos, devoluções e backup |
| Gestão escolar | Consulta de indicadores e acompanhamento do acervo |
| Alunos e professores | Público leitor; aparecem nos registros de empréstimo |
| Equipe de TI / desenvolvedor | Instalação, manutenção e evolução |

## 6. Escopo

### Dentro do escopo

- cadastro e edição de livros, incluindo capa;
- cadastro e edição de pessoas;
- turmas e categorias;
- empréstimo, devolução, exclusão de registro e histórico;
- busca e filtros;
- dashboard de empréstimos;
- configuração da instituição e do modo de organização;
- backup e restauração em JSON com imagens de capa;
- armazenamento local offline;
- empacotamento como aplicativo Windows.

### Fora do escopo (versão atual)

- múltiplos usuários simultâneos;
- sincronização em nuvem;
- aplicativo web multiusuário;
- reserva de obras;
- cálculo de multas;
- leitor de código de barras;
- relatórios em PDF;
- integração com sistemas acadêmicos;
- controle de danos/extravios com fluxo próprio.

Esses itens aparecem no [roadmap](11-roadmap-e-melhorias.md).

## 7. Tecnologias

| Tecnologia | Uso |
| --- | --- |
| **React 19** | Interface e componentes |
| **JavaScript** | Regras de negócio e funcionalidades |
| **Vite** | Desenvolvimento e build do front-end |
| **React Router (HashRouter)** | Navegação entre telas |
| **CSS** | Estilização e identidade visual |
| **localStorage** | Persistência local dos dados |
| **Neutralinojs** | Aplicativo desktop leve para Windows |
| **Microsoft Edge WebView2** | Navegador usado pelo aplicativo (já vem no Windows) |
| **NSIS** | Geração do instalador |
| **Host C# + WebView2 (opcional)** | Alternativa para computadores em que o antivírus bloqueia o runtime do Neutralino |
| **Node.js (`node:test`-like script)** | Testes automatizados do backup |

## 8. Princípios do projeto

1. **Offline por padrão:** nenhum dado precisa sair do computador da biblioteca.
2. **Simplicidade:** telas diretas, em português, com poucos passos.
3. **Rastreabilidade:** o histórico de empréstimos preserva os dados do momento da retirada.
4. **Segurança dos dados:** backup validado antes de substituir qualquer informação.
5. **Baixo custo:** software livre (MIT), sem servidor e sem mensalidade.

## 9. Glossário

| Termo | Significado |
| --- | --- |
| **Acervo** | Conjunto de livros da biblioteca |
| **Exemplar** | Cópia física de um livro (`quantidade`) |
| **Empréstimo ativo** | Registro cujo status não é `Devolvido` |
| **CDD** | Classificação Decimal de Dewey, usada para localizar o livro |
| **Estante/Seção** | Modo alternativo de localização física |
| **Backup** | Arquivo JSON com todos os dados e capas |
| **Snapshot histórico** | Cópia dos dados do livro/pessoa gravada no registro de empréstimo |
