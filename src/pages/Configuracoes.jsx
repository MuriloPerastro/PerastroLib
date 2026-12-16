import { useMemo, useRef, useState } from 'react'
import { useBiblioteca } from '../context/BibliotecaContext'
import '../styles/configuracoes.css'
import {
    TAMANHO_MAXIMO_BYTES,
    compactarCapasDosLivros,
    exportarArquivo,
    nomeArquivoBackup,
    prepararLivrosParaBackup,
    serializarBackup,
    validarBackup
} from '../utils/backup'
import { ehDataUrlDeImagem } from '../utils/imagem'

function formatarTamanho(bytes) {
    if (bytes < 1024 * 1024) {
        return `${Math.max(1, Math.round(bytes / 1024))} KB`
    }

    return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
}

function Configuracoes() {
    const {
        config,
        setConfig,
        livros,
        setLivros,
        turmas,
        setTurmas,
        pessoas,
        setPessoas,
        registros,
        categorias,
        restaurarDados
    } = useBiblioteca()

    const [nomeEscola, setNomeEscola] = useState(
        config.nomeEscola || ''
    )

    const [novaTurma, setNovaTurma] = useState('')
    const [editando, setEditando] = useState(null)
    const [nomeEdicao, setNomeEdicao] = useState('')
    const [processandoBackup, setProcessandoBackup] = useState(false)
    const [otimizandoCapas, setOtimizandoCapas] = useState(false)
    const [statusBackup, setStatusBackup] = useState('')
    const campoArquivoRef = useRef(null)

    const resumoArmazenamento = useMemo(() => {
        const capas = livros.filter(livro =>
            ehDataUrlDeImagem(livro.capa)
        ).length

        return {
            capas,
            tamanho: new Blob([JSON.stringify(livros)]).size
        }
    }, [livros])

    async function exportarBackup() {
        if (processandoBackup || otimizandoCapas) return

        setProcessandoBackup(true)
        setStatusBackup('Preparando as capas do backup...')

        try {
            const {
                livros: livrosComCapas,
                capasIncluidas,
                capasComFalha
            } = await prepararLivrosParaBackup(livros, {
                aoProgredir: (feitos, total) =>
                    setStatusBackup(
                        `Otimizando capas ${feitos} de ${total}...`
                    )
            })

            setStatusBackup('Montando o arquivo de backup...')

            const texto = serializarBackup({
                livros: livrosComCapas,
                pessoas,
                registros,
                categorias,
                config,
                turmas
            })

            const tamanho = new Blob([texto]).size

            if (tamanho > TAMANHO_MAXIMO_BYTES) {
                alert(
                    `O backup ficou com ${formatarTamanho(tamanho)} e passou ` +
                    `do limite de ${formatarTamanho(TAMANHO_MAXIMO_BYTES)}. ` +
                    'Use "Otimizar capas do acervo" e tente novamente.'
                )
                return
            }

            setStatusBackup('Abrindo o diálogo para salvar...')

            const resultado = await exportarArquivo(texto, nomeArquivoBackup())

            if (resultado?.cancelado) return

            if (!resultado?.ok) {
                alert(resultado?.erro || 'Não foi possível exportar o backup.')
                return
            }

            const linhas = [
                'Backup exportado com sucesso!',
                '',
                `Capas incluídas: ${capasIncluidas}`,
                `Tamanho do arquivo: ${formatarTamanho(tamanho)}`
            ]

            if (capasComFalha.length > 0) {
                linhas.push(
                    '',
                    'Atenção: não foi possível incluir a capa de:',
                    ...capasComFalha.map(titulo => `- ${titulo}`)
                )
            }

            alert(linhas.join('\n'))
        } catch (erro) {
            console.error(erro)
            alert('Não foi possível exportar o backup.')
        } finally {
            setProcessandoBackup(false)
            setStatusBackup('')
        }
    }

    // Valida primeiro, confirma depois e só então substitui os dados.
    // Antes de gravar, recompacta as capas de backups antigos para que
    // elas não ocupem espaço desnecessário no computador.
    async function processarTextoDoBackup(texto) {
        const resultado = validarBackup(texto)

        if (!resultado.ok) {
            alert(`Backup inválido: ${resultado.erro}\n\nNenhum dado foi alterado.`)
            return
        }

        const { resumo, dados } = resultado

        const confirmar = window.confirm(
            `Importar backup de "${resumo.instituicao}"?\n\n` +
            `Livros: ${resumo.livros}\n` +
            `Pessoas: ${resumo.pessoas}\n` +
            `Registros: ${resumo.registros}\n\n` +
            'ATENÇÃO: todos os dados atuais deste computador serão ' +
            'substituídos pelos dados do backup. Esta ação não pode ser desfeita.'
        )

        if (!confirmar) return

        let dadosParaRestaurar = dados
        let avisoCapas = ''

        try {
            const possuiCapas = dados.livros.some(livro =>
                ehDataUrlDeImagem(livro.capa)
            )

            if (possuiCapas) {
                setStatusBackup('Otimizando as capas do backup...')

                const otimizadas = await compactarCapasDosLivros(
                    dados.livros,
                    {
                        aoProgredir: (feitos, total) =>
                            setStatusBackup(
                                `Otimizando capas ${feitos} de ${total}...`
                            )
                    }
                )

                dadosParaRestaurar = {
                    ...dados,
                    livros: otimizadas.livros
                }

                if (otimizadas.bytesEconomizados > 0) {
                    avisoCapas =
                        `\n\nCapas otimizadas: ${otimizadas.capasOtimizadas}.` +
                        ` Espaço economizado: ${formatarTamanho(
                            otimizadas.bytesEconomizados
                        )}.`
                }
            }

            setStatusBackup('Restaurando os dados...')

            restaurarDados(dadosParaRestaurar)
            setNomeEscola(dadosParaRestaurar.config.nomeEscola)
            alert('Backup restaurado com sucesso!' + avisoCapas)
        } catch (erro) {
            console.error(erro)
            alert(
                'Não foi possível restaurar o backup. ' +
                'Seus dados anteriores foram mantidos.'
            )
        } finally {
            setStatusBackup('')
        }
    }

    async function importarBackup() {
        if (processandoBackup || otimizandoCapas) return

        if (window.perastroDesktop?.importarBackup) {
            setProcessandoBackup(true)

            try {
                const resultado = await window.perastroDesktop.importarBackup()

                if (resultado?.cancelado) return

                if (!resultado?.ok) {
                    alert(resultado?.erro || 'Não foi possível ler o arquivo.')
                    return
                }

                await processarTextoDoBackup(resultado.conteudo)
            } finally {
                setProcessandoBackup(false)
                setStatusBackup('')
            }

            return
        }

        campoArquivoRef.current?.click()
    }

    async function aoEscolherArquivo(evento) {
        const arquivo = evento.target.files?.[0]

        evento.target.value = ''

        if (!arquivo) return

        setProcessandoBackup(true)

        try {
            await processarTextoDoBackup(await arquivo.text())
        } catch (erro) {
            console.error(erro)
            alert('Não foi possível ler o arquivo selecionado.')
        } finally {
            setProcessandoBackup(false)
            setStatusBackup('')
        }
    }

    async function otimizarCapas() {
        if (otimizandoCapas || processandoBackup) return

        const capasEmBase64 = livros.filter(livro =>
            ehDataUrlDeImagem(livro.capa)
        ).length

        if (capasEmBase64 === 0) {
            alert('Nenhuma capa em base64 para otimizar.')
            return
        }

        const confirmar = window.confirm(
            `Otimizar ${capasEmBase64} capa(s)?\n\n` +
            'As imagens serão redimensionadas e comprimidas, mantendo boa ' +
            'qualidade para exibição. O acervo e os próximos backups ficarão menores.'
        )

        if (!confirmar) return

        setOtimizandoCapas(true)
        setStatusBackup('Preparando a otimização das capas...')

        try {
            const resultado = await compactarCapasDosLivros(livros, {
                aoProgredir: (feitos, total) =>
                    setStatusBackup(
                        `Otimizando capas ${feitos} de ${total}...`
                    )
            })

            setLivros(resultado.livros)

            if (resultado.capasOtimizadas === 0) {
                alert('As capas já estão otimizadas.')
            } else {
                alert(
                    `Capas otimizadas: ${resultado.capasOtimizadas}\n` +
                    `Espaço economizado: ${formatarTamanho(
                        resultado.bytesEconomizados
                    )}`
                )
            }
        } catch (erro) {
            console.error(erro)
            alert('Não foi possível otimizar as capas.')
        } finally {
            setOtimizandoCapas(false)
            setStatusBackup('')
        }
    }

    function salvarEscola(evento) {
        evento.preventDefault()

        const nome = nomeEscola.trim()

        if (!nome) return

        setConfig(atual => ({
            ...atual,
            nomeEscola: nome
        }))

        alert('Nome da instituição atualizado!')
    }

    function alterarModoOrganizacao(evento) {
        const novoModo = evento.target.value

        if (!novoModo || novoModo === config.modoOrganizacao) {
            return
        }

        const nomeModo = novoModo === 'cdd'
            ? 'CDD'
            : 'Estante e Seção'

        const confirmar = window.confirm(
            `Deseja realmente mudar a organização para ${nomeModo}?\n\n` +
            'Os dados de localização cadastrados no modo anterior ' +
            'serão apagados de todos os livros.\n\n' +
            'Essa operação não poderá ser desfeita.'
        )

        if (!confirmar) {
            return
        }

        // Remove os campos do modo anterior de todos os livros.
        setLivros(livrosAtuais =>
            livrosAtuais.map(livro => {
                const atualizado = { ...livro }

                if (novoModo === 'cdd') {
                    delete atualizado.estante
                    delete atualizado.secao
                } else {
                    delete atualizado.cdd
                }

                return atualizado
            })
        )

        setConfig(atual => ({
            ...atual,
            modoOrganizacao: novoModo
        }))

        alert(`Modo de organização alterado para ${nomeModo}!`)
    }

    function adicionarTurma(evento) {
        evento.preventDefault()

        const nome = novaTurma.trim()

        if (!nome) return

        if (turmas.some(turma =>
            turma.toLowerCase() === nome.toLowerCase()
        )) {
            alert('Essa turma já está cadastrada.')
            return
        }

        setTurmas(atual => [...atual, nome])
        setNovaTurma('')
    }

    function iniciarEdicao(turma) {
        setEditando(turma)
        setNomeEdicao(turma)
    }

    function salvarEdicao(turmaAntiga) {
        const nome = nomeEdicao.trim()

        if (!nome) {
            alert('Digite o nome da turma.')
            return
        }

        if (nome.toLowerCase() === 'n/d') {
            alert('N/D é uma opção reservada e não pode ser usada como nome de turma.')
            return
        }

        if (
            turmas.some(turma =>
                turma !== turmaAntiga &&
                turma.toLowerCase() === nome.toLowerCase()
            )
        ) {
            alert('Já existe uma turma com esse nome.')
            return
        }

        setTurmas(atual =>
            atual.map(turma =>
                turma === turmaAntiga ? nome : turma
            )
        )

        setPessoas(atual =>
            atual.map(pessoa =>
                pessoa.turma === turmaAntiga
                    ? { ...pessoa, turma: nome }
                    : pessoa
            )
        )

        setEditando(null)
        setNomeEdicao('')

        alert('Turma e cadastros atualizados com sucesso!')
    }

    function removerTurma(turma) {
        const pessoasVinculadas = pessoas.filter(
            pessoa => pessoa.turma === turma
        )

        if (pessoasVinculadas.length > 0) {
            alert(
                `Não é possível remover esta turma ainda.\n\n` +
                `${pessoasVinculadas.length} pessoa(s) ainda estão vinculadas a ela.\n\n` +
                'Altere a turma dessas pessoas para outra opção ou N/D antes de removê-la.'
            )
            return
        }

        const confirmar = window.confirm(
            `Deseja realmente remover a turma "${turma}"?`
        )

        if (!confirmar) return

        setTurmas(atual =>
            atual.filter(item => item !== turma)
        )

        alert('Turma removida com sucesso!')
    }

    return (
        <main className="configuracoes-page">

            <header className="configuracoes-header">
                <div>
                    <h1>Configurações</h1>
                    <p>Personalize sua biblioteca.</p>
                </div>
            </header>

            <section className="configuracoes-card">
                <h2>Instituição</h2>

                <form onSubmit={salvarEscola}>
                    <label htmlFor="nomeEscola">
                        Nome da escola ou biblioteca
                    </label>

                    <div className="configuracoes-form-linha">
                        <input
                            id="nomeEscola"
                            value={nomeEscola}
                            onChange={evento =>
                                setNomeEscola(evento.target.value)
                            }
                            placeholder="Nome da instituição"
                            required
                        />

                        <button type="submit">
                            Salvar nome
                        </button>
                    </div>
                </form>
            </section>

            <section className="configuracoes-card">
                <h2>Organização do acervo</h2>

                <p>
                    Escolha como os livros serão classificados
                    e localizados na biblioteca.
                </p>

                <label htmlFor="modoOrganizacao">
                    Modo de organização
                </label>

                <select
                    id="modoOrganizacao"
                    className="configuracoes-modo-select"
                    value={config.modoOrganizacao || ''}
                    onChange={alterarModoOrganizacao}
                >
                    <option value="cdd">
                        CDD — Classificação Decimal de Dewey
                    </option>

                    <option value="estante">
                        Estante e Seção
                    </option>
                </select>

                <small>
                    Ao trocar o modo, os campos de localização do modo
                    anterior serão apagados dos livros.
                </small>
            </section>

            <section className="configuracoes-card">
                <div className="configuracoes-titulo-turmas">
                    <div>
                        <h2>Gerenciar turmas</h2>
                        <p>
                            Adicione, renomeie ou remova as turmas
                            da instituição.
                        </p>
                    </div>

                    <span>{turmas.length} turmas</span>
                </div>

                <form
                    className="configuracoes-form-linha"
                    onSubmit={adicionarTurma}
                >
                    <input
                        value={novaTurma}
                        onChange={evento =>
                            setNovaTurma(evento.target.value)
                        }
                        placeholder="Ex.: 3º Ano Técnico"
                    />

                    <button type="submit">
                        Adicionar turma
                    </button>
                </form>

                <div className="configuracoes-lista">
                    {turmas.map(turma => (
                        <div
                            className="configuracoes-turma"
                            key={turma}
                        >
                            {editando === turma ? (
                                <>
                                    <input
                                        value={nomeEdicao}
                                        onChange={evento =>
                                            setNomeEdicao(evento.target.value)
                                        }
                                        autoFocus
                                    />

                                    <div className="configuracoes-acoes">
                                        <button
                                            type="button"
                                            onClick={() => salvarEdicao(turma)}
                                        >
                                            Salvar
                                        </button>

                                        <button
                                            type="button"
                                            className="botao-cancelar"
                                            onClick={() => setEditando(null)}
                                        >
                                            Cancelar
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <span>{turma}</span>

                                    <div className="configuracoes-acoes">
                                        <button
                                            type="button"
                                            className="botao-editar"
                                            onClick={() => iniciarEdicao(turma)}
                                        >
                                            Editar
                                        </button>

                                        <button
                                            type="button"
                                            className="botao-remover"
                                            onClick={() => removerTurma(turma)}
                                        >
                                            Remover
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}

                    {turmas.length === 0 && (
                        <p className="configuracoes-vazio">
                            Nenhuma turma cadastrada.
                        </p>
                    )}
                </div>
            </section>

            <section className="configuracoes-card">
                <h2>Backup e restauração</h2>

                <p>
                    <strong>Exportar</strong> cria uma cópia de segurança
                    de todos os dados da biblioteca: livros, pessoas,
                    registros, categorias, turmas e configurações.
                    As capas dos livros também são incluídas no arquivo.
                </p>

                <p>
                    <strong>Importar</strong> restaura os dados a partir
                    de um backup. A importação substitui os dados atuais
                    deste computador.
                </p>

                <p>
                    O arquivo JSON pode ser levado para outro computador
                    com o PerastroLib instalado. Guarde-o em local seguro:
                    ele contém dados pessoais dos leitores.
                </p>

                <p className="configuracoes-armazenamento">
                    <strong>Armazenamento atual:</strong>{' '}
                    {resumoArmazenamento.capas} capa(s) salvas em base64,
                    ocupando aproximadamente{' '}
                    {formatarTamanho(resumoArmazenamento.tamanho)} no acervo.
                    {' '}Capas antigas podem ser recompactadas para liberar espaço.
                </p>

                <div className="configuracoes-backup-acoes">
                    <button
                        type="button"
                        onClick={exportarBackup}
                        disabled={processandoBackup || otimizandoCapas}
                    >
                        {processandoBackup
                            ? 'Preparando backup...'
                            : 'Exportar backup'}
                    </button>

                    <button
                        type="button"
                        onClick={importarBackup}
                        disabled={processandoBackup || otimizandoCapas}
                    >
                        Importar backup
                    </button>

                    <button
                        type="button"
                        className="botao-editar"
                        onClick={otimizarCapas}
                        disabled={processandoBackup || otimizandoCapas}
                    >
                        {otimizandoCapas
                            ? 'Otimizando capas...'
                            : 'Otimizar capas do acervo'}
                    </button>

                    <input
                        ref={campoArquivoRef}
                        type="file"
                        accept=".json,application/json"
                        onChange={aoEscolherArquivo}
                        hidden
                    />
                </div>

                {statusBackup && (
                    <p className="configuracoes-status" role="status">
                        {statusBackup}
                    </p>
                )}
            </section>
        </main>
    )
}

export default Configuracoes