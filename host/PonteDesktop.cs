using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Windows.Forms;

namespace PerastroLib
{
    // Objeto exposto ao JavaScript como window.chrome.webview.hostObjects.perastroDesktop.
    // Cada método devolve uma string JSON, que o front-end converte em objeto.
    [ComVisible(true)]
    [ClassInterface(ClassInterfaceType.AutoDual)]
    public sealed class PonteDesktop
    {
        private const long LimiteBackup = 512L * 1024 * 1024;

        private readonly JanelaPrincipal janela;

        public PonteDesktop(JanelaPrincipal janela)
        {
            this.janela = janela;
        }

        public string exportarBackup(string conteudo, string nomeSugerido)
        {
            return NaInterface(() => Exportar(conteudo, nomeSugerido));
        }

        public string importarBackup()
        {
            return NaInterface(Importar);
        }

        private T NaInterface<T>(Func<T> acao)
        {
            if (janela == null || janela.IsDisposed)
            {
                return default(T);
            }

            if (janela.InvokeRequired)
            {
                return (T)janela.Invoke(acao);
            }

            return acao();
        }

        private string Exportar(string conteudo, string nomeSugerido)
        {
            try
            {
                if (string.IsNullOrEmpty(conteudo))
                {
                    return Falha("Não há dados para exportar.");
                }

                string nome = NomeSeguro(nomeSugerido);
                string documentos = Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments);
                string sugestao = string.IsNullOrEmpty(documentos)
                    ? nome
                    : Path.Combine(documentos, nome);

                using (var dialogo = new SaveFileDialog())
                {
                    dialogo.Title = "Exportar backup do PerastroLib";
                    dialogo.Filter = "Backup do PerastroLib (JSON)|*.json|Todos os arquivos (*.*)|*.*";
                    dialogo.DefaultExt = "json";
                    dialogo.AddExtension = true;
                    dialogo.OverwritePrompt = true;
                    dialogo.FileName = sugestao;

                    if (dialogo.ShowDialog(janela) != DialogResult.OK)
                    {
                        return Cancelado();
                    }

                    string caminho = dialogo.FileName;
                    File.WriteAllText(caminho, conteudo, new UTF8Encoding(false));

                    return "{\"ok\":true,\"caminho\":" + Codificar(caminho) + "}";
                }
            }
            catch (Exception erro)
            {
                return Falha("Não foi possível salvar o arquivo. " + erro.Message);
            }
        }

        private string Importar()
        {
            try
            {
                using (var dialogo = new OpenFileDialog())
                {
                    dialogo.Title = "Importar backup do PerastroLib";
                    dialogo.Filter = "Backup do PerastroLib (JSON)|*.json|Todos os arquivos (*.*)|*.*";
                    dialogo.CheckFileExists = true;
                    dialogo.Multiselect = false;

                    if (dialogo.ShowDialog(janela) != DialogResult.OK)
                    {
                        return Cancelado();
                    }

                    string caminho = dialogo.FileName;
                    var informacoes = new FileInfo(caminho);

                    if (!informacoes.Exists)
                    {
                        return Falha("O arquivo selecionado não existe.");
                    }

                    if (informacoes.Length > LimiteBackup)
                    {
                        return Falha("O arquivo é grande demais para ser um backup do PerastroLib.");
                    }

                    string conteudo = File.ReadAllText(caminho, Encoding.UTF8);

                    return "{\"ok\":true,\"conteudo\":" + Codificar(conteudo) +
                           ",\"nomeArquivo\":" + Codificar(informacoes.Name) + "}";
                }
            }
            catch (Exception erro)
            {
                return Falha("Não foi possível ler o arquivo. " + erro.Message);
            }
        }

        private static string NomeSeguro(string sugerido)
        {
            const string padrao = "PerastroLib_Backup.json";

            if (string.IsNullOrWhiteSpace(sugerido))
            {
                return padrao;
            }

            try
            {
                string nome = Path.GetFileName(sugerido.Trim());
                return string.IsNullOrEmpty(nome) ? padrao : nome;
            }
            catch
            {
                return padrao;
            }
        }

        private static string Falha(string mensagem)
        {
            return "{\"ok\":false,\"erro\":" + Codificar(mensagem) + "}";
        }

        private static string Cancelado()
        {
            return "{\"ok\":false,\"cancelado\":true}";
        }

        private static string Codificar(string valor)
        {
            if (valor == null)
            {
                return "null";
            }

            var construtor = new StringBuilder(valor.Length + 16);
            construtor.Append('"');

            for (int i = 0; i < valor.Length; i++)
            {
                char caractere = valor[i];

                switch (caractere)
                {
                    case '"':
                        construtor.Append("\\\"");
                        break;
                    case '\\':
                        construtor.Append("\\\\");
                        break;
                    case '\b':
                        construtor.Append("\\b");
                        break;
                    case '\f':
                        construtor.Append("\\f");
                        break;
                    case '\n':
                        construtor.Append("\\n");
                        break;
                    case '\r':
                        construtor.Append("\\r");
                        break;
                    case '\t':
                        construtor.Append("\\t");
                        break;
                    default:
                        if (caractere < ' ')
                        {
                            construtor.Append("\\u");
                            construtor.Append(((int)caractere).ToString("x4"));
                        }
                        else
                        {
                            construtor.Append(caractere);
                        }

                        break;
                }
            }

            construtor.Append('"');
            return construtor.ToString();
        }
    }
}
