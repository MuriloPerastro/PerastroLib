using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Threading.Tasks;

namespace PerastroLib
{
    // Servidor HTTP mínimo, limitado a 127.0.0.1, que entrega os arquivos da
    // pasta "app". A porta é fixa (45871) para que a origem do localStorage
    // continue a mesma entre atualizações e entre o host antigo e o novo.
    public sealed class ServidorLocal : IDisposable
    {
        private static readonly Dictionary<string, string> Tipos =
            new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
            {
                { ".html", "text/html; charset=utf-8" },
                { ".htm", "text/html; charset=utf-8" },
                { ".js", "text/javascript; charset=utf-8" },
                { ".mjs", "text/javascript; charset=utf-8" },
                { ".css", "text/css; charset=utf-8" },
                { ".json", "application/json; charset=utf-8" },
                { ".map", "application/json; charset=utf-8" },
                { ".png", "image/png" },
                { ".jpg", "image/jpeg" },
                { ".jpeg", "image/jpeg" },
                { ".gif", "image/gif" },
                { ".svg", "image/svg+xml" },
                { ".webp", "image/webp" },
                { ".ico", "image/x-icon" },
                { ".woff", "font/woff" },
                { ".woff2", "font/woff2" },
                { ".ttf", "font/ttf" },
                { ".txt", "text/plain; charset=utf-8" }
            };

        private readonly string raiz;
        private readonly int porta;
        private TcpListener ouvinte;
        private CancellationTokenSource cancelamento;
        private bool parado;

        public ServidorLocal(string raiz, int porta)
        {
            this.raiz = Path.GetFullPath(raiz);
            this.porta = porta;
        }

        public void Iniciar()
        {
            ouvinte = new TcpListener(IPAddress.Loopback, porta);
            ouvinte.Start();

            cancelamento = new CancellationTokenSource();
            CancellationToken token = cancelamento.Token;

            Task.Run(() => AtenderConexoes(token));
        }

        private async Task AtenderConexoes(CancellationToken token)
        {
            while (!token.IsCancellationRequested)
            {
                TcpClient cliente;

                try
                {
                    cliente = await ouvinte.AcceptTcpClientAsync();
                }
                catch (ObjectDisposedException)
                {
                    return;
                }
                catch (SocketException)
                {
                    return;
                }

                ThreadPool.QueueUserWorkItem(
                    estado => AtenderCliente((TcpClient)estado),
                    cliente);
            }
        }

        private void AtenderCliente(TcpClient cliente)
        {
            try
            {
                using (cliente)
                {
                    cliente.ReceiveTimeout = 10000;
                    cliente.SendTimeout = 10000;

                    using (NetworkStream fluxo = cliente.GetStream())
                    using (var leitor = new StreamReader(fluxo, Encoding.ASCII, false, 8192, true))
                    {
                        string requisicao = leitor.ReadLine();

                        if (string.IsNullOrEmpty(requisicao))
                        {
                            return;
                        }

                        string linha;

                        do
                        {
                            linha = leitor.ReadLine();
                        }
                        while (!string.IsNullOrEmpty(linha));

                        AtenderRequisicao(fluxo, requisicao);
                    }
                }
            }
            catch
            {
                // Uma conexão interrompida pelo navegador não deve derrubar o servidor.
            }
        }

        private void AtenderRequisicao(NetworkStream fluxo, string requisicao)
        {
            string[] partes = requisicao.Split(' ');

            if (partes.Length < 2)
            {
                Responder(fluxo, 400, "text/plain; charset=utf-8",
                    Encoding.UTF8.GetBytes("Requisição inválida."), false);
                return;
            }

            string metodo = partes[0].ToUpperInvariant();
            bool somenteCabecalho = metodo == "HEAD";

            if (metodo != "GET" && metodo != "HEAD")
            {
                Responder(fluxo, 405, "text/plain; charset=utf-8",
                    Encoding.UTF8.GetBytes("Método não permitido."), false);
                return;
            }

            string alvo = partes[1];

            try
            {
                int consulta = alvo.IndexOfAny(new[] { '?', '#' });

                if (consulta >= 0)
                {
                    alvo = alvo.Substring(0, consulta);
                }

                alvo = Uri.UnescapeDataString(alvo);

                if (string.IsNullOrEmpty(alvo) || alvo == "/")
                {
                    alvo = "/index.html";
                }

                string relativo = alvo.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
                string completo = Path.GetFullPath(Path.Combine(raiz, relativo));
                string raizComSeparador = raiz.EndsWith(Path.DirectorySeparatorChar.ToString())
                    ? raiz
                    : raiz + Path.DirectorySeparatorChar;

                bool dentroDaRaiz = completo.StartsWith(raizComSeparador, StringComparison.OrdinalIgnoreCase);

                if (!dentroDaRaiz || !File.Exists(completo))
                {
                    Responder(fluxo, 404, "text/plain; charset=utf-8",
                        Encoding.UTF8.GetBytes("Arquivo não encontrado."), somenteCabecalho);
                    return;
                }

                byte[] conteudo = File.ReadAllBytes(completo);
                Responder(fluxo, 200, TipoDoArquivo(completo), conteudo, somenteCabecalho);
            }
            catch
            {
                Responder(fluxo, 400, "text/plain; charset=utf-8",
                    Encoding.UTF8.GetBytes("Requisição inválida."), somenteCabecalho);
            }
        }

        private static string TipoDoArquivo(string caminho)
        {
            string tipo;

            if (Tipos.TryGetValue(Path.GetExtension(caminho), out tipo))
            {
                return tipo;
            }

            return "application/octet-stream";
        }

        private static void Responder(
            NetworkStream fluxo,
            int codigo,
            string tipo,
            byte[] corpo,
            bool somenteCabecalho)
        {
            string motivo;

            switch (codigo)
            {
                case 200:
                    motivo = "OK";
                    break;
                case 404:
                    motivo = "Not Found";
                    break;
                case 405:
                    motivo = "Method Not Allowed";
                    break;
                default:
                    motivo = "Bad Request";
                    break;
            }

            var cabecalho = new StringBuilder();
            cabecalho.Append("HTTP/1.1 ").Append(codigo).Append(' ').Append(motivo).Append("\r\n");
            cabecalho.Append("Content-Type: ").Append(tipo).Append("\r\n");
            cabecalho.Append("Content-Length: ").Append(corpo.Length).Append("\r\n");
            cabecalho.Append("Cache-Control: no-store, no-cache, must-revalidate\r\n");
            cabecalho.Append("X-Content-Type-Options: nosniff\r\n");
            cabecalho.Append("Connection: close\r\n\r\n");

            byte[] bytesCabecalho = Encoding.ASCII.GetBytes(cabecalho.ToString());
            fluxo.Write(bytesCabecalho, 0, bytesCabecalho.Length);

            if (!somenteCabecalho && corpo.Length > 0)
            {
                fluxo.Write(corpo, 0, corpo.Length);
            }

            fluxo.Flush();
        }

        public void Dispose()
        {
            if (parado) return;
            parado = true;

            if (cancelamento != null)
            {
                cancelamento.Cancel();
            }

            if (ouvinte != null)
            {
                try
                {
                    ouvinte.Stop();
                }
                catch
                {
                    // O listener já pode estar encerrado.
                }
            }

            if (cancelamento != null)
            {
                cancelamento.Dispose();
            }
        }
    }
}
