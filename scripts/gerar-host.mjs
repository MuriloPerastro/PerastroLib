// Compila o host alternativo do PerastroLib em C# + WebView2.
//
// Esta é uma alternativa opcional ao Neutralino, pensada para computadores
// em que o antivírus bloqueia o runtime oficial. O host é um executável
// WinForms pequeno que:
//   - sobe um servidor HTTP local em 127.0.0.1:45871 (mesma origem de antes);
//   - abre a janela com o WebView2 já instalado no Windows;
//   - expõe window.chrome.webview.hostObjects.perastroDesktop para o backup.
//
// As DLLs do WebView2 SDK são baixadas do NuGet na primeira execução e ficam
// em .cache/webview2. Elas são assinadas pela Microsoft e não são empacotadas.
//
// Uso:
//   npm run build
//   node scripts/gerar-host.mjs

import {
    cpSync,
    existsSync,
    mkdirSync,
    readdirSync,
    readFileSync,
    rmSync,
    statSync
} from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const versaoWebView2 = '1.0.4370.26'
const pastaCache = join(raiz, '.cache', 'webview2', versaoWebView2)
const pastaSaida = join(raiz, 'release-host')
const pastaVariantes = join(raiz, 'release-neutralino', 'variantes')

const pacote = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'))
const versao = pacote.version ?? '1.0.0'

function falhar(mensagem) {
    console.error(`\n${mensagem}\n`)
    process.exit(1)
}

function procurarCsc() {
    const candidatos = [
        join(process.env.WINDIR ?? 'C:\\Windows', 'Microsoft.NET', 'Framework64', 'v4.0.30319', 'csc.exe'),
        join(process.env.WINDIR ?? 'C:\\Windows', 'Microsoft.NET', 'Framework', 'v4.0.30319', 'csc.exe')
    ]

    for (const candidato of candidatos) {
        if (existsSync(candidato)) return candidato
    }

    return null
}

function garantirSdkWebView2() {
    const arquivos = {
        core: join(pastaCache, 'Microsoft.Web.WebView2.Core.dll'),
        winforms: join(pastaCache, 'Microsoft.Web.WebView2.WinForms.dll'),
        loader: join(pastaCache, 'WebView2Loader.dll')
    }

    if (existsSync(arquivos.core) && existsSync(arquivos.winforms) && existsSync(arquivos.loader)) {
        return arquivos
    }

    console.log('Baixando o WebView2 SDK do NuGet...')
    mkdirSync(pastaCache, { recursive: true })

    const zip = join(pastaCache, 'sdk.zip')
    const extraido = join(pastaCache, 'sdk')
    const url = `https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/${versaoWebView2}/microsoft.web.webview2.${versaoWebView2}.nupkg`

    rmSync(extraido, { recursive: true, force: true })

    const script = [
        "$ErrorActionPreference = 'Stop'",
        `Invoke-WebRequest -Uri '${url}' -OutFile '${zip}' -UseBasicParsing`,
        `Expand-Archive -Path '${zip}' -DestinationPath '${extraido}' -Force`
    ].join('; ')

    const download = spawnSync(
        'powershell.exe',
        ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', script],
        { stdio: 'inherit' }
    )

    if (download.error || download.status !== 0) {
        falhar('Não foi possível baixar o WebView2 SDK. Verifique a conexão e tente novamente.')
    }

    cpSync(join(extraido, 'lib', 'net462', 'Microsoft.Web.WebView2.Core.dll'), arquivos.core)
    cpSync(join(extraido, 'lib', 'net462', 'Microsoft.Web.WebView2.WinForms.dll'), arquivos.winforms)
    cpSync(join(extraido, 'runtimes', 'win-x64', 'native', 'WebView2Loader.dll'), arquivos.loader)

    return arquivos
}

function tamanhoDaPasta(pasta) {
    let total = 0

    for (const entrada of readdirSync(pasta, { withFileTypes: true })) {
        const caminho = join(pasta, entrada.name)
        total += entrada.isDirectory() ? tamanhoDaPasta(caminho) : statSync(caminho).size
    }

    return total
}

