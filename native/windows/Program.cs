using System;
using System.IO;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal sealed partial class Mizan : Form {
    static readonly Uri Home = new Uri("https://mizan-server.enzonic.dev/");
    readonly WebView2 browser = new WebView2 { Dock = DockStyle.Fill };
    static bool Trusted(string value) => Uri.TryCreate(value, UriKind.Absolute, out var u)
        && u.Scheme == Home.Scheme && u.Host == Home.Host && u.Port == Home.Port;

    [STAThread]
    static void Main() {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new Mizan());
    }
    Mizan() {
        Text = "میزان";
        Icon = System.Drawing.Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition = FormStartPosition.CenterScreen;
        AutoScaleDimensions = new SizeF(96, 96);
        AutoScaleMode = AutoScaleMode.Dpi;
        Size = new Size(1080, 800);
        MinimumSize = new Size(380, 520);
        BackColor = Color.FromArgb(5, 7, 13);
        browser.DefaultBackgroundColor = BackColor;
        Controls.Add(browser);
        SetupChrome();
        if (Array.IndexOf(Environment.GetCommandLineArgs(), "--check-window") >= 0)
            Shown += (s,e) => BeginInvoke((Action)CheckWindow);
        else Shown += Start;
    }
    async void Start(object sender, EventArgs args) {
        try {
            var profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Mizan", "WebProfile");
            var env = await CoreWebView2Environment.CreateAsync(null, profile);
            await browser.EnsureCoreWebView2Async(env);
            var view = browser.CoreWebView2;
            browser.ZoomFactor = 1.0;
            browser.KeyDown += (s,e) => {
                if (e.Control && e.Alt && e.KeyCode == Keys.T) {
                    Reveal(); e.Handled = true;
                }
            };
            view.Settings.AreDevToolsEnabled = false;
            view.Settings.IsWebMessageEnabled = false;
            view.Settings.UserAgent += " MizanShell/1.0";
            view.NavigationStarting += (s,e) => { if (!Trusted(e.Uri)) e.Cancel = true; };
            view.NewWindowRequested += (s,e) => { e.Handled = true; if (Trusted(e.Uri)) view.Navigate(e.Uri); };
            view.NavigationCompleted += (s,e) => {
                if (e.IsSuccess) { ReadTheme(); return; }
                if (e.WebErrorStatus == CoreWebView2WebErrorStatus.OperationCanceled) return;
                BeginInvoke((Action)(() => {
                    if (MessageBox.Show("اتصال برقرار نشد. برای اولین اجرا اینترنت را روشن کنید.",Text,
                        MessageBoxButtons.RetryCancel, MessageBoxIcon.Warning) == DialogResult.Retry) view.Navigate(Home.AbsoluteUri);
                    else Close();
                }));
            };
            view.Navigate(Home.AbsoluteUri);
        } catch (Exception ex) {
            MessageBox.Show("اجرای میزان ممکن نشد. نصب Microsoft Edge WebView2 Runtime را بررسی کنید.\n"+ex.Message,Text);
            Close();
        }
    }
}
