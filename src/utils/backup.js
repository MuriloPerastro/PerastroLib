// Backup e restauração do PerastroLib.
// Formato: { app, backupVersion, exportedAt, data: { ...seis conjuntos de dados } }
// As capas dos livros ficam dentro de cada livro, como data URL, para que
// o arquivo continue sendo um único JSON portátil.

import { compactarCapa, ehDataUrlDeImagem } from './imagem.js'

export const APP_ID = 'PerastroLib'
export const VERSAO_BACKUP = 1

// O backup inclui as capas em base64, então o limite é maior que o dos
// dados em si. O main process usa o mesmo valor.
// Backups antigos podem ser bem maiores; na importação as capas são
// recompactadas antes de gravar, por isso o limite de leitura é generoso.
export const TAMANHO_MAXIMO_BYTES = 512 * 1024 * 1024

export const CHAVES_ARMAZENAMENTO = {
    livros: 'perastrolib_livros',
    pessoas: 'perastrolib_pessoas',
    registros: 'perastrolib_registros',
    categorias: 'perastrolib_categorias',
    config: 'perastrolib_config',
    turmas: 'perastrolib_turmas'
}

const MODOS_VALIDOS = ['cdd', 'estante']

function ehObjeto(valor) {
    return valor !== null && typeof valor === 'object' && !Array.isArray(valor)
}

export function nomeArquivoBackup(data = new Date()) {
    const ano = data.getFullYear()
    const mes = String(data.getMonth() + 1).padStart(2, '0')
    const dia = String(data.getDate()).padStart(2, '0')

    return `PerastroLib_Backup_${ano}-${mes}-${dia}.json`
}

export function criarBackup(dados) {
    return {
        app: APP_ID,
        backupVersion: VERSAO_BACKUP,
        exportedAt: new Date().toISOString(),
        data: {
            livros: dados.livros,
            pessoas: dados.pessoas,
            registros: dados.registros,
            categorias: dados.categorias,
            config: dados.config,
            turmas: dados.turmas
        }
    }
}

export function serializarBackup(dados) {
    return JSON.stringify(criarBackup(dados), null, 2)
}

// Processa itens em paralelo, mas com um limite. Sem isso, um acervo com
// centenas de capas abriria todas as imagens de uma vez e travaria o app.
async function mapearComLimite(itens, limite, fn) {
    const resultados = new Array(itens.length)
    let proximo = 0

    async function trabalhador() {
        while (proximo < itens.length) {
            const indice = proximo++

            resultados[indice] = await fn(itens[indice], indice)
        }
    }

    const trabalhadores = Array.from(
        { length: Math.min(limite, itens.length) },
        trabalhador
    )

    await Promise.all(trabalhadores)

    return resultados
}

const LIMITE_CONCORRENCIA_CAPAS = 3

function blobParaDataUrl(blob) {
    return new Promise((resolve, reject) => {
        const leitor = new FileReader()

        leitor.onload = () => resolve(String(leitor.result))
        leitor.onerror = () => reject(
            new Error('Não foi possível converter a imagem.')
        )

        leitor.readAsDataURL(blob)
    })
}

// Descobre a capa de um livro mesmo quando ela não está em base64:
// - data URL: já está pronta;
// - caminho dentro do app: o processo principal lê o arquivo;
// - URL http(s): tenta buscar a imagem (se o servidor permitir).
async function obterCapaEmbutida(capa) {
    if (ehDataUrlDeImagem(capa)) {
        return capa
    }

    const urlAbsoluta = new URL(capa, window.location.href)

    // URLs da internet não passam pelo IPC (que só lê arquivos do app).
    if (urlAbsoluta.protocol === 'http:' || urlAbsoluta.protocol === 'https:') {
        const resposta = await fetch(urlAbsoluta.href)

        if (!resposta.ok) {
            throw new Error('Não foi possível buscar a capa.')
        }

        return blobParaDataUrl(await resposta.blob())
    }

    if (window.perastroDesktop?.lerImagem) {
        const resultado = await window.perastroDesktop.lerImagem(capa)

        if (resultado?.ok && resultado.dataUrl) {
            return resultado.dataUrl
        }

        throw new Error(resultado?.erro || 'Não foi possível ler a capa.')
    }

    const resposta = await fetch(urlAbsoluta.href)

    if (!resposta.ok) {
        throw new Error('Não foi possível buscar a capa.')
    }

    return blobParaDataUrl(await resposta.blob())
}

