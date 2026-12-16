// Gráficos leves em SVG para o dashboard, sem dependências externas.
// Todos usam cores com contraste AA sobre a superfície escura e exibem
// valores em <title> (tooltip nativo) e nos rótulos visíveis.

function formatarQuantidade(valor, unidade) {
    return unidade ? `${valor} ${unidade}` : String(valor)
}

function calcularPercentual(parte, total) {
    return total > 0 ? Math.round((parte / total) * 100) : 0
}

function truncarTexto(texto, limite = 22) {
    const valor = String(texto)

    if (valor.length <= limite) return valor

    return `${valor.slice(0, limite - 1).trimEnd()}…`
}

function dividirRotulo(texto, limite = 10) {
    const palavras = String(texto).split(/\s+/)
    const linhas = []
    let atual = ''

    for (const palavra of palavras) {
        const tentativa = atual ? `${atual} ${palavra}` : palavra

        if (tentativa.length <= limite || !atual) {
            atual = tentativa
        } else {
            linhas.push(atual)
            atual = palavra
        }
    }

    if (atual) linhas.push(atual)

    return linhas.slice(0, 2)
}

// Topo da escala sempre múltiplo de 4 para os ticks ficarem inteiros.
function calcularTopo(valorMaximo) {
    const maximo = Math.max(1, valorMaximo)

    if (maximo <= 4) return 4

    return Math.ceil(maximo / 4) * 4
}

