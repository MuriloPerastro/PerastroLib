# 06 — Fluxos e casos de uso

## 1. Atores

| Ator | Descrição | Interações principais |
| --- | --- | --- |
| **Bibliotecário(a)** | Responsável pela biblioteca | Configuração, cadastros, empréstimos, devoluções, backup |
| **Gestão escolar** | Coordenação/direção | Consulta de indicadores e acervo |
| **Leitor** | Aluno ou professor | Não acessa o sistema; é cadastrado e aparece nos empréstimos |
| **Sistema** | Regras automáticas | Valida datas, calcula disponibilidade, valida backup |

## 2. Casos de uso

| ID | Caso de uso | Ator | Pré-condição | Resultado |
| --- | --- | --- | --- | --- |
| UC-01 | Configurar a instituição | Bibliotecário | Primeiro acesso | Nome e modo de organização salvos |
| UC-02 | Cadastrar livro | Bibliotecário | Configuração concluída | Livro no acervo |
| UC-03 | Editar livro e capa | Bibliotecário | Livro cadastrado | Dados/capa atualizados |
| UC-04 | Pesquisar e filtrar livros | Bibliotecário/Gestão | Livros cadastrados | Lista filtrada |
| UC-05 | Cadastrar pessoa | Bibliotecário | Turmas cadastradas (para alunos) | Pessoa disponível para empréstimo |
| UC-06 | Gerenciar turmas | Bibliotecário | — | Turmas adicionadas/renomeadas/removidas |
| UC-07 | Registrar empréstimo | Bibliotecário | Livro com exemplar disponível e pessoa cadastrada | Registro ativo e disponibilidade reduzida |
| UC-08 | Registrar devolução | Bibliotecário | Empréstimo ativo | Registro devolvido e disponibilidade recalculada |
| UC-09 | Excluir registro | Bibliotecário | Registro existente | Registro removido e disponibilidade ajustada |
| UC-10 | Consultar histórico do livro | Bibliotecário/Gestão | Livro com registros | Lista de empréstimos do título |
| UC-11 | Consultar dashboard | Gestão/Bibliotecário | Registros existentes | Indicadores e gráficos |
| UC-12 | Exportar backup | Bibliotecário | Dados cadastrados | Arquivo JSON com dados e capas |
| UC-13 | Restaurar backup | Bibliotecário | Arquivo válido | Dados substituídos com segurança |
| UC-14 | Excluir livro | Bibliotecário | Livro sem histórico | Livro removido |
| UC-15 | Excluir pessoa | Bibliotecário | Pessoa sem empréstimo ativo | Pessoa removida |

---

## 3. Fluxo geral de uso

```mermaid
flowchart TD
    A["Abrir o PerastroLib"] --> B{"Configuração inicial concluída?"}
    B -->|Não| C["Informar nome da instituição e modo de organização"]
    C --> D["Dashboard / Acervo"]
    B -->|Sim| D
    D --> E["Cadastrar turmas e categorias"]
    E --> F["Cadastrar livros e capas"]
    F --> G["Cadastrar pessoas"]
    G --> H["Registrar empréstimo"]
    H --> I["Acompanhar registros e prazos"]
    I --> J{"Livro devolvido?"}
    J -->|Sim| K["Registrar devolução"]
    J -->|Não| I
    K --> L["Consultar indicadores"]
    L --> M["Exportar backup periodicamente"]
```

---

## 4. Configuração inicial

```mermaid
flowchart TD
    A["Primeiro acesso"] --> B["Tela de configuração inicial"]
    B --> C["Digitar nome da escola/biblioteca"]
    C --> D["Escolher CDD ou Estante/Seção"]
    D --> E{"Nome preenchido e modo escolhido?"}
    E -->|Não| F["Exibir validação"] --> B
    E -->|Sim| G["Salvar em perastrolib_config"]
    G --> H["Liberar Dashboard"]
```

**Exceções:** nome vazio ou só espaços; modo não selecionado.

---

## 5. Cadastro e edição de livro

```mermaid
flowchart TD
    A["Menu + Novo Cadastro > Novo Livro"] --> B["Preencher título, autor e categoria"]
    B --> C{"Campos obrigatórios preenchidos?"}
    C -->|Não| D["Alerta e permanece no formulário"] --> B
    C -->|Sim| E["Quantidade inteira >= 1?"]
    E -->|Não| D
    E -->|Sim| F["Escolher capa (opcional)"]
    F --> G["Redimensionar e comprimir imagem"]
    G --> H["Definir localização conforme o modo"]
    H --> I["Salvar livro"]
    I --> J["Adicionar categoria nova à lista, se necessário"]
    J --> K["Livro disponível no acervo"]
    K --> L["Abrir detalhes > Editar livro"]
    L --> M["Alterar dados ou capa"]
    M --> N{"Quantidade >= empréstimos ativos?"}
    N -->|Não| O["Alerta e não salva"] --> M
    N -->|Sim| P["Salvar alterações"]
```

---

## 6. Empréstimo

