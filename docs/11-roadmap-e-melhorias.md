# 11 — Roadmap e melhorias

Este documento reúne o que já está pronto, o que está parcial e o que pode evoluir. Ele serve tanto para planejamento quanto para a defesa do projeto (mostra consciência das limitações).

---

## 1. Situação atual

| Área | Estado |
| --- | --- |
| Cadastro de livros com capa | ✅ Implementado |
| Edição de livro e capa | ✅ Implementado |
| Cadastro de pessoas | ✅ Implementado |
| Turmas | ✅ Implementado |
| Empréstimo e devolução | ✅ Implementado |
| Disponibilidade calculada | ✅ Implementado |
| Histórico com snapshots | ✅ Implementado |
| Dashboard | ✅ Implementado (gráficos SVG de rosca, colunas e barras) |
| Backup com capas | ✅ Implementado |
| Restauração atômica | ✅ Implementado |
| Otimização de capas do acervo | ✅ Implementado |
| Recompressão de capas na importação | ✅ Implementado |
| Instalador Windows leve (Neutralino + WebView2) | ✅ Implementado |
| Host alternativo C# + WebView2 | ✅ Implementado (opcional) |
| Assinatura digital e relatórios de falso positivo | ⏳ Planejado ([doc 12](12-assinatura-e-antivirus.md)) |
| Status de atraso automático | ⚠️ Parcial |
| Modal de nova categoria | ⚠️ Parcial |
| Criptografia do backup | ❌ Planejado |
| Múltiplos usuários | ❌ Planejado |

---

## 2. Correções recomendadas (curto prazo)

| # | Melhoria | Motivo | Complexidade |
| --- | --- | --- | --- |
| 1 | Calcular o status `Atrasado` automaticamente | Indicadores e filtros de atraso hoje ficam vazios | Baixa |
| 2 | Fazer o modal “Nova Categoria” salvar | Hoje o botão existe, mas não persiste | Baixa |
| 3 | Trocar `Date.now()` por `crypto.randomUUID()` | Evita colisão de IDs | Baixa |
| 4 | Adicionar confirmação visual ao remover capa | Evita remoção acidental | Baixa |
| 5 | Validar o tamanho final do backup antes de salvar | ✅ implementado: o tamanho é conferido e há aviso | Média |

---

## 3. Melhorias de médio prazo

| # | Melhoria | Descrição |
| --- | --- | --- |
| 1 | **Migrar capas para IndexedDB** | O `localStorage` tem quota baixa; o IndexedDB comporta muitas imagens. Metadados continuam leves. |
| 2 | **Backup automático periódico** | Gerar cópia semanal em uma pasta configurada, com rotação. |
| 3 | **Relatórios em PDF/CSV** | Exportar acervo, empréstimos e indicadores para impressão. |
| 4 | **Busca por ISBN e sinopse** | Ampliar a busca atual (título, autor e localização). |
| 5 | **Limite de empréstimos por leitor** | Configurar quantos títulos simultâneos cada tipo pode levar. |
| 6 | **Bloqueio de empréstimo duplicado** | Impedir a mesma pessoa pegar o mesmo título enquanto não devolver. |
| 7 | **Feriados configuráveis** | A lista existe no código, mas está vazia; permitir cadastrar. |
| 8 | **Testes de interface** | Vitest + Testing Library para fluxos principais. |
| 9 | **Criptografia opcional do backup** | Senha para proteger dados pessoais de menores. |
| 10 | **Assinatura do instalador** | Reduz alertas do Windows SmartScreen; plano em [12 — Assinatura e antivírus](12-assinatura-e-antivirus.md). |

---

## 4. Evoluções estruturais (longo prazo)

| # | Evolução | Impacto |
| --- | --- | --- |
| 1 | **Atualização automática do app** | Baixar novas versões do Neutralino sem reinstalar manualmente |
| 2 | **Modo multiusuário local** | Perfis (bibliotecário, gestão) com permissões |
| 3 | **Sincronização em nuvem** | Acesso de várias escolas; exige servidor e política de privacidade |
| 4 | **Aplicativo web** | Acesso por navegador; exige backend |
| 5 | **Leitor de código de barras** | Agiliza empréstimo e cadastro |
| 6 | **Integração com sistemas acadêmicos** | Importar alunos e turmas automaticamente |
| 7 | **Reserva de obras** | Fila de espera por título |
| 8 | **Controle de danos e extravios** | Fluxo próprio com responsável e observações |

---

## 5. Dívidas técnicas

| Dívida | Efeito | Sugestão |
| --- | --- | --- |
| `localStorage` para imagens | Quota | IndexedDB |
| IDs com `Date.now()` | Colisão improvável, mas possível | UUID |
| `disponibilidade` redundante | Pode divergir se algo esquecer de recalcular | Derivar sempre dos registros |
| Categorias/turmas como strings | Renomear exige atualizar referências | Entidades com ID |
| Ausência de testes de UI | Regressões silenciosas | Vitest + Playwright |
| Backup sem criptografia | Exposição de dados pessoais | Criptografia opcional |
| Sem versionamento de migração de dados | Mudanças de formato podem quebrar backups antigos | Migrações por `backupVersion` |
| Dependência do WebView2 | Windows sem o componente não abre o app | Instalador verifica e oferece o link oficial; versões atuais do Windows já trazem |
| Instalador sem assinatura digital | Alertas do SmartScreen e falsos positivos de antivírus | Publicar release e seguir o plano do [doc 12](12-assinatura-e-antivirus.md): SignPath Foundation (gratuita) ou Certum Open Source, com relatórios de falso positivo enquanto isso |

---

## 6. Ideias para apresentação acadêmica

- Demonstrar o fluxo completo: cadastro → empréstimo → devolução → dashboard.
- Mostrar o backup com capas restaurando em outra instalação.
- Comparar o antes (caderno) e o depois (indicadores e prazos).
- Apresentar as regras de negócio como decisões tomadas com a escola.
- Explicar a escolha do **Neutralino + WebView2** e a redução de ~99 MiB para ~1,76 MiB no instalador.
- Mostrar os testes automatizados do backup.

---

## 7. Próximos passos imediatos

1. Implementar o status de atraso automático.
2. Corrigir o modal de categoria.
3. Rodar `npm run dist` e conferir o tamanho do instalador em `release-neutralino/`.
4. Publicar uma release com o instalador, o `resources.neu` e esta documentação.
5. Enviar o instalador para análise de falso positivo nos antivírus e candidatar o projeto à SignPath Foundation ([doc 12](12-assinatura-e-antivirus.md)).
6. Criar um issue por item do roadmap (opcional).
