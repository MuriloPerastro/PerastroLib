# 10 — Manual de uso

Este manual é voltado para a equipe da biblioteca. Ele explica o uso diário do PerastroLib, do primeiro acesso ao backup.

---

## 1. Instalação

1. Baixe o instalador `PerastroLib Setup 1.0.0.exe` na seção **Releases** do GitHub (cerca de **1,8 MB**).
2. Execute o arquivo e escolha a pasta de instalação (ou mantenha a padrão).
3. O instalador cria atalhos na **Área de Trabalho** e no **Menu Iniciar**.
4. Abra o PerastroLib pelo atalho.

O aplicativo usa o **Microsoft Edge WebView2**, que já vem instalado no Windows 10/11 atualizado. Se o instalador não encontrar o componente, ele oferece o link oficial de download.

> Os dados ficam salvos neste computador. **Desinstalar o aplicativo não apaga os dados**, mas o backup continua sendo recomendado.

> [!NOTE]
> Alguns antivírus podem exibir alerta com instaladores novos e sem assinatura digital. Isso não significa que o arquivo esteja infectado; veja o que fazer e como acompanhar a assinatura em [12 — Assinatura e antivírus](12-assinatura-e-antivirus.md).

---

## 2. Primeiro acesso

Na primeira vez, o sistema pede:

1. **Nome da escola/biblioteca** — aparece no topo do sistema.
2. **Modo de organização do acervo**:
   - **CDD** — Classificação Decimal de Dewey (ex.: `869.3`).
   - **Estante/Seção** — localização física (ex.: Estante `A`, Seção `Romance`).

Clique em **Salvar** para liberar o sistema. Esses dados podem ser alterados depois em **Configurações**.

---

## 3. Conhecendo a tela

| Área | O que faz |
| --- | --- |
| **Início / Acervo** | Visão geral dos livros e resumo do acervo |
| **Livros** | Lista completa, com busca e filtros |
| **Pessoas** | Leitores cadastrados |
| **Registros** | Empréstimos, devoluções e dashboard |
| **Configurações** | Instituição, organização, turmas e backup |
| **+ Novo Cadastro** | Atalho para cadastrar livro, pessoa ou categoria |

---

## 4. Cadastrar um livro

1. Clique em **+ Novo Cadastro → Novo Livro**.
2. Preencha:
   - **Título**, **Autor** e **Categoria** (obrigatórios);
   - **ISBN** e **Sinopse** (opcionais);
   - **Quantidade** de exemplares (inteiro, no mínimo 1);
   - **Localização** conforme o modo escolhido (CDD ou estante + seção).
3. Para adicionar capa, clique em **Escolher imagem** e selecione a foto. A imagem é reduzida automaticamente.
4. Clique em **Salvar**.

> Se a categoria digitada ainda não existir, ela é criada automaticamente.

### Editar um livro

1. Abra o livro no acervo.
2. Clique em **Editar livro**.
3. Altere os dados que precisar.
4. Para **trocar a capa**, use **Escolher imagem**; para **remover**, use **Remover capa**.
5. Clique em **Salvar alterações**.

A quantidade não pode ficar menor que o número de exemplares emprestados.

---

## 5. Cadastrar uma pessoa

1. Clique em **+ Novo Cadastro → Nova Pessoa**.
2. Preencha:
   - **Nome** (obrigatório);
   - **Tipo** — Aluno, Professor ou Outro;
   - **Gênero** — se escolher **Outro**, descreva;
   - **Data de nascimento** (não pode ser futura);
   - **Turma** — obrigatória para alunos;
   - **Matrícula**, **e-mail** e **telefone** (opcionais).
3. Clique em **Salvar**.

> A turma `N/D` existe para quem não tem turma. Ela não pode ser removida nem duplicada.

### Editar ou excluir

- Na tela **Pessoas**, clique em **Editar** para alterar os dados.
- A exclusão é bloqueada se a pessoa tiver empréstimo ativo.

---

## 6. Gerenciar turmas

Em **Configurações → Turmas**:

- **Adicionar** uma turma nova (nome único).
- **Renomear** uma turma existente — todas as pessoas vinculadas são atualizadas.
- **Remover** uma turma — só é permitido se não houver pessoas nela.

---

## 7. Registrar um empréstimo

1. Abra o livro desejado.
2. Clique em **Fazer empréstimo** (só aparece se houver exemplar disponível).
3. **Passo 1:** procure o leitor por nome ou matrícula e selecione.
4. **Passo 2:** escolha a **data prevista de devolução**.
   - Deve estar entre hoje e **15 dias** à frente;
   - Não pode cair em sábado ou domingo.
5. **Passo 3:** confira o resumo e confirme.
6. O sistema registra o empréstimo e atualiza a disponibilidade.

> O prazo é de até 15 dias. Fins de semana são bloqueados para a devolução prevista.

---

## 8. Registrar uma devolução

Há dois caminhos:

- **Na página do livro:** abra o livro e clique em **Devolver livro** no empréstimo ativo.
- **Na tela Registros:** localize o empréstimo e clique em **Devolver livro**.

O sistema grava a data real, muda o status para **Devolvido** e recalcula a disponibilidade.

### Excluir um registro