export function GraficoDonut({
    dados,
    cores,
    unidade = '',
    valorCentral,
    legendaCentral = 'total',
    ariaLabel
}) {
    const itens = dados.map((item, indice) => ({
        ...item,
        cor: cores[indice % cores.length]
    }))

    const total = itens.reduce((soma, item) => soma + item.quantidade, 0)

    if (total === 0) return null

    const comValor = itens.filter(item => item.quantidade > 0)
    const espaco = comValor.length > 1 ? 0.8 : 0

    const segmentos = comValor.map((item, indice) => {
        const percentual = (item.quantidade / total) * 100
        const inicio = comValor
            .slice(0, indice)
            .reduce(
                (soma, anterior) =>
                    soma + (anterior.quantidade / total) * 100,
                0
            )

        return {
            ...item,
            percentual,
            tracejado: Math.max(percentual - espaco, 0.3),
            deslocamento: -(inicio + espaco / 2)
        }
    })

    return (
        <div className="grafico-donut">
            <div className="grafico-donut-area">
                <svg
                    viewBox="0 0 220 220"
                    className="grafico-donut-svg"
                    role="img"
                    aria-label={ariaLabel}
                >
                    <circle
                        cx="110"
                        cy="110"
                        r="78"
                        className="grafico-donut-trilha"
                    />

                    {segmentos.map(segmento => (
                        <circle
                            key={segmento.nome}
                            cx="110"
                            cy="110"
                            r="78"
                            fill="none"
                            stroke={segmento.cor}
                            strokeWidth="28"
                            pathLength="100"
                            strokeDasharray={`${segmento.tracejado} ${100 - segmento.tracejado}`}
                            strokeDashoffset={segmento.deslocamento}
                            transform="rotate(-90 110 110)"
                            className="grafico-donut-segmento"
                        >
                            <title>
                                {`${segmento.nome}: ${formatarQuantidade(segmento.quantidade, unidade)} (${calcularPercentual(segmento.quantidade, total)}%)`}
                            </title>
                        </circle>
                    ))}

                    <text x="110" y="104" textAnchor="middle" className="grafico-donut-valor">
                        {valorCentral ?? total}
                    </text>
                    <text x="110" y="128" textAnchor="middle" className="grafico-donut-rotulo">
                        {legendaCentral}
                    </text>
                </svg>
            </div>

            <ul className="grafico-legenda">
                {itens.map(item => {
                    const percentual = calcularPercentual(item.quantidade, total)

                    return (
                        <li key={item.nome}>
                            <span
                                className="grafico-legenda-cor"
                                style={{ backgroundColor: item.cor }}
                                aria-hidden="true"
                            />
                            <span className="grafico-legenda-nome">{item.nome}</span>
                            <strong>{item.quantidade}</strong>
                            <small>{percentual}%</small>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}

export function GraficoColunas({ dados, cor, unidade = '', ariaLabel }) {
    const total = dados.reduce((soma, item) => soma + item.quantidade, 0)

    if (total === 0) return null

    const largura = 420
    const altura = 250
    const margem = { topo: 28, direita: 12, baixo: 66, esquerda: 40 }
    const larguraPlot = largura - margem.esquerda - margem.direita
    const alturaPlot = altura - margem.topo - margem.baixo
    const baseY = margem.topo + alturaPlot
    const topo = calcularTopo(Math.max(...dados.map(item => item.quantidade)))
    const ticks = [0, 1, 2, 3, 4].map(indice => (topo * indice) / 4)
    const passo = larguraPlot / dados.length
    const larguraBarra = Math.min(46, passo * 0.56)

    return (
        <svg
            viewBox={`0 0 ${largura} ${altura}`}
            className="grafico-svg"
            role="img"
            aria-label={ariaLabel}
        >
            {ticks.map(tick => {
                const y = baseY - (tick / topo) * alturaPlot

                return (
                    <g key={tick}>
                        <line
                            x1={margem.esquerda}
                            x2={largura - margem.direita}
                            y1={y}
                            y2={y}
                            className="grafico-grade"
                        />
                        <text
                            x={margem.esquerda - 8}
                            y={y + 4}
                            textAnchor="end"
                            className="grafico-eixo"
                        >
                            {Number.isInteger(tick) ? tick : tick.toFixed(1)}
                        </text>
                    </g>
                )
            })}

            {dados.map((item, indice) => {
                const alturaBarra = (item.quantidade / topo) * alturaPlot
                const centroX = margem.esquerda + passo * indice + passo / 2
                const x = centroX - larguraBarra / 2
                const y = baseY - alturaBarra
                const linhas = dividirRotulo(item.nome)

                return (
                    <g key={item.nome} className="grafico-coluna">
                        <rect
                            x={x}
                            y={y}
                            width={larguraBarra}
                            height={Math.max(alturaBarra, 0)}
                            rx="6"
                            fill={cor}
                        >
                            <title>
                                {`${item.nome}: ${formatarQuantidade(item.quantidade, unidade)}`}
                            </title>
                        </rect>

                        <text
                            x={centroX}
                            y={Math.max(y - 8, 14)}
                            textAnchor="middle"
                            className="grafico-valor"
                        >
                            {item.quantidade}
                        </text>

                        <text
                            x={centroX}
                            y={baseY + 20}
                            textAnchor="middle"
                            className="grafico-rotulo"
                        >
                            {linhas.map((linha, linhaIndice) => (
                                <tspan
                                    key={`${linha}-${linhaIndice}`}
                                    x={centroX}
                                    dy={linhaIndice === 0 ? 0 : 15}
                                >
                                    {linha}
                                </tspan>
                            ))}
                        </text>
                    </g>
                )
            })}
        </svg>
    )
}

export function GraficoBarrasHorizontais({ dados, cor, unidade = '', ariaLabel }) {
    const total = dados.reduce((soma, item) => soma + item.quantidade, 0)

    if (total === 0) return null

    const largura = 440
    const alturaLinha = 40
    const margem = { topo: 10, direita: 34, baixo: 28, esquerda: 144 }
    const altura = margem.topo + dados.length * alturaLinha + margem.baixo
    const baseY = margem.topo + dados.length * alturaLinha
    const larguraPlot = largura - margem.esquerda - margem.direita
    const topo = calcularTopo(Math.max(...dados.map(item => item.quantidade)))
    const ticks = [0, 1, 2, 3, 4].map(indice => (topo * indice) / 4)

    return (
        <svg
            viewBox={`0 0 ${largura} ${altura}`}
            className="grafico-svg"
            role="img"
            aria-label={ariaLabel}
        >
            {ticks.map(tick => {
                const x = margem.esquerda + (tick / topo) * larguraPlot

                return (
                    <g key={tick}>
                        <line
                            x1={x}
                            x2={x}
                            y1={margem.topo}
                            y2={baseY}
                            className="grafico-grade"
                        />
                        <text
                            x={x}
                            y={altura - 8}
                            textAnchor="middle"
                            className="grafico-eixo"
                        >
                            {Number.isInteger(tick) ? tick : tick.toFixed(1)}
                        </text>
                    </g>
                )
            })}

            {dados.map((item, indice) => {
                const y = margem.topo + indice * alturaLinha
                const centroY = y + alturaLinha / 2
                const larguraBarra = (item.quantidade / topo) * larguraPlot

                return (
                    <g key={item.nome} className="grafico-barra-linha">
                        <title>
                            {`${item.nome}: ${formatarQuantidade(item.quantidade, unidade)}`}
                        </title>

                        <text
                            x={margem.esquerda - 12}
                            y={centroY + 4}
                            textAnchor="end"
                            className="grafico-rotulo"
                        >
                            {truncarTexto(item.nome, 20)}
                        </text>

                        <rect
                            x={margem.esquerda}
                            y={centroY - 8}
                            width={larguraPlot}
                            height={16}
                            rx="8"
                            className="grafico-trilha"
                        />

                        <rect
                            x={margem.esquerda}
                            y={centroY - 8}
                            width={Math.max(larguraBarra, 0)}
                            height={16}
                            rx="8"
                            fill={cor}
                        />

                        <text
                            x={Math.min(
                                margem.esquerda + larguraBarra + 8,
                                largura - 6
                            )}
                            y={centroY + 4}
                            className="grafico-valor-barra"
                        >
                            {item.quantidade}
                        </text>
                    </g>
                )
            })}
        </svg>
    )
}
