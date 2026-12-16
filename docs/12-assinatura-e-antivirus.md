# 12 — Assinatura de código e falsos positivos de antivírus

Este documento registra a situação atual da assinatura digital do PerastroLib, explica por que um aplicativo legítimo pode ser sinalizado por antivírus e organiza o plano para reduzir esses alertas.

> **Resumo:** o instalador oficial ainda **não é assinado digitalmente**. Enquanto isso, a estratégia é publicar releases no GitHub, enviar relatórios de falso positivo aos antivírus, candidatar o projeto à **SignPath Foundation** (assinatura gratuita para projetos open source) e, se a candidatura não for aprovada, avaliar o **Certum Open Source Code Signing**.

---

## 1. Situação atual

| Item | Situação |
| --- | --- |
| Instalador oficial (`release-neutralino/PerastroLib Setup 2.0.0.exe`) | Sem assinatura (`NotSigned`) |
| Runtime Neutralino empacotado (`perastrolib-win_x64.exe`) | Sem assinatura (binário upstream) |
| Host opcional (`release-host/PerastroLib.exe` e instalador `...-host.exe`) | Sem assinatura |
| Licença do projeto | MIT (compatível com programas de assinatura open source) |
| Repositório | Público no GitHub (`MuriloPerastro/PerastroLib`) |
| Releases publicadas | Ainda não há release com o instalador oficial |
| Contato do responsável | Murilo Perastro <muriloperastro@gmail.com> |

O Windows SmartScreen e alguns antivírus usam a reputação do arquivo e do certificado. Um executável novo, pequeno, sem assinatura e com hash inédito em cada versão começa sem reputação, mesmo quando o comportamento é legítimo.

---

## 2. Por que o PerastroLib pode ser sinalizado

| Fator | Por que chama atenção | O que já é feito ou pode ser feito |
| --- | --- | --- |
| Binário sem assinatura | Não há um certificado verificável ligando o arquivo ao autor | Assinar o instalador e, quando possível, os executáveis do projeto (seções 4 e 5) |
| Runtime upstream do Neutralino | É um binário genérico de terceiros, pequeno e também sem assinatura | O SignPath assina apenas artefatos do próprio código; o runtime precisa de relatórios de falso positivo ou de assinatura própria (seção 5) |
| `resources.neu` embutido no executável | Empacotar HTML/JS/CSS comprimidos dentro de um binário é um padrão comum em malwares | O código-fonte está público; o build é reproduzível com `npm run dist`; o hash SHA-256 é publicado na release |
| Servidor HTTP local e WebSocket | O app abre `http://127.0.0.1:45871` e usa a porta para falar com o runtime | A documentação explica que o servidor é local e limitado a `127.0.0.1`; o código está aberto |
| Instalador NSIS | Extrai arquivos, cria atalhos e mexe no registro do usuário | Instalação por usuário em `%LOCALAPPDATA%\Programs\PerastroLib`, sem administrador |
| Metadados do arquivo | Publisher/CompanyName genéricos (“PerastroLib”) reduziam a confiança | Metadados atualizados para **Murilo Perastro**, com copyright e contato do autor |
| Hash novo a cada versão | Cada release reinicia a reputação do arquivo | Publicar releases no GitHub, divulgar o SHA-256 e enviar relatórios a cada versão relevante |
| Host C# + WebView2 | Gera outro executável pequeno e outro instalador, também sem assinatura | Mesmo plano de assinatura e de relatórios; é uma alternativa opcional, não o padrão |

> Um resultado limpo no VirusTotal é útil como evidência, mas **não** impede o SmartScreen de alertar nem garante que todos os antivírus deixarão de sinalizar.

---

## 3. Plano em etapas

### Etapa 1 — Publicar a primeira release

1. Conferir `package.json`, `neutralino.config.json` e `LICENSE` com o autor Murilo Perastro e a licença MIT.
2. Rodar `npm ci`, `npx neu update`, `npm run lint`, `npm run test:backup` e `npm run dist`.
3. Calcular o SHA-256 dos arquivos gerados (`Get-FileHash .\release-neutralino\*.exe -Algorithm SHA256`).
4. Criar a tag `v2.0.0` e publicar no GitHub Releases:
   - `PerastroLib Setup 2.0.0.exe` (instalador oficial);
   - `resources.neu` e o pacote `perastrolib` (opcional, para quem prefere baixar o pacote direto);
   - `PerastroLib Setup 2.0.0-host.exe` (alternativa opcional, se gerada com `npm run dist:host`);
   - arquivo `SHA256SUMS.txt` com os hashes.
