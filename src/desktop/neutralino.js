// Ponte entre o front-end e o aplicativo desktop.
//
// O restante do aplicativo conversa apenas com window.perastroDesktop.
// No Neutralino (versão oficial) e no host opcional em C# + WebView2 essa API
// é montada aqui. Assim o mesmo código React funciona nas duas camadas.

import { init, os, filesystem } from '@neutralinojs/lib'

const FILTRO_BACKUP = [
    {
        name: 'Backup do PerastroLib (JSON)',
        extensions: ['json']
    }
]

// Mesmo limite usado em src/utils/backup.js e no processo principal.
const TAMANHO_MAXIMO_BACKUP = 512 * 1024 * 1024

export function estaNoNeutralino() {
    return (
        typeof window !== 'undefined' &&
        typeof window.NL_PORT === 'number'
    )
}

// Host próprio em C# + WebView2 (alternativa opcional ao Neutralino).
export function estaNoHostWebView2() {
    return (
        typeof window !== 'undefined' &&
        typeof window.chrome === 'object' &&
        !!window.chrome.webview &&
        !!window.chrome.webview.hostObjects &&
        !!window.chrome.webview.hostObjects.perastroDesktop
    )
}

function nomeArquivoSeguro(nomeSugerido) {
    const padrao = 'PerastroLib_Backup.json'

    if (typeof nomeSugerido !== 'string' || !nomeSugerido.trim()) {
        return padrao
    }

    const apenasNome = nomeSugerido
        .split(/[\\/]/)
        .filter(Boolean)
        .pop()

    return apenasNome || padrao
}

function mensagemDeErro(erro, padrao) {
    if (erro && typeof erro === 'object' && erro.message) {
        return `${padrao} ${erro.message}`
    }

    return padrao
}

async function exportarBackup(conteudo, nomeSugerido) {
    try {
        if (typeof conteudo !== 'string' || !conteudo) {
            return { ok: false, erro: 'Não há dados para exportar.' }
        }

        const nome = nomeArquivoSeguro(nomeSugerido)
        let caminhoSugerido = nome

        try {
            const documentos = await os.getPath('documents')

            if (documentos) {
                caminhoSugerido = `${documentos}/${nome}`
            }
        } catch {
            // Se não for possível descobrir a pasta Documentos, o diálogo
            // nativo ainda abre com o nome do arquivo.
        }

        const caminho = await os.showSaveDialog(
            'Exportar backup do PerastroLib',
            {
                defaultPath: caminhoSugerido,
                filters: FILTRO_BACKUP
            }
        )

        if (!caminho) {
            return { ok: false, cancelado: true }
        }

        await filesystem.writeFile(caminho, conteudo)

        return { ok: true, caminho }
    } catch (erro) {
        return {
            ok: false,
            erro: mensagemDeErro(
                erro,
                'Não foi possível salvar o arquivo.'
            )
        }
    }
}

async function importarBackup() {
    try {
        const caminhos = await os.showOpenDialog(
            'Importar backup do PerastroLib',
            {
                filters: FILTRO_BACKUP,
                multiSelections: false
            }
        )

        if (!caminhos || caminhos.length === 0) {
            return { ok: false, cancelado: true }
        }

        const caminho = caminhos[0]

        try {
            const informacoes = await filesystem.getStats(caminho)

            if (informacoes.size > TAMANHO_MAXIMO_BACKUP) {
                return {
                    ok: false,
                    erro: 'O arquivo é grande demais para ser um backup do PerastroLib.'
                }
            }
        } catch {
            // Sem as informações do arquivo, a validação do conteúdo
            // continua sendo feita pelo aplicativo.
        }

        const conteudo = await filesystem.readFile(caminho)

        return {
            ok: true,
            conteudo,
            nomeArquivo: caminho.split(/[\\/]/).pop()
        }
    } catch (erro) {
        return {
            ok: false,
            erro: mensagemDeErro(
                erro,
                'Não foi possível ler o arquivo.'
            )
        }
    }
}

function lerResposta(texto) {
    try {
        const resposta = JSON.parse(texto)
        return resposta && typeof resposta === 'object' ? resposta : { ok: false }
    } catch {
        return { ok: false, erro: 'Resposta inválida do aplicativo.' }
    }
}

function mensagemDoHost(erro, padrao) {
    if (erro && typeof erro === 'object' && erro.message) {
        return `${padrao} ${erro.message}`
    }

    return padrao
}

// A ponte do host C# devolve JSON em texto. O hostObjects do WebView2
// transforma cada método em uma Promise, então o formato para o restante do
// aplicativo continua sendo o mesmo do Neutralino.
function configurarHostWebView2() {
    const host = window.chrome.webview.hostObjects.perastroDesktop

    window.perastroDesktop = {
        isDesktop: true,
        async exportarBackup(conteudo, nomeSugerido) {
            try {
                const texto = await host.exportarBackup(
                    typeof conteudo === 'string' ? conteudo : '',
                    typeof nomeSugerido === 'string' ? nomeSugerido : ''
                )

                return lerResposta(texto)
            } catch (erro) {
                return {
                    ok: false,
                    erro: mensagemDoHost(
                        erro,
                        'Não foi possível salvar o arquivo.'
                    )
                }
            }
        },
        async importarBackup() {
            try {
                const texto = await host.importarBackup()
                return lerResposta(texto)
            } catch (erro) {
                return {
                    ok: false,
                    erro: mensagemDoHost(
                        erro,
                        'Não foi possível ler o arquivo.'
                    )
                }
            }
        }
    }
}

// Preenche window.perastroDesktop apenas quando o aplicativo está rodando
// dentro do host C# ou do Neutralino. No navegador (npm run dev) nada é
// alterado, então o backup continua usando o download normal do navegador.
export function configurarDesktopNativo() {
    if (typeof window === 'undefined') return false
    if (window.perastroDesktop) return true

    if (estaNoHostWebView2()) {
        configurarHostWebView2()
        return true
    }

    if (!estaNoNeutralino()) return false

    init()

    window.perastroDesktop = {
        isDesktop: true,
        exportarBackup,
        importarBackup
    }

    return true
}
