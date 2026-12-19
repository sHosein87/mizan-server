using System;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Win32;
using System.Threading;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;

internal sealed partial class Mizan {
    const string UserPrefs = @"Software\Mizan\Desktop";
    const string RunPath = @"Software\Microsoft\Windows\CurrentVersion\Run";
    const string StartName = "MizanDesktop";
    const string EventName = @"Local\Mizan.Desktop.Show.1";
    readonly bool quietStart = Array.IndexOf(Environment.GetCommandLineArgs(),"--tray") >= 0;
    readonly System.Windows.Forms.Timer pulse = new System.Windows.Forms.Timer { Interval=25000 };
    NotifyIcon tray;
    ContextMenuStrip trayMenu;
    RegisteredWaitHandle showWait;
    bool exiting, deciding, checking, webReady, testMode;
    string behavior="ask";
    static string LaunchCommand => "\"" + Application.ExecutablePath + "\" --tray";

    static bool AutoStart() {
        using (var key=Registry.CurrentUser.OpenSubKey(RunPath))
            return string.Equals(key?.GetValue(StartName) as string,LaunchCommand,StringComparison.OrdinalIgnoreCase);
    }
    static void SetStartup(bool on) {
        using (var key=Registry.CurrentUser.CreateSubKey(RunPath)) {
            if (on) key.SetValue(StartName,LaunchCommand);
            else key.DeleteValue(StartName,false);
        }
    }
    void InitTray(EventWaitHandle signal) {
        if (!testMode) {
            try {
                using (var prefs=Registry.CurrentUser.OpenSubKey(UserPrefs))
                    behavior=prefs?.GetValue("OnClose") as string ?? "ask";
            } catch { behavior="ask"; }
        }
        trayMenu=new ContextMenuStrip { RightToLeft=RightToLeft.Yes };
        trayMenu.Items.Add("باز کردن میزان",null,(s,e)=>RestoreApp());
        trayMenu.Items.Add("تنظیمات اجرای برنامه",null,(s,e)=>{RestoreApp(); Options(false);});
        trayMenu.Items.Add("آزمایش اعلان",null,(s,e)=>Alert("اعلان آزمایشی میزان"));
        trayMenu.Items.Add(new ToolStripSeparator());
        trayMenu.Items.Add("خروج کامل",null,(s,e)=>Quit());
        tray=new NotifyIcon { Text="میزان",Icon=Icon ?? SystemIcons.Application, ContextMenuStrip=trayMenu,Visible=true };
        tray.MouseClick+=(s,e)=>{if(e.Button==MouseButtons.Left) RestoreApp();};
        tray.BalloonTipClicked+=(s,e)=>RestoreApp();
        pulse.Tick+=(s,e)=>TickReminders();
        FormClosing+=(s,e)=>{
            if(testMode || exiting || e.CloseReason!=CloseReason.UserClosing) return;
            if(behavior=="exit") {exiting=true;return;}
            e.Cancel=true;
            if(deciding) return;
            if(behavior=="tray") Park();
            else BeginInvoke((Action)(()=>Options(true)));
        };
        Shown+=(s,e)=>{
            if(signal!=null) showWait=ThreadPool.RegisterWaitForSingleObject(signal,(state,timedOut)=>{
                try { if(!IsDisposed) BeginInvoke((Action)RestoreApp); } catch(InvalidOperationException) {}
            },null,Timeout.Infinite,false);
            if(quietStart) Park();
            pulse.Start();
        };
        FormClosed+=(s,e)=>{
            showWait?.Unregister(null);
            pulse.Dispose();
            tray.Visible=false;tray.Dispose();trayMenu.Dispose();
        };
    }
    void Park() { Hide(); hoverTimer.Stop(); slideTimer.Stop(); open=false; bar.Hide(); LayoutChrome(); }
    void RestoreApp() {
        if(exiting || IsDisposed) return;
        Show();
        if(WindowState==FormWindowState.Minimized) WindowState=FormWindowState.Normal;
        Activate(); hoverTimer.Start(); Reveal();
    }
    void Quit() { exiting=true; Close(); }
    void Alert(string text) {
        if(tray!=null && !exiting) tray.ShowBalloonTip(7000,"میزان",text,ToolTipIcon.Info);
    }
    void ReceiveDesktop(object sender, CoreWebView2WebMessageReceivedEventArgs e) {
        if(!Trusted(e.Source) || !webReady || exiting) return;
        string data;
        try { data=e.TryGetWebMessageAsString(); } catch(ArgumentException) { return; }
        if(data=="mizan:options" && Visible && ContainsFocus) BeginInvoke((Action)(()=>Options(false)));
        if(data!=null && data.StartsWith("mizan:notice:",StringComparison.Ordinal) && data.Length>13 && data.Length<250)
            Alert(data.Substring(13));
    }
    async void TickReminders() {
        if(!webReady || checking || exiting || (Visible && WindowState!=FormWindowState.Minimized)) return;
        checking=true;
        try { await browser.CoreWebView2.ExecuteScriptAsync("window.M?.desktopTick?.(); void 0"); }
        catch(Exception ex) { System.Diagnostics.Debug.WriteLine(ex.Message); }
        finally { checking=false; }
    }
    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int value, int size);
    /** Dark title bar so the dialog matches the app (attribute 20, or 19 on early Windows 10 builds). */
    static void DarkTitle(Form form) {
        try { int on=1; if(DwmSetWindowAttribute(form.Handle,20,ref on,4)!=0) DwmSetWindowAttribute(form.Handle,19,ref on,4); } catch { }
    }
    /** Owner-drawn list so the drop-down uses the dialog's dark colours instead of the system white. */
    static void DarkCombo(ComboBox box) {
        var back=Color.FromArgb(39,51,70);
        box.DrawMode=DrawMode.OwnerDrawFixed; box.ItemHeight=26; box.FlatStyle=FlatStyle.Flat;
        box.BackColor=back; box.ForeColor=Color.White;
        box.DrawItem+=(s,e)=>{
            if(e.Index<0) return;
            bool selected=(e.State&DrawItemState.Selected)!=0;
            using(var brush=new SolidBrush(selected?Color.FromArgb(25,94,126):back)) e.Graphics.FillRectangle(brush,e.Bounds);
            TextRenderer.DrawText(e.Graphics,box.Items[e.Index].ToString(),e.Font,e.Bounds,Color.White,
                TextFormatFlags.VerticalCenter|TextFormatFlags.Right|TextFormatFlags.RightToLeft);
        };
    }
    void Options(bool closing) {
        if(deciding || exiting || IsDisposed) return;
        deciding=true;
        try {
            using(var dlg=new Form {
                Text=closing?"بستن میزان":"تنظیمات اجرای میزان", Font=new Font("Segoe UI",10),
                FormBorderStyle=FormBorderStyle.FixedDialog, MaximizeBox=false,MinimizeBox=false,
                ShowInTaskbar=false, RightToLeft=RightToLeft.Yes,RightToLeftLayout=true,
                StartPosition=FormStartPosition.CenterParent,AutoScaleMode=AutoScaleMode.Dpi,
                AutoScaleDimensions=new SizeF(96,96),ClientSize=new Size(448,268),
                BackColor=Color.FromArgb(18,26,41),ForeColor=Color.WhiteSmoke
            }) {
                var title=new Label {Text=closing?"بعد از بستن پنجره چه اتفاقی بیفتد؟":"رفتار دکمهٔ بستن پنجره",AutoSize=false};
                title.SetBounds(18,12,410,30);
                var hint=new Label { Text="در پس‌زمینه، میزان کنار ساعت می‌ماند و یادآورها فعال‌اند. با خروج کامل، یادآورها تا اجرای بعدی متوقف می‌شوند.",ForeColor=Color.LightSteelBlue };
                hint.SetBounds(18,46,412,62);
                var remember=new CheckBox {Text="انتخابم را به خاطر بسپار",AutoSize=true,Visible=closing,Location=new Point(18,113)};
                var mode=new ComboBox {DropDownStyle=ComboBoxStyle.DropDownList,Visible=!closing};
                DarkCombo(mode);
                mode.Items.AddRange(new object[]{"هر بار بپرس","ماندن در پس‌زمینه","خروج کامل"});
                mode.SelectedIndex=behavior=="tray"?1:behavior=="exit"?2:0;
                mode.SetBounds(18,108,410,32);
                var startup=new CheckBox { Text="اجرای خودکار کنار ساعت پس از ورود به ویندوز",AutoSize=true,Location=new Point(18,158) };
                try { startup.Checked=AutoStart(); } catch { startup.Enabled=false; }
                bool previous=startup.Checked;
                dlg.HandleCreated+=(s,e)=>DarkTitle(dlg);
                dlg.Controls.AddRange(new Control[]{title,hint,remember,mode,startup});
                Func<string,int,int,DialogResult,Button> button=(label,x,w,result)=>{
                    var b=new Button {Text=label,DialogResult=result,FlatStyle=FlatStyle.Flat,
                      BackColor=result==DialogResult.Yes?Color.FromArgb(25,94,126):Color.FromArgb(39,51,70),ForeColor=Color.White};
                    b.FlatAppearance.BorderSize=0;
                    b.SetBounds(x,207,w,42);dlg.Controls.Add(b);return b;
                };
                var yes=button(closing?"ماندن کنار ساعت":"ذخیره",18,176,DialogResult.Yes);
                if(closing) button("خروج کامل",202,124,DialogResult.No);
                dlg.CancelButton=button("لغو",334,96,DialogResult.Cancel);
                dlg.AcceptButton=yes;
                var choice=dlg.ShowDialog(this);
                if(choice!=DialogResult.Yes && choice!=DialogResult.No) return;
                if(previous!=startup.Checked) SetStartup(startup.Checked);
                if(!closing || remember.Checked) {
                    var value=closing?(choice==DialogResult.Yes?"tray":"exit"):new[]{"ask","tray","exit"}[mode.SelectedIndex];
                    using(var prefs=Registry.CurrentUser.CreateSubKey(UserPrefs)) prefs.SetValue("OnClose",value);
                    behavior=value;
                }
                if(closing) { if(choice==DialogResult.Yes) Park(); else Quit(); }
            }
        } catch(Exception ex) {
            MessageBox.Show(this,"ذخیرهٔ تنظیمات ممکن نشد.\n"+ex.Message,Text);
        } finally { deciding=false; }
    }
}
