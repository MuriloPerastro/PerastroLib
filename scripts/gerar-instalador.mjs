// Gera o instalador do PerastroLib com o NSIS.
//
// Por padrão empacota a versão oficial em Neutralinojs (release-neutralino).
// Use --host apenas para gerar a alternativa opcional em C# + WebView2
// (release-host), indicada para computadores em que o antivírus bloqueia o
// runtime do Neutralino.
//
// O script procura o makensis no PATH, na variável MAKENSIS ou em uma
// instalação padrão do NSIS.
//
// Uso:
//   node scripts/gerar-instalador.mjs          (Neutralino, oficial)
//   node scripts/gerar-instalador.mjs --host   (host C# + WebView2, opcional)

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..')

function lerJson(caminho) {
    return JSON.parse(readFileSync(caminho, 'utf8'))
}

function procurarMakensis() {
    const candidatos = []

    if (process.env.MAKENSIS) {
        candidatos.push(process.env.MAKENSIS)
    }

    candidatos.push(
        join(process.env.ProgramFiles ?? 'C:\\Program Files', 'NSIS', 'makensis.exe'),
        join(
            process.env['ProgramFiles(x86)'] ?? 'C:\\Program Files (x86)',
            'NSIS',
            'makensis.exe'
        )
    )

    for (const candidato of candidatos) {
        if (candidato && existsSync(candidato)) return candidato
    }

    // Último recurso: procurar no PATH.
    const onde = spawnSync('where', ['makensis.exe'], { encoding: 'utf8' })

    if (onde.status === 0) {
        const primeira = onde.stdout
            .split(/\r?\n/)
            .map((linha) => linha.trim())
            .find(Boolean)

        if (primeira && existsSync(primeira)) return primeira
    }

    return null
}

function versaoNumerica(versao) {
    const partes = versao
        .split(/[-+]/)[0]
        .split('.')
        .filter((parte) => /^\d+$/.test(parte))
        .slice(0, 4)

    while (partes.length < 4) partes.push('0')

    return partes.join('.')
}

function formatarMb(bytes) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function tamanhoDaPasta(pasta) {
    let total = 0

    for (const entrada of readdirSync(pasta, { withFileTypes: true })) {
        const caminho = join(pasta, entrada.name)
        total += entrada.isDirectory() ? tamanhoDaPasta(caminho) : statSync(caminho).size
    }

    return total
}

const pacote = lerJson(join(raiz, 'package.json'))
const versao = pacote.version ?? '2.0.0'
const nome = 'PerastroLib'

const modoHost = process.argv.includes('--host')
const sufixo = modoHost ? '-host' : ''

const pastaBuild = modoHost
    ? join(raiz, 'release-host')
    : join(raiz, 'release-neutralino', 'perastrolib')

const executavel = modoHost
    ? join(pastaBuild, 'PerastroLib.exe')
    : join(pastaBuild, 'perastrolib-win_x64.exe')

const recursos = join(pastaBuild, 'resources.neu')
const pastaApp = join(pastaBuild, 'app')
const scriptNsi = join(raiz, 'installer', 'instalador.nsi')
const caminhoInstalador = join(
    raiz,
    'release-neutralino',
    `${nome} Setup ${versao}${sufixo}.exe`
)

const arquivosNecessarios = modoHost
    ? [
          [executavel, 'npm run build:host'],
          [join(pastaBuild, 'Microsoft.Web.WebView2.Core.dll'), 'npm run build:host'],
          [join(pastaBuild, 'Microsoft.Web.WebView2.WinForms.dll'), 'npm run build:host'],
          [join(pastaBuild, 'WebView2Loader.dll'), 'npm run build:host'],
          [join(pastaApp, 'index.html'), 'npm run build:host'],
          [scriptNsi, 'confira o arquivo installer/instalador.nsi']
      ]
    : [
          [executavel, 'npm run build:slim'],
          [recursos, 'npm run build:slim'],
          [join(raiz, 'dist', 'index.html'), 'npm run build'],
          [scriptNsi, 'confira o arquivo installer/instalador.nsi']
      ]

for (const [arquivo, comando] of arquivosNecessarios) {
    if (!existsSync(arquivo)) {
        console.error(`\nArquivo não encontrado: ${relative(raiz, arquivo)}`)
        console.error(`Execute "${comando}" antes de gerar o instalador.\n`)
        process.exit(1)
    }
}

const makensis = procurarMakensis()

if (!makensis) {
    console.error('\nO compilador do NSIS (makensis.exe) não foi encontrado.')
    console.error('Instale o NSIS (https://nsis.sourceforge.io) ou defina a variável MAKENSIS.\n')
    process.exit(1)
}

const tamanhoKb = modoHost
    ? Math.ceil(
          (statSync(executavel).size +
              statSync(join(pastaBuild, 'Microsoft.Web.WebView2.Core.dll')).size +
              statSync(join(pastaBuild, 'Microsoft.Web.WebView2.WinForms.dll')).size +
              statSync(join(pastaBuild, 'WebView2Loader.dll')).size +
              tamanhoDaPasta(pastaApp)) /
              1024
      )
    : Math.ceil((statSync(executavel).size + statSync(recursos).size) / 1024)

const definicoes = [
    `/DAPP_VERSION=${versao}`,
    `/DAPP_VERSION_4=${versaoNumerica(versao)}`,
    `/DAPP_SIZE_KB=${tamanhoKb}`,
    `/DBUILD_DIR=${relative(raiz, pastaBuild)}`,
    '/DOUTPUT_DIR=release-neutralino'
]

if (sufixo) {
    definicoes.push(`/DOUTPUT_SUFFIX=${sufixo}`)
}

if (modoHost) {
    definicoes.push('/DHOST_BUILD')
}

console.log(
    `\nGerando instalador do ${nome} ${versao} (${
        modoHost ? 'host C# + WebView2, alternativa opcional' : 'Neutralino, versão oficial'
    })...`
)
console.log(`  Origem     : ${relative(raiz, pastaBuild)}`)
console.log(`  Executável : ${relative(raiz, executavel)}`)
console.log(`  NSIS       : ${makensis}`)

const resultado = spawnSync(
    makensis,
    ['/NOCD', '/INPUTCHARSET', 'UTF8', '/V2', ...definicoes, scriptNsi],
    { cwd: raiz, stdio: 'inherit' }
)

if (resultado.error) {
    console.error('\nNão foi possível executar o makensis:', resultado.error.message)
    process.exit(1)
}

if (resultado.status !== 0) {
    console.error(`\nO NSIS terminou com código ${resultado.status}.`)
    process.exit(resultado.status ?? 1)
}

if (!existsSync(caminhoInstalador)) {
    console.error(`\nO instalador não foi encontrado em ${caminhoInstalador}.`)
    process.exit(1)
}

const tamanhoFinal = statSync(caminhoInstalador).size

console.log('\nInstalador gerado com sucesso:')
console.log(`  ${relative(raiz, caminhoInstalador)}`)
console.log(`  ${formatarMb(tamanhoFinal)} (${tamanhoFinal.toLocaleString('pt-BR')} bytes)\n`)
