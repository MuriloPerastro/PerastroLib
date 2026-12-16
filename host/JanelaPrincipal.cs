using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace PerastroLib
{
    public sealed class JanelaPrincipal : Form
    {
        private const string Endereco = "http://127.0.0.1:45871/";
        private const int Porta = 45871;

        private readonly WebView2 navegador;
        private ServidorLocal servidor;
        private bool pronto;

        public JanelaPrincipal()
        {
            Text = "PerastroLib";
            Width = 1400;
            Height = 900;
            MinimumSize = new Size(1000, 650);
            StartPosition = FormStartPosition.CenterScreen;

            try
            {
                Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            }
            catch
            {
                // Sem o ícone o aplicativo abre normalmente.
            }

            navegador = new WebView2();
            navegador.Dock = DockStyle.Fill;
            Controls.Add(navegador);

            Load += AoCarregar;
            FormClosing += AoFechar;
        }

        private async void AoCarregar(object remetente, EventArgs argumentos)
        {
            string pastaApp = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "app");
            string indice = Path.Combine(pastaApp, "index.html");

            if (!File.Exists(indice))
            {
                MostrarErro("A pasta do aplicativo não foi encontrada:\n\n" + pastaApp);
                Close();
                return;
            }

            try
            {
                servidor = new ServidorLocal(pastaApp, Porta);
                servidor.Iniciar();
            }
            catch (Exception erro)
            {
                MostrarErro(
                    "Não foi possível iniciar o servidor local do PerastroLib na porta " + Porta + ".\n\n" +
                    "Verifique se outro programa está usando essa porta.\n\n" + erro.Message);
                Close();
                return;
            }

            try
            {
                CoreWebView2Environment ambiente = await CoreWebView2Environment.CreateAsync(
                    null,
                    PastaDeDados(),
                    null);

                await navegador.EnsureCoreWebView2Async(ambiente);

                CoreWebView2 nucleo = navegador.CoreWebView2;
                nucleo.Settings.AreDefaultContextMenusEnabled = false;
                nucleo.Settings.AreDevToolsEnabled = false;
                nucleo.Settings.IsStatusBarEnabled = false;
                nucleo.Settings.IsZoomControlEnabled = false;

                nucleo.NewWindowRequested += AoPedirNovaJanela;
                nucleo.NavigationStarting += AoIniciarNavegacao;
                nucleo.AddHostObjectToScript("perastroDesktop", new PonteDesktop(this));

                pronto = true;
                nucleo.Navigate(Endereco);
            }
            catch (WebView2RuntimeNotFoundException)
            {
                AbrirPaginaDoWebView2();
                Close();
            }
            catch (Exception erro)
            {
                MostrarErro("Não foi possível iniciar o WebView2.\n\n" + erro.Message);
                Close();
            }
        }

        private void AoFechar(object remetente, FormClosingEventArgs argumentos)
        {
            if (servidor != null)
            {
                servidor.Dispose();
                servidor = null;
            }
        }

        private void AoPedirNovaJanela(object remetente, CoreWebView2NewWindowRequestedEventArgs argumentos)
        {
            argumentos.Handled = true;
            AbrirExterno(argumentos.Uri);
        }

        private void AoIniciarNavegacao(object remetente, CoreWebView2NavigationStartingEventArgs argumentos)
        {
            if (!pronto) return;

            if (argumentos.Uri != null &&
                argumentos.Uri.StartsWith(Endereco, StringComparison.OrdinalIgnoreCase))
            {
                return;
            }

            argumentos.Cancel = true;
            AbrirExterno(argumentos.Uri);
        }

        private static void AbrirExterno(string endereco)
        {
            if (string.IsNullOrEmpty(endereco)) return;

            try
            {
                Process.Start(new ProcessStartInfo(endereco) { UseShellExecute = true });
            }
            catch
            {
                // Se não for possível abrir o link, o aplicativo continua funcionando.
            }
        }

        private static string PastaDeDados()
        {
            string pasta = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
                "PerastroLib.exe");

            Directory.CreateDirectory(pasta);
            return pasta;
        }

        private static void MostrarErro(string mensagem)
        {
            MessageBox.Show(mensagem, "PerastroLib", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }

        private static void AbrirPaginaDoWebView2()
        {
            DialogResult resposta = MessageBox.Show(
                "O Microsoft Edge WebView2 Runtime não foi encontrado.\n\n" +
                "Ele já vem instalado no Windows 10 e 11 atualizados, mas pode ser baixado gratuitamente na Microsoft.\n\n" +
                "Deseja abrir a página de download agora?",
                "PerastroLib",
                MessageBoxButtons.YesNo,
                MessageBoxIcon.Warning);

            if (resposta == DialogResult.Yes)
            {
                AbrirExterno("https://go.microsoft.com/fwlink/p/?LinkId=2124703");
            }
        }
    }
}