// Prepara os livros para o backup: garante que toda capa existente
// vire um data URL redimensionado. Assim as imagens viajam junto com
// o JSON e continuam aparecendo depois de restaurar em outro computador.
export async function prepararLivrosParaBackup(livros, { aoProgredir } = {}) {
    let capasIncluidas = 0
    const capasComFalha = []
    let processados = 0
    const total = livros.length

    const livrosPreparados = await mapearComLimite(
        livros,
        LIMITE_CONCORRENCIA_CAPAS,
        async livro => {
            let preparado = livro

            try {
                if (livro && typeof livro.capa === 'string' && livro.capa) {
                    try {
                        const embutida = await obterCapaEmbutida(livro.capa)
                        const compactada = await compactarCapa(embutida)

                        if (!compactada) {
                            throw new Error('Capa vazia.')
                        }

                        capasIncluidas++
                        preparado = { ...livro, capa: compactada }
                    } catch {
                        capasComFalha.push(
                            livro.titulo || `Livro ${livro.id}`
                        )
                    }
                }
            } finally {
                processados++
                aoProgredir?.(processados, total)
            }

            return preparado
        }
    )

    return { livros: livrosPreparados, capasIncluidas, capasComFalha }
}

// Recompacta as capas que já estão em base64. Usado na importação de
// backups antigos e no botão "Otimizar capas do acervo".
export async function compactarCapasDosLivros(livros, { aoProgredir } = {}) {
    let capasOtimizadas = 0
    let capasIgnoradas = 0
    let bytesAntes = 0
    let bytesDepois = 0
    let processados = 0
    const total = livros.length

    const livrosOtimizados = await mapearComLimite(
        livros,
        LIMITE_CONCORRENCIA_CAPAS,
        async livro => {
            try {
                if (!livro || !ehDataUrlDeImagem(livro.capa)) {
                    capasIgnoradas++
                    return livro
                }

                bytesAntes += livro.capa.length

                const compactada = await compactarCapa(livro.capa)

                if (compactada && compactada.length < livro.capa.length) {
                    capasOtimizadas++
                    bytesDepois += compactada.length
                    return { ...livro, capa: compactada }
                }

                bytesDepois += livro.capa.length
                return livro
            } catch {
                capasIgnoradas++
                bytesDepois += livro?.capa?.length || 0
                return livro
            } finally {
                processados++
                aoProgredir?.(processados, total)
            }
        }
    )

    return {
        livros: livrosOtimizados,
        capasOtimizadas,
        capasIgnoradas,
        bytesAntes,
        bytesDepois,
        bytesEconomizados: Math.max(0, bytesAntes - bytesDepois)
    }
}

function validarListaDeObjetos(lista, nome) {
    if (!Array.isArray(lista)) {
        return `O campo "${nome}" não é uma lista.`
    }

    const ids = new Set()

    for (const item of lista) {
        if (!ehObjeto(item) || item.id === undefined || item.id === null || item.id === '') {
            return `Há um item inválido em "${nome}" (sem identificador).`
        }

        if (ids.has(item.id)) {
            return `Há identificadores repetidos em "${nome}".`
        }

        ids.add(item.id)
    }

    return null
}

function validarListaDeTextos(lista, nome) {
    if (!Array.isArray(lista) || lista.some(item => typeof item !== 'string')) {
        return `O campo "${nome}" deve ser uma lista de textos.`
    }

    return null
}

