using System;
using System.Threading;
using System.Windows.Forms;

namespace PerastroLib
{
    internal static class Program
    {
        [STAThread]
        private static void Main()
        {
            bool primeiraInstancia;

            using (var travamento = new Mutex(true, "PerastroLib.InstanciaUnica", out primeiraInstancia))
            {
                if (!primeiraInstancia)
                {
                    MessageBox.Show(
                        "O PerastroLib já está aberto.",
                        "PerastroLib",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Information);
                    return;
                }

                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);

                try
                {
                    Application.Run(new JanelaPrincipal());
                }
                catch (Exception erro)
                {
                    MessageBox.Show(
                        "Não foi possível abrir o PerastroLib.\n\n" + erro.Message,
                        "PerastroLib",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Error);
                }
            }
        }
    }
}