function formatar(bytes) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

if (!existsSync(join(raiz, 'dist', 'index.html'))) {
    falhar('A pasta dist/ não existe. Execute "npm run build" antes de gerar o host.')
}

const csc = procurarCsc()

if (!csc) {
    falhar('O compilador C# (csc.exe) do .NET Framework 4.x não foi encontrado.')
}

const sdk = garantirSdkWebView2()
const icone = join(raiz, 'public', 'assets', 'perastrolib-icon.ico')
const manifesto = join(raiz, 'host', 'app.manifest')

if (!existsSync(icone)) {
    falhar('O ícone public/assets/perastrolib-icon.ico não foi encontrado.')
}

rmSync(pastaSaida, { recursive: true, force: true })
mkdirSync(pastaSaida, { recursive: true })

const fontes = readdirSync(join(raiz, 'host'))
    .filter((arquivo) => arquivo.endsWith('.cs'))
    .sort()
    .map((arquivo) => join(raiz, 'host', arquivo))

const executavel = join(pastaSaida, 'PerastroLib.exe')

console.log('\nCompilando o host do PerastroLib...')
console.log(`  Compilador : ${csc}`)
console.log(`  Fontes    : ${fontes.map((fonte) => relative(raiz, fonte)).join(', ')}`)

const compilacao = spawnSync(
    csc,
    [
        '/nologo',
        '/target:winexe',
        '/platform:x64',
        '/optimize+',
        '/debug-',
        `/out:${executavel}`,
        `/win32icon:${icone}`,
        `/win32manifest:${manifesto}`,
        `/r:${sdk.core}`,
        `/r:${sdk.winforms}`,
        ...fontes
    ],
    { cwd: raiz, stdio: 'inherit' }
)

if (compilacao.error) {
    falhar(`Não foi possível executar o compilador: ${compilacao.error.message}`)
}

if (compilacao.status !== 0) {
    falhar(`A compilação terminou com código ${compilacao.status}.`)
}

cpSync(sdk.core, join(pastaSaida, 'Microsoft.Web.WebView2.Core.dll'))
cpSync(sdk.winforms, join(pastaSaida, 'Microsoft.Web.WebView2.WinForms.dll'))
cpSync(sdk.loader, join(pastaSaida, 'WebView2Loader.dll'))

const pastaApp = join(pastaSaida, 'app')
cpSync(join(raiz, 'dist'), pastaApp, { recursive: true })

// O .ico é usado apenas na compilação do executável e pelo instalador.
rmSync(join(pastaApp, 'assets', 'perastrolib-icon.ico'), { force: true })

mkdirSync(pastaVariantes, { recursive: true })
const zip = join(pastaVariantes, `PerastroLib-Host-Portable-${versao}.zip`)
rmSync(zip, { force: true })

const compactacao = spawnSync(
    'powershell.exe',
    [
        '-NoProfile',
        '-ExecutionPolicy',
        'Bypass',
        '-Command',
        `Compress-Archive -Path '${join(pastaSaida, '*')}' -DestinationPath '${zip}' -Force`
    ],
    { stdio: 'inherit' }
)

if (compactacao.error || compactacao.status !== 0) {
    falhar('O host foi compilado, mas não foi possível gerar o ZIP portátil.')
}

const tamanhoExecutavel = statSync(executavel).size
const tamanhoPasta = tamanhoDaPasta(pastaSaida)
const tamanhoZip = statSync(zip).size

console.log('\nHost gerado com sucesso:')
console.log(`  Pasta    : ${relative(raiz, pastaSaida)}`)
console.log(`  Executável: ${relative(raiz, executavel)} (${tamanhoExecutavel.toLocaleString('pt-BR')} bytes)`)
console.log(`  Pasta    : ${formatar(tamanhoPasta)} (${tamanhoPasta.toLocaleString('pt-BR')} bytes)`)
console.log(`  ZIP      : ${relative(raiz, zip)} (${formatar(tamanhoZip)}, ${tamanhoZip.toLocaleString('pt-BR')} bytes)\n`)