// Recebe o texto do arquivo. Não altera nada: apenas valida.
// Retorna { ok: true, dados, resumo, exportedAt } ou { ok: false, erro }.
export function validarBackup(texto) {
    if (typeof texto !== 'string' || !texto.trim()) {
        return { ok: false, erro: 'O arquivo está vazio.' }
    }

    if (texto.length > TAMANHO_MAXIMO_BYTES) {
        return { ok: false, erro: 'O arquivo é grande demais para ser um backup do PerastroLib.' }
    }

    let backup

    try {
        backup = JSON.parse(texto)
    } catch {
        return { ok: false, erro: 'O arquivo não é um JSON válido ou está corrompido.' }
    }

    if (!ehObjeto(backup) || backup.app !== APP_ID) {
        return { ok: false, erro: 'Este arquivo não é um backup do PerastroLib.' }
    }

    if (!Number.isInteger(backup.backupVersion) || backup.backupVersion < 1) {
        return { ok: false, erro: 'A versão do backup é inválida.' }
    }

    if (backup.backupVersion > VERSAO_BACKUP) {
        return {
            ok: false,
            erro: 'Este backup foi criado por uma versão mais nova do PerastroLib. Atualize o aplicativo para importá-lo.'
        }
    }

    if (!ehObjeto(backup.data)) {
        return { ok: false, erro: 'O backup não contém o conjunto de dados.' }
    }

    const { livros, pessoas, registros, categorias, config, turmas } = backup.data

    const erro =
        validarListaDeObjetos(livros, 'livros') ||
        validarListaDeObjetos(pessoas, 'pessoas') ||
        validarListaDeObjetos(registros, 'registros') ||
        validarListaDeTextos(categorias, 'categorias') ||
        validarListaDeTextos(turmas, 'turmas')

    if (erro) {
        return { ok: false, erro }
    }

    if (
        !ehObjeto(config) ||
        typeof config.nomeEscola !== 'string' ||
        !config.nomeEscola.trim() ||
        !MODOS_VALIDOS.includes(config.modoOrganizacao)
    ) {
        return { ok: false, erro: 'As configurações da instituição no backup estão incompletas.' }
    }

    return {
        ok: true,
        exportedAt: typeof backup.exportedAt === 'string' ? backup.exportedAt : null,
        dados: { livros, pessoas, registros, categorias, config, turmas },
        resumo: {
            instituicao: config.nomeEscola.trim(),
            livros: livros.length,
            pessoas: pessoas.length,
            registros: registros.length
        }
    }
}

// Grava os dados no localStorage. Se qualquer gravação falhar,
// devolve todas as chaves ao valor anterior e relança o erro.
export function restaurarNoArmazenamento(dados, armazenamento = localStorage) {
    const anteriores = {}

    for (const chave of Object.values(CHAVES_ARMAZENAMENTO)) {
        anteriores[chave] = armazenamento.getItem(chave)
    }

    try {
        for (const [campo, chave] of Object.entries(CHAVES_ARMAZENAMENTO)) {
            armazenamento.setItem(chave, JSON.stringify(dados[campo]))
        }
    } catch (erro) {
        for (const [chave, valor] of Object.entries(anteriores)) {
            try {
                if (valor === null) armazenamento.removeItem(chave)
                else armazenamento.setItem(chave, valor)
            } catch (erroReversao) {
                console.error('Falha ao reverter', chave, erroReversao)
            }
        }

        throw erro
    }
}

// Exporta: usa o diálogo nativo no aplicativo desktop e download no navegador.
export async function exportarArquivo(texto, nomeArquivo) {
    if (window.perastroDesktop?.exportarBackup) {
        return window.perastroDesktop.exportarBackup(texto, nomeArquivo)
    }

    const blob = new Blob([texto], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = nomeArquivo
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)

    return { ok: true }
}
