# Documentação do PerastroLib

Esta pasta reúne a documentação funcional, técnica e acadêmica do **PerastroLib** — sistema desktop de gerenciamento de bibliotecas escolares.

> Os diagramas usam **Mermaid** e são renderizados automaticamente pelo GitHub. Não é preciso instalar nada para visualizá-los.

---

## Como ler esta documentação

### Para apresentar o projeto (gestão, banca, escola)

1. [Documento de requisitos](DOCUMENTO-DE-REQUISITOS.md) — **versão consolidada** com requisitos funcionais, não funcionais e regras de negócio.
2. [Visão geral](01-visao-geral.md) — problema, objetivos, público e escopo.
3. [Requisitos funcionais](02-requisitos-funcionais.md) — o que o sistema faz.
4. [Regras de negócio](04-regras-de-negocio.md) — as decisões que o sistema respeita.
5. [Fluxos e casos de uso](06-fluxos-e-casos-de-uso.md) — fluxogramas e jornadas.
6. [Como o projeto foi desenvolvido](08-como-foi-desenvolvido.md) — metodologia e implantação.
7. [Manual de uso](10-manual-de-uso.md) — passo a passo para a biblioteca.

### Para avaliar a parte técnica

1. [Requisitos não funcionais](03-requisitos-nao-funcionais.md) — qualidade, segurança e limitações.
2. [Modelo de dados](05-modelo-de-dados.md) — entidades, campos e armazenamento.
3. [Arquitetura](07-arquitetura.md) — React, Vite, Neutralino, WebView2, host opcional e build.
4. [Testes e validação](09-testes-e-validacao.md) — o que foi testado e o que falta.
5. [Assinatura e antivírus](12-assinatura-e-antivirus.md) — situação da assinatura, falsos positivos e plano com SignPath/Certum.
6. [Roadmap e melhorias](11-roadmap-e-melhorias.md) — pendências e próximos passos.

---

## Índice completo

| Documento | Conteúdo |
| --- | --- |
| [Documento de requisitos](DOCUMENTO-DE-REQUISITOS.md) | **Versão consolidada** de RF, RNF e RN para entrega/apresentação |
| [01 — Visão geral](01-visao-geral.md) | Contexto, problema, objetivos, público, escopo e tecnologias |
| [02 — Requisitos funcionais](02-requisitos-funcionais.md) | Funcionalidades por módulo, prioridade e situação |
| [03 — Requisitos não funcionais](03-requisitos-nao-funcionais.md) | Usabilidade, desempenho, segurança, portabilidade e limites |
| [04 — Regras de negócio](04-regras-de-negocio.md) | Regras detalhadas com referência ao código |
| [05 — Modelo de dados](05-modelo-de-dados.md) | Entidades, dicionário de dados, ER e formato do backup |
| [06 — Fluxos e casos de uso](06-fluxos-e-casos-de-uso.md) | Atores, casos de uso e fluxogramas Mermaid |
| [07 — Arquitetura](07-arquitetura.md) | Estrutura de pastas, camadas, ponte desktop, build e tamanho do instalador |
| [08 — Como foi desenvolvido](08-como-foi-desenvolvido.md) | Metodologia, etapas, desafios e uso de IA |
| [09 — Testes e validação](09-testes-e-validacao.md) | Casos de teste, testes automatizados e lacunas |
| [10 — Manual de uso](10-manual-de-uso.md) | Instalação, cadastros, empréstimos e backup |
| [11 — Roadmap e melhorias](11-roadmap-e-melhorias.md) | Pendências conhecidas e evolução planejada |
| [12 — Assinatura e antivírus](12-assinatura-e-antivirus.md) | Situação da assinatura digital, causas de falsos positivos e plano (SignPath Foundation, Certum Open Source) |

---

## Diagramas

Os diagramas estão dentro dos documentos em blocos `mermaid`:

- fluxo geral de uso;
- fluxo de empréstimo e devolução;
- fluxo de cadastro/edição de livro e capa;
- fluxo de backup e restauração;
- modelo entidade-relacionamento;
- arquitetura em camadas;
- sequência de restauração de backup.

Para editar ou exportar um diagrama como imagem:

1. copie o bloco `mermaid`;
2. cole em <https://mermaid.live>;
3. exporte em PNG ou SVG e salve em `docs/assets/diagramas/`;
4. salve a imagem em `docs/assets/diagramas/` e substitua o bloco por uma referência a ela.

---

## Como anexar/entregar no GitHub

O GitHub aceita a documentação de várias formas:

| Forma | Indicado para | Como fazer |
| --- | --- | --- |
| **Pasta `docs/` no repositório** | Documentação versionada junto do código | Criar os arquivos `.md` e commitar (já é o formato desta pasta) |
| **README principal** | Porta de entrada do projeto | Linkar esta pasta no `README.md` da raiz |
| **Imagens em `docs/assets/`** | Banner, prints, GIF, capas de exemplo | Referenciar com caminho relativo, ex.: `![Dashboard](assets/telas/dashboard.png)` |
| **GitHub Wiki** | Textos longos editáveis pela equipe | Aba **Wiki** → criar páginas reaproveitando estes textos |
| **GitHub Releases** | Instalador, PDF e pacotes | Anexar `.exe`, `.pdf` e `.zip` na release |
| **GitHub Pages** | Site de documentação | Publicar `docs/` ou gerar um site com MkDocs/VitePress |
| **Issues/Projects** | Planejamento e pendências | Transformar o roadmap em issues |

> **Dica para o trabalho acadêmico:** mantenha o código, a pasta `docs/` e as releases no mesmo repositório. Assim o avaliador consegue ler a documentação, ver o código e baixar o instalador sem sair do GitHub.

---

## Convenções

- **RF** = Requisito Funcional
- **RNF** = Requisito Não Funcional
- **RN** = Regra de Negócio
- **UC** = Caso de Uso
- **CT** = Caso de Teste
- **Situação:** `Implementado`, `Parcial` ou `Planejado`

Última revisão: dezembro de 2026.

## Telas no README

As capturas em `docs/assets/telas/` foram geradas com dados fictícios (biblioteca de demonstração) e sem informações pessoais reais. Para atualizar as telas depois de mudanças visuais, rode `npm run build`, suba o preview e capture novamente as páginas com dados de exemplo — nunca use dados reais de alunos ou leitores.