Use **Excluir registro** somente para corrigir lançamentos errados. A ação é definitiva e pede confirmação. Se o empréstimo estava ativo, a disponibilidade é recalculada.

---

## 9. Consultar os indicadores

Na tela **Registros**, use a aba **Dashboard** para ver:

- total de empréstimos, ativos, devolvidos e leitores;
- tempo médio de empréstimo;
- situação dos empréstimos em gráfico de rosca;
- livros mais emprestados em gráfico de barras;
- categorias mais emprestadas em gráfico de rosca;
- distribuição por gênero e faixa etária em gráficos de colunas;
- turmas com mais empréstimos em gráfico de barras.

Passe o mouse sobre as barras, colunas e fatias para ver o valor exato. A aba **Gerenciamento** continua disponível para buscar por livro/pessoa e filtrar por status.

---

## 10. Fazer backup

> Faça backup **regularmente** e guarde o arquivo fora do computador da biblioteca (pen drive, nuvem institucional ou outro computador).

1. Abra **Configurações → Backup e restauração**.
2. Clique em **Exportar backup**.
3. Escolha onde salvar. O nome sugerido é `PerastroLib_Backup_AAAA-MM-DD.json`.
4. Aguarde a mensagem de sucesso.

O arquivo inclui **todos os dados** e **as capas dos livros**. As capas são redimensionadas e comprimidas durante a exportação. Se alguma capa não puder ser incluída, o sistema avisa quais livros ficaram sem imagem.

> O arquivo contém dados pessoais de alunos e leitores. Guarde em local seguro e não compartilhe por canais abertos.

### 10.1 Deixar o acervo e o backup mais leves

Em **Configurações → Backup e restauração**, clique em **Otimizar capas do acervo**. O sistema recompacta as capas já salvas e mostra quanto espaço foi economizado. Use essa opção se o backup estiver grande ou se o acervo tiver muitas capas antigas.

Ao importar um backup antigo, as capas também são recompactadas automaticamente antes de serem gravadas.

---

## 11. Restaurar um backup

> A restauração **substitui todos os dados atuais** deste computador.

1. Abra **Configurações → Backup e restauração**.
2. Clique em **Importar backup**.
3. Selecione o arquivo `.json`.
4. Confira o resumo exibido (instituição, quantidade de livros, pessoas e registros).
5. Confirme para restaurar.

Se o arquivo for inválido, nada é alterado. Se ocorrer uma falha durante a gravação, o sistema reverte e mantém os dados anteriores. Backups grandes são aceitos e têm as capas otimizadas durante a importação.

---

## 12. Perguntas frequentes

**O sistema precisa de internet?**
Não. Tudo funciona offline neste computador.

**Onde ficam os dados?**
No armazenamento local do aplicativo, dentro do perfil do usuário do Windows: `%APPDATA%\PerastroLib.exe\EBWebView\Default\Local Storage`. O backup é a forma de levar os dados para outro computador.

**Desinstalar apaga os dados?**
Não. O instalador e o desinstalador preservam a pasta `%APPDATA%\PerastroLib.exe`. Ainda assim, faça backup antes de qualquer manutenção.

**O antivírus bloqueou o instalador ou o aplicativo.**
O instalador oficial ainda não tem assinatura digital, então alguns antivírus podem exibir alertas com arquivos desconhecidos. Baixe somente pela página oficial de Releases do GitHub, prefira a versão mais recente e, se necessário, envie o arquivo para análise (falso positivo) conforme o [doc 12](12-assinatura-e-antivirus.md). Em computadores em que o runtime do Neutralino é bloqueado, existe a alternativa opcional `PerastroLib Setup 1.0.0-host.exe` (C# + WebView2), com a mesma interface e os mesmos dados.

**O aplicativo não abre e aparece uma mensagem sobre WebView2.**
Instale o **Microsoft Edge WebView2 Runtime** pelo link oficial da Microsoft e abra o PerastroLib novamente.

**Posso usar em mais de um computador ao mesmo tempo?**
Não há sincronização. Use um computador por vez e transfira os dados pelo backup.

**A capa não aparece depois de restaurar.**
Verifique se o backup foi feito após esta versão (com capas embutidas). Backups antigos podem não ter a imagem; nesse caso, abra o livro, clique em **Editar livro** e envie a capa novamente.

**O backup está com centenas de MB.**
Use **Configurações → Otimizar capas do acervo** antes de exportar. As capas são recompactadas e o próximo backup fica bem menor.

**Esqueci de devolver e o prazo passou.**
Registre a devolução normalmente. O sistema grava a data real. O status **Atrasado** ainda não é calculado automaticamente nesta versão.

**Como corrigir um empréstimo lançado errado?**
Exclua o registro em **Registros** (com confirmação) e lance novamente.

---

## 13. Roteiro de treinamento sugerido

1. Abrir o app e conferir o nome da instituição.
2. Revisar turmas e categorias.
3. Cadastrar 3 livros, um deles com capa.
4. Cadastrar 2 leitores.
5. Simular um empréstimo e uma devolução.
6. Exportar um backup.
7. Restaurar o mesmo backup em uma instalação de teste.
8. Mostrar onde guardar o backup.
