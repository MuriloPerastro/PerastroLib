// Utilitários de imagem usados no cadastro e na edição de capas.
// As capas ficam salvas em base64 no armazenamento local; por isso
// redimensionamos e comprimimos antes de guardar, evitando estourar
// o limite do navegador e deixando o backup menor.

const TAMANHO_MAXIMO_ARQUIVO = 12 * 1024 * 1024
const LARGURA_MAXIMA = 600
const ALTURA_MAXIMA = 900
const QUALIDADE_INICIAL = 0.8
const QUALIDADE_MINIMA = 0.55
const MAX_TENTATIVAS = 4
// Toda capa deve caber nesse alvo. A partir de 60 KB, a imagem já fica
// pequena o bastante para o acervo e para o backup continuarem leves.
const TAMANHO_ALVO = 60 * 1024
const TAMANHO_JA_COMPACTADO = TAMANHO_ALVO
const ESCALA_REDUCAO = 0.85

export function ehDataUrlDeImagem(valor) {
    return typeof valor === 'string' && /^data:image\//i.test(valor)
}

function carregarImagem(origem) {
    return new Promise((resolve, reject) => {
        const imagem = new Image()

        imagem.onload = () => resolve(imagem)
        imagem.onerror = () => reject(
            new Error('Não foi possível ler a imagem. Escolha outro arquivo.')
        )

        imagem.src = origem
    })
}

function calcularDimensoes(largura, altura) {
    const escala = Math.min(
        1,
        LARGURA_MAXIMA / largura,
        ALTURA_MAXIMA / altura
    )

    return {
        largura: Math.max(1, Math.round(largura * escala)),
        altura: Math.max(1, Math.round(altura * escala))
    }
}

let suportaWebp = null

function codificar(canvas, qualidade) {
    if (suportaWebp === null) {
        try {
            const teste = document.createElement('canvas')
            teste.width = 1
            teste.height = 1
            suportaWebp = teste
                .toDataURL('image/webp')
                .startsWith('data:image/webp')
        } catch {
            suportaWebp = false
        }
    }

    // WebP comprime bem melhor; PNG fica como reserva para navegadores antigos.
    return canvas.toDataURL(
        suportaWebp ? 'image/webp' : 'image/png',
        qualidade
    )
}

function desenharEmCanvas(imagem, largura, altura) {
    const canvas = document.createElement('canvas')
    canvas.width = largura
    canvas.height = altura

    const contexto = canvas.getContext('2d')

    if (!contexto) {
        throw new Error('Não foi possível processar a imagem.')
    }

    contexto.imageSmoothingEnabled = true
    contexto.imageSmoothingQuality = 'high'
    contexto.drawImage(imagem, 0, 0, largura, altura)

    return canvas
}

// Recebe uma imagem (arquivo, blob URL ou data URL) e devolve um data URL
// redimensionado. Imagens já pequenas são mantidas para não perder qualidade.
export async function compactarCapa(origem) {
    if (!origem) return ''

    const imagem = await carregarImagem(origem)
    const larguraOriginal = imagem.naturalWidth || imagem.width
    const alturaOriginal = imagem.naturalHeight || imagem.height

    if (!larguraOriginal || !alturaOriginal) {
        throw new Error('A imagem selecionada é inválida.')
    }

    const dimensoes = calcularDimensoes(
        larguraOriginal,
        alturaOriginal
    )

    const jaEstaNoTamanho =
        dimensoes.largura === larguraOriginal &&
        dimensoes.altura === alturaOriginal

    if (
        jaEstaNoTamanho &&
        ehDataUrlDeImagem(origem) &&
        origem.length <= TAMANHO_JA_COMPACTADO
    ) {
        return origem
    }

    let largura = dimensoes.largura
    let altura = dimensoes.altura
    let resultado = ''

    try {
        // Tenta reduzir primeiro a qualidade e, se ainda ficar grande,
        // diminui as dimensões. Assim a capa nunca vira um arquivo enorme.
        for (let tentativa = 0; tentativa < MAX_TENTATIVAS; tentativa++) {
            const qualidade = Math.max(
                QUALIDADE_MINIMA,
                QUALIDADE_INICIAL - tentativa * 0.1
            )

            const canvas = desenharEmCanvas(imagem, largura, altura)
            resultado = codificar(canvas, qualidade)

            if (resultado.length <= TAMANHO_ALVO) {
                break
            }

            largura = Math.max(1, Math.round(largura * ESCALA_REDUCAO))
            altura = Math.max(1, Math.round(altura * ESCALA_REDUCAO))
        }

        return resultado
    } catch {
        throw new Error(
            'Não foi possível processar a imagem. Tente outro formato (JPG ou PNG).'
        )
    }
}

// Lê o arquivo escolhido pelo usuário e devolve o data URL pronto para salvar.
export async function processarCapa(arquivo) {
    if (!arquivo) {
        throw new Error('Selecione uma imagem.')
    }

    if (!arquivo.type || !arquivo.type.startsWith('image/')) {
        throw new Error('Selecione um arquivo de imagem (JPG, PNG ou WebP).')
    }

    if (arquivo.size > TAMANHO_MAXIMO_ARQUIVO) {
        throw new Error('A imagem é muito grande. Escolha um arquivo de até 12 MB.')
    }

    const urlTemporaria = URL.createObjectURL(arquivo)

    try {
        return await compactarCapa(urlTemporaria)
    } finally {
        URL.revokeObjectURL(urlTemporaria)
    }
}