```mermaid
flowchart TD
    A["Abrir livro"] --> B{"Exemplar disponível?"}
    B -->|Não| C["Botão Fazer empréstimo desabilitado"] --> Z["Fim"]
    B -->|Sim| D["Selecionar pessoa por nome/matrícula"]
    D --> E["Escolher data prevista"]
    E --> F{"Data informada?"}
    F -->|Não| G["Erro: escolha uma data"] --> E
    F -->|Sim| H{"Entre hoje e hoje + 15 dias?"}
    H -->|Não| I["Erro: fora do prazo"] --> E
    H -->|Sim| J{"Sábado ou domingo?"}
    J -->|Sim| K["Erro: escolha dia útil"] --> E
    J -->|Não| L["Montar registro com snapshots"]
    L --> M["Salvar registro com status Em andamento"]
    M --> N["Recalcular disponibilidade do livro"]
    N --> O["Redirecionar para Registros"]
```

**Regras aplicadas:** RN-30 a RN-36, RN-42.

---

## 7. Devolução

```mermaid
flowchart TD
    A["Registros ou detalhes do livro"] --> B{"Registro já devolvido?"}
    B -->|Sim| C["Botão de devolução não aparece"] --> Z["Fim"]
    B -->|Não| D["Clicar em Devolver livro"]
    D --> E["Gravar dataDevolucaoReal = hoje"]
    E --> F["Status = Devolvido"]
    F --> G["Contar empréstimos ativos restantes"]
    G --> H{"Ativos < quantidade?"}
    H -->|Sim| I["Disponibilidade = Disponível"]
    H -->|Não| J["Disponibilidade = Emprestado"]
    I --> K["Histórico preservado"]
    J --> K
```

---

## 8. Backup — exportação

```mermaid
flowchart TD
    A["Configurações > Exportar backup"] --> B["Percorrer livros"]
    B --> C{"Livro tem capa?"}
    C -->|Não| D["Manter como está"]
    C -->|Sim| E{"Capa já é data URL?"}
    E -->|Sim| F["Compactar se necessário"]
    E -->|Não| G["Ler arquivo no app ou buscar URL"]
    G --> H{"Leitura funcionou?"}
    H -->|Não| I["Anotar falha e seguir"]
    H -->|Sim| F
    D --> J["Montar JSON com os seis conjuntos"]
    F --> J
    I --> J
    J --> K["Abrir diálogo nativo para salvar"]
    K --> L{"Usuário salvou?"}
    L -->|Não| M["Cancelar sem alterar nada"]
    L -->|Sim| N["Arquivo salvo"]
    N --> O["Mostrar quantidade de capas e avisos"]
```

---

## 9. Backup — restauração

```mermaid
flowchart TD
    A["Configurações > Importar backup"] --> B["Escolher arquivo JSON"]
    B --> C{"JSON válido e do PerastroLib?"}
    C -->|Não| D["Alerta: nenhum dado alterado"] --> Z["Fim"]
    C -->|Sim| E{"Versão compatível?"}
    E -->|Não| F["Pedir atualização do app"] --> Z
    E -->|Sim| G{"Estrutura e IDs válidos?"}
    G -->|Não| D
    G -->|Sim| H["Mostrar resumo: instituição, livros, pessoas, registros"]
    H --> I{"Usuário confirma?"}
    I -->|Não| J["Nada é alterado"] --> Z
    I -->|Sim| K["Gravar as seis chaves"]
    K --> L{"Todas as gravações funcionaram?"}
    L -->|Não| M["Reverter todas as chaves e alertar"]
    L -->|Sim| N["Atualizar estado da aplicação"]
    N --> O["Alerta de sucesso"]
```

### Sequência da restauração

```mermaid
sequenceDiagram
    actor U as Bibliotecário
    participant UI as Tela de Configurações
    participant B as utils/backup.js
    participant LS as localStorage

    U->>UI: Importar backup
    UI->>B: validarBackup(texto)
    B-->>UI: resumo + dados
    UI->>U: Confirmar substituição?
    U-->>UI: Sim
    UI->>B: restaurarNoArmazenamento(dados)

    loop Para cada uma das 6 chaves
        B->>LS: setItem(chave, JSON.stringify(dados))
    end

    alt Alguma gravação falha
        B->>LS: restaurar valores anteriores
        B-->>UI: lançar erro
        UI->>U: Aviso: dados anteriores mantidos
    else Tudo certo
        B-->>UI: sucesso
        UI->>UI: setLivros / setPessoas / ...
        UI->>U: Backup restaurado
    end
```

---

## 10. Mapa de telas

```mermaid
flowchart LR
    NAV["Navbar"] --> AC["Início / Acervo"]
    NAV --> LV["Livros"]
    NAV --> PS["Pessoas"]
    NAV --> RG["Registros"]
    NAV --> CF["Configurações"]
    NAV --> MODAL["+ Novo Cadastro"]

    MODAL --> MP["Nova Pessoa"]
    MODAL --> MC["Nova Categoria"]
    MODAL --> ML["Novo Livro"]

    AC --> LD["Detalhes do livro"]
    LV --> LD
    LD --> EMP["Realizar empréstimo"]
    LD --> EDIT["Editar livro / capa"]

    RG --> DEV["Devolver livro"]
    RG --> DASH["Dashboard de empréstimos"]

    CF --> INST["Instituição"]
    CF --> ORG["Organização do acervo"]
    CF --> TUR["Turmas"]
    CF --> BK["Backup e restauração"]
```

---

## 11. Jornada resumida da biblioteca

1. Instalar o aplicativo.
2. Configurar nome e modo de organização.
3. Revisar turmas e categorias.
4. Cadastrar o acervo (com capas).
5. Cadastrar leitores.
6. Emprestar e devolver.
7. Acompanhar indicadores.
8. Exportar backup ao final do dia/semana e guardar fora do computador.
