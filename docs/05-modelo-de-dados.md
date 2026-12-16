# 05 — Modelo de dados

## 1. Visão geral

O PerastroLib não usa banco de dados relacional nem servidor. Os dados são mantidos em **memória** (estado React) e persistidos no **`localStorage`** do WebView2 (o navegador embutido usado pelo Neutralino), separados por chave. Em Windows, a pasta fica em `%APPDATA%\PerastroLib.exe\EBWebView\Default\Local Storage`. O backup é um **JSON** que reúne os seis conjuntos.

```mermaid
flowchart LR
    subgraph Memoria["Memória (React)"]
        CTX[BibliotecaContext]
    end

    subgraph Disco["Disco (localStorage)"]
        L[(perastrolib_livros)]
        P[(perastrolib_pessoas)]
        R[(perastrolib_registros)]
        C[(perastrolib_categorias)]
        CFG[(perastrolib_config)]
        T[(perastrolib_turmas)]
    end

    subgraph Arquivo["Arquivo de backup"]
        J[PerastroLib_Backup_AAAA-MM-DD.json]
    end

    CTX -- useEffect --> Disco
    Disco -- carregamento inicial --> CTX
    CTX -- exportar --> J
    J -- importar/validar --> CTX
```

## 2. Chaves de armazenamento

| Chave | Conteúdo | Tipo |
| --- | --- | --- |
| `perastrolib_livros` | Livros do acervo | `Livro[]` |
| `perastrolib_pessoas` | Leitores cadastrados | `Pessoa[]` |
| `perastrolib_registros` | Empréstimos e devoluções | `Registro[]` |
| `perastrolib_categorias` | Categorias literárias | `string[]` |
| `perastrolib_config` | Nome da instituição e modo de organização | `Config` |
| `perastrolib_turmas` | Turmas da instituição | `string[]` |

Definidas em `src/utils/backup.js` (`CHAVES_ARMAZENAMENTO`) e usadas em `src/context/BibliotecaContext.jsx`.

## 3. Entidades

### 3.1 Livro

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | number | Sim | Identificador gerado com `Date.now()` |
| `titulo` | string | Sim | Título do livro |
| `autor` | string | Sim | Autor |
| `categoria` | string | Sim | Categoria principal (compatibilidade) |
| `categorias` | string[] | Não | Lista completa de categorias |
| `isbn` | string | Não | ISBN |
| `quantidade` | number | Sim | Total de exemplares (inteiro ≥ 1) |
| `sinopse` | string | Não | Resumo da obra |
| `capa` | string | Não | Data URL da imagem, ou caminho/URL legado |
| `disponibilidade` | string | Sim | `Disponível` ou `Emprestado` (campo derivado) |
| `cdd` | string | Condicional | Classificação CDD (modo `cdd`) |
| `estante` | string | Condicional | Estante (modo `estante`) |
| `secao` | string | Condicional | Seção (modo `estante`) |

**Exemplo:**

```json
{
  "id": 1765480000000,
  "titulo": "Dom Casmurro",
  "autor": "Machado de Assis",
  "categoria": "Romance",
  "categorias": ["Romance", "Clássico"],
  "isbn": "9788535910663",
  "quantidade": 2,
  "sinopse": "Bentinho narra sua história com Capitu...",
  "capa": "data:image/webp;base64,UklGR...",
  "disponibilidade": "Disponível",
  "cdd": "869.3"
}
```

### 3.2 Pessoa

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | number | Sim | Identificador gerado com `Date.now()` |
| `nome` | string | Sim | Nome completo |
| `tipo` | string | Sim | `Aluno`, `Professor` ou `Outro` |
| `genero` | string | Sim | `Masculino`, `Feminino` ou `Outro` |
| `generoDescricao` | string | Condicional | Obrigatório quando `genero = Outro` |
| `dataNascimento` | string | Sim | Data no formato `AAAA-MM-DD` |
| `turma` | string | Condicional | Obrigatória para `Aluno`; pode ser `N/D` |
| `matricula` | string | Não | Matrícula |
| `email` | string | Não | E-mail |
| `telefone` | string | Não | Telefone |
| `contato` | string | Não | Campo legado exibido quando não há e-mail/telefone |

**Exemplo:**

```json
{
  "id": 1765480000001,
  "nome": "Ana Souza",
  "tipo": "Aluno",
  "genero": "Feminino",
  "generoDescricao": "",
  "dataNascimento": "2010-04-18",
  "turma": "1A Regular",
  "matricula": "2026001",
  "email": "",
  "telefone": ""
}
```

### 3.3 Registro (empréstimo)

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `id` | number | Identificador do registro |
| `livroId` | number | FK para `Livro.id` |
| `pessoaId` | number | FK para `Pessoa.id` |
| `livroTitulo` | string | Snapshot do título no momento do empréstimo |
| `livroAutor` | string | Snapshot do autor |
| `categoriasLivro` | string[] | Snapshot das categorias |
| `pessoaNome` | string | Snapshot do nome |
| `pessoaMatricula` | string | Snapshot da matrícula |
| `pessoaTipo` | string | Snapshot do tipo |
| `turmaPessoa` | string | Snapshot da turma |
| `generoPessoa` | string | Snapshot do gênero |
| `idadePessoa` | number \| null | Idade na data do empréstimo |
| `dataEmprestimo` | string | Data da retirada (`AAAA-MM-DD`) |
| `dataPrevistaDevolucao` | string | Prazo combinado |
| `dataDevolucaoReal` | string \| null | Data da devolução; `null` enquanto ativo |
| `status` | string | `Em andamento`, `Atrasado` ou `Devolvido` |