5. Divulgar na release que o instalador ainda não é assinado e que o código-fonte está público.

### Etapa 2 — Enviar relatórios de falso positivo

Enquanto não há certificado, cada release pode ser enviada aos antivírus para análise. Use os mesmos dados em todos os formulários e anexe ou linke o instalador e o executável do runtime (`perastrolib-win_x64.exe`, renomeado para `PerastroLib.exe` na instalação).

| Canal | Onde enviar | Observação |
| --- | --- | --- |
| Microsoft Defender / SmartScreen | <https://www.microsoft.com/en-us/wdsi/filesubmission> | Escolher “arquivo limpo incorretamente sinalizado” e informar que é software open source |
| Kaspersky | <https://opentip.kaspersky.com/> e formulário de falso positivo | Anexar o instalador e o executável do runtime |
| ESET | <https://www.eset.com/int/support/suspicious-file-submission/> | Categoria “falso positivo” |
| Bitdefender | Formulário de falso positivo do site oficial | Informar hash e versão |
| Avast / AVG | <https://www.avast.com/false-positive-file-form.php> | Informar o instalador e o host, se houver |
| Google Safe Browsing | Painel para desenvolvedores | Apenas se houver alerta de navegação |

> Os endereços podem mudar; confira sempre a página oficial de suporte de cada fabricante antes de enviar.

### Etapa 3 — Candidatura à SignPath Foundation (gratuita)

A **SignPath Foundation** oferece assinatura de código gratuita para projetos open source que passem por uma análise manual. Ela é a primeira opção por não ter custo e por ser voltada exatamente a projetos como este.

**Requisitos práticos e como o projeto se prepara:**

| Requisito | Situação / ação necessária |
| --- | --- |
| Licença open source aprovada | MIT (atende) |
| Repositório público e ativo | Publicar o código e a documentação no GitHub (`MuriloPerastro/PerastroLib`) |
| Build reproduzível em CI público | Criar um workflow no GitHub Actions que execute `npm ci`, `npx neu update`, `npm run dist` e publique o instalador como artefato |
| Política de assinatura | Explicar no repositório o que é assinado (instalador e executáveis gerados pelo próprio projeto) |
| Política de privacidade | O app não coleta nem envia dados; o backup fica no computador do usuário |
| Papéis e segurança da conta | Ativar MFA na conta do GitHub e manter o maintainer ativo |
| Reputação pública | Publicar releases, documentação e manter o projeto sem binários opacos no repositório |
| Escopo da assinatura | A SignPath assina **apenas artefatos gerados pelo código do projeto**; o runtime `neutralino-win_x64.exe` (upstream) **não** é assinado por ela |

Fluxo esperado depois da aprovação: o GitHub Actions gera o instalador, envia o artefato ao SignPath, o SignPath assina e o arquivo assinado é anexado à release. O certificado emitido para o projeto deve ser preservado e configurado como segredo no CI.

### Etapa 4 — Alternativa paga de baixo custo: Certum Open Source

Se a candidatura à SignPath não for aprovada ou demorar, a alternativa recomendada é o **Certum Open Source Code Signing**, voltado a projetos open source.

- É um certificado OV (Organization Validation) de baixo custo em comparação com certificados comerciais comuns.
- A emissão exige validação da identidade do responsável e do projeto open source.
- A assinatura pode ser feita em nuvem (SimplySign) ou com token, conforme o plano contratado.
- O certificado OV reduz alertas, mas a reputação no SmartScreen ainda é construída com o tempo e com o volume de downloads.
- Depois de assinar, o fluxo muda: os arquivos assinados devem ser gerados sempre em uma máquina/CI confiável, e a chave privada nunca vai para o repositório.

**O que não vale a pena:** certificado autoassinado. Ele não comprova identidade para o Windows e não melhora a confiança do SmartScreen.

### Etapa 5 — Depois de assinado

- Publicar um novo `SHA256SUMS.txt` para cada release.
- Conferir a assinatura com `Get-AuthenticodeSignature` (PowerShell) ou `signtool verify /pa /v <arquivo>`.
- Reenviar relatórios de falso positivo apenas se algum antivírus ainda sinalizar a versão assinada.
- Manter o host C# + WebView2 assinado com o mesmo certificado, se ele continuar sendo distribuído.

---

## 4. O que acontece com o runtime do Neutralino

O instalador oficial copia o runtime upstream (`perastrolib-win_x64.exe`, renomeado para `PerastroLib.exe`) junto com `resources.neu`. A SignPath Foundation não assina binários de terceiros. Por isso:

- o instalador e o host C# podem receber assinatura do projeto;
- o runtime do Neutralino depende de reputação, relatórios de falso positivo e do fato de o código-fonte estar público e reproduzível;
- em computadores em que o antivírus bloqueia especificamente o runtime do Neutralino, a alternativa documentada é o instalador opcional `PerastroLib Setup 2.0.0-host.exe` (C# + WebView2), que usa a mesma interface e a mesma pasta de dados.

---

## 5. Modelo de relatório de falso positivo

Use este texto (em inglês) nos formulários dos antivírus, preenchendo os dados de cada versão.

```text
False positive report - PerastroLib

File: PerastroLib Setup 2.0.0.exe
SHA-256: <hash do instalador>
Size: <tamanho em bytes>
Also affected: PerastroLib.exe (Neutralino runtime, upstream binary renamed by the installer)
Download: https://github.com/MuriloPerastro/PerastroLib/releases/tag/v2.0.0
Source code: https://github.com/MuriloPerastro/PerastroLib

Description:
PerastroLib is a free, open-source (MIT) offline desktop application for managing
school library catalogs and loans. It is built with React + Vite and packaged with
Neutralinojs, using the Microsoft Edge WebView2 runtime already present on Windows.
It stores data locally (localStorage) and starts a local HTTP server bound only to
127.0.0.1 on a fixed port (45871) to serve the application files. It has no
telemetry, no auto-update and does not send user data anywhere. Backup export and
import use the native Windows file dialogs.

The installer is a per-user NSIS installer that installs to
%LOCALAPPDATA%\Programs\PerastroLib and creates shortcuts. It does not request
administrator rights. The installer is not code-signed yet.

Expected behavior: clean. Please review and remove the detection.

Contact: Murilo Perastro <muriloperastro@gmail.com>
GitHub: https://github.com/MuriloPerastro
```

Campos extras que alguns fabricantes pedem:

- **Categoria:** falso positivo / arquivo limpo sinalizado incorretamente.
- **Sistema operacional:** Windows 10/11 x64.
- **Versão do produto:** 2.0.0.
- **Detecção:** nome e ID exibidos pelo antivírus (tirar print da tela).
- **Observação:** informar que existe uma versão opcional em C# + WebView2, também open source, e que os dados são locais.

---

## 6. Checklist de preparação para a candidatura

- [x] Licença MIT no repositório.
- [x] Autor e contato nos metadados (`package.json`, `neutralino.config.json`, `LICENSE`, instalador e host).
- [x] Documentação de arquitetura e de build reproduzível (`docs/07-arquitetura.md`).
- [x] Confirmar que o build funciona a partir de um clone limpo (`npm ci` + `npx neu update` + `npm run dist`).
- [ ] Publicar o repositório e a primeira release no GitHub com `SHA256SUMS.txt`.
- [ ] Adicionar workflow de release no GitHub Actions (build + artefato + hash).
- [ ] Adicionar `SECURITY.md` e a política de assinatura/privacidade no repositório.
- [ ] Ativar MFA na conta do GitHub do maintainer.
- [ ] Enviar a candidatura em <https://signpath.org> (SignPath Foundation).
- [ ] Enviar os relatórios de falso positivo da primeira release.
- [ ] Se recusado ou sem resposta: avaliar o Certum Open Source Code Signing.

---

## 7. Como verificar um arquivo baixado

```powershell
# Confere o SHA-256 publicado na release
Get-FileHash ".\PerastroLib Setup 2.0.0.exe" -Algorithm SHA256

# Confere a assinatura digital (quando houver)
Get-AuthenticodeSignature ".\PerastroLib Setup 2.0.0.exe" |
    Select-Object Status, StatusMessage, SignerCertificate
```

Enquanto o instalador não estiver assinado, o esperado é `Status: NotSigned`. Depois de assinado, o esperado é `Status: Valid` e o nome do projeto ou do responsável em `SignerCertificate`.