**Exemplo:**

```json
{
  "id": 1765480000002,
  "livroId": 1765480000000,
  "pessoaId": 1765480000001,
  "livroTitulo": "Dom Casmurro",
  "livroAutor": "Machado de Assis",
  "categoriasLivro": ["Romance", "Clássico"],
  "pessoaNome": "Ana Souza",
  "pessoaMatricula": "2026001",
  "pessoaTipo": "Aluno",
  "turmaPessoa": "1A Regular",
  "generoPessoa": "Feminino",
  "idadePessoa": 16,
  "dataEmprestimo": "2026-12-11",
  "dataPrevistaDevolucao": "2026-12-18",
  "dataDevolucaoReal": null,
  "status": "Em andamento"
}
```

> **Por que guardar snapshots?** Se o livro for editado ou a pessoa mudar de turma, o histórico continua mostrando como era no momento do empréstimo. É uma decisão de rastreabilidade.

### 3.4 Configuração

| Campo | Tipo | Valores |
| --- | --- | --- |
| `nomeEscola` | string | Nome da escola ou biblioteca |
| `modoOrganizacao` | string | `cdd` ou `estante` |

### 3.5 Categorias e turmas

Listas simples de strings:

```json
["Infantojuvenil", "Fantasia", "Romance", "Aventura"]
```

```json
["1A Regular", "1B Regular", "1A Tecnico", "1 EJA"]
```

## 4. Diagrama entidade-relacionamento

```mermaid
erDiagram
    LIVRO ||--o{ REGISTRO : "aparece em"
    PESSOA ||--o{ REGISTRO : "realiza"
    LIVRO }o--o{ CATEGORIA : "possui"
    PESSOA }o--o| TURMA : "pertence"

    LIVRO {
        number id PK
        string titulo
        string autor
        string categoria
        string categorias "lista separada por vírgula na edição"
        string isbn
        number quantidade
        string sinopse
        string capa "data URL"
        string disponibilidade
        string cdd
        string estante
        string secao
    }

    PESSOA {
        number id PK
        string nome
        string tipo
        string genero
        string generoDescricao
        string dataNascimento
        string turma FK
        string matricula
        string email
        string telefone
    }

    REGISTRO {
        number id PK
        number livroId FK
        number pessoaId FK
        string livroTitulo
        string livroAutor
        string categoriasLivro
        string pessoaNome
        string pessoaMatricula
        string pessoaTipo
        string turmaPessoa
        string generoPessoa
        number idadePessoa
        string dataEmprestimo
        string dataPrevistaDevolucao
        string dataDevolucaoReal
        string status
    }

    CONFIG {
        string nomeEscola
        string modoOrganizacao
    }

    CATEGORIA {
        string nome PK
    }

    TURMA {
        string nome PK
    }
```

**Cardinalidades:**

- Um **livro** pode ter vários **registros**; cada registro aponta para um livro.
- Uma **pessoa** pode ter vários **registros**; cada registro aponta para uma pessoa.
- Um **livro** pode ter várias **categorias** e uma categoria pode estar em vários livros (N:N).
- Uma **pessoa** pertence a zero ou uma **turma**.

## 5. Cálculos derivados

| Cálculo | Fórmula | Onde |
| --- | --- | --- |
| Empréstimos ativos de um livro | registros com `livroId = id` e `status != "Devolvido"` | `LivroDetalhes`, `Emprestimo`, `Registros` |
| Exemplares disponíveis | `quantidade - empréstimos ativos` | idem |
| Disponibilidade | `disponíveis > 0 ? "Disponível" : "Emprestado"` | idem |
| Idade no empréstimo | diferença de anos ajustada pelo mês/dia | `Emprestimo`, `Registros` |
| Tempo médio | média de dias entre empréstimo e devolução real (apenas devolvidos) | `Registros` |
| Totais do dashboard | agrupamentos por título, categoria, gênero, turma e faixa etária | `Registros` |

## 6. Formato do backup

```json
{
  "app": "PerastroLib",
  "backupVersion": 1,
  "exportedAt": "2026-12-11T18:30:00.000Z",
  "data": {
    "livros": [],
    "pessoas": [],
    "registros": [],
    "categorias": [],
    "config": {
      "nomeEscola": "Escola Exemplo",
      "modoOrganizacao": "estante"
    },
    "turmas": []
  }
}
```

- `app` precisa ser exatamente `PerastroLib`.
- `backupVersion` é inteiro; versões futuras são rejeitadas.
- As capas ficam dentro de `livros[].capa` como data URL.
- O arquivo é texto UTF-8, indentado com 2 espaços.
- Limite de leitura de 512 MB por causa das imagens.
- Na importação, as capas em base64 são recompactadas antes de gravar.

## 7. Observações de modelagem

1. **Não há tabela de empréstimos separada para itens**: cada exemplar emprestado gera um registro. O controle é por soma de registros ativos.
2. **`disponibilidade` é redundante**: poderia ser calculada sempre, mas é gravada para exibição rápida e compatibilidade.
3. **Snapshots aumentam o arquivo**, mas garantem histórico íntegro.
4. **IDs numéricos** são simples, porém `crypto.randomUUID()` seria mais seguro.
5. **Capas em base64** simplificam o backup e a portabilidade, mas ocupam cerca de 33% a mais que o binário e consomem a quota do `localStorage`. Por isso são comprimidas para cerca de 60 KB e podem ser otimizadas em lote.
6. **Categorias e turmas** são listas de strings, não entidades com ID; renomear uma turma exige atualizar as pessoas vinculadas.
