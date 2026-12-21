using System;
using System.Drawing;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
using System.Windows.Forms;
using Microsoft.Win32;
using System.Threading;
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
    bool popupOnReminder=true, openNotices, presenting, noticeShown;
    int noticePage;
    readonly Queue<string> notices=new Queue<string>();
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
                using (var prefs=Registry.CurrentUser.OpenSubKey(UserPrefs)) {
                    behavior=prefs?.GetValue("OnClose") as string ?? "ask";
                    if(behavior!="tray" && behavior!="exit") behavior="ask";
                    popupOnReminder=!Equals(prefs?.GetValue("PopupOnReminder"),0);
                }
            } catch { behavior="ask"; }
        }
        trayMenu=new ContextMenuStrip { RightToLeft=RightToLeft.Yes };
        trayMenu.ShowImageMargin=false;
        trayMenu.Opening+=(s,e)=>StyleTrayMenu();
        trayMenu.Items.Add("باز کردن میزان",null,(s,e)=>RestoreApp());
        trayMenu.Items.Add("تنظیمات اجرای برنامه",null,(s,e)=>{RestoreApp(); Options(false);});
        trayMenu.Items.Add("آزمایش اعلان",null,(s,e)=>Alert("اعلان آزمایشی میزان"));
        trayMenu.Items.Add(new ToolStripSeparator());
        trayMenu.Items.Add("خروج کامل",null,(s,e)=>Quit());
        tray=new NotifyIcon { Text="میزان",Icon=Icon ?? SystemIcons.Application, ContextMenuStrip=trayMenu,Visible=true };
        tray.MouseClick+=(s,e)=>{if(e.Button==MouseButtons.Left) RestoreApp();};
        tray.BalloonTipClicked+=(s,e)=>{openNotices=true; RestoreApp(); PresentNotices();};
        pulse.Tick+=(s,e)=>{TickReminders(); PresentNotices();};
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
    void Park() { openNotices=false; Hide(); hoverTimer.Stop(); slideTimer.Stop(); open=false; bar.Hide(); LayoutChrome(); }
    void RestoreApp() {
        if(exiting || IsDisposed) return;
        Show();
        if(WindowState==FormWindowState.Minimized) WindowState=FormWindowState.Normal;
        Activate(); hoverTimer.Start(); Reveal();
        if(notices.Count>0) {openNotices=true; open=false; slideTimer.Stop(); bar.Hide(); LayoutChrome(); PresentNotices();}
    }
    void Quit() { exiting=true; Close(); }
    void Alert(string text) {
        if(tray==null || exiting || string.IsNullOrWhiteSpace(text)) return;
        if(!notices.Contains(text)) {
            if(notices.Count>=12) {
                // Preserve pending interactive prompts and show overflow via the tray.
                tray.ShowBalloonTip(7000,"میزان",text,ToolTipIcon.Info);
                return;
            }
            notices.Enqueue(text);
        }
        if(popupOnReminder && !deciding) {
            openNotices=true;
            RestoreForNotice();
            PresentNotices();
            if(!webReady) tray.ShowBalloonTip(7000,"میزان",text,ToolTipIcon.Info);
        } else tray.ShowBalloonTip(7000,"میزان",text,ToolTipIcon.Info);
    }
    void ResetNoticePage() {
        noticePage++;
        noticeShown=false;
    }
    // Restore only hidden/minimized windows to the monitor's working area.
    void RestoreForNotice() {
        if(!Visible || WindowState==FormWindowState.Minimized) {
            var screen=Screen.FromHandle(Handle);
            WindowState=FormWindowState.Normal;
            var work=screen.WorkingArea;
            Size=new Size(Math.Min(Width,work.Width),Math.Min(Height,work.Height));
            Location=new Point(work.Left+(work.Width-Width)/2,work.Top+(work.Height-Height)/2);
            Show();
            // The overlay caption must not cover the reminder's top bar.
            open=false; slideTimer.Stop(); bar.Hide(); LayoutChrome();
            hoverTimer.Start();
        }
        BringToFront(); Activate();
    }
    static string JsString(string text) {
        var sb=new StringBuilder("\"");
        foreach(char c in text) sb.Append("\\u").Append(((int)c).ToString("x4"));
        return sb.Append('\"').ToString();
    }
    static string PrayerId(string text) {
        string[] names={"صبح","ظهر","عصر","مغرب","عشا"};
        string[] keys={"fajr","dhuhr","asr","maghrib","isha"};
        for(int i=0;i<names.Length;i++)
            if(text.Contains("اذان "+names[i]) || text.Contains("نماز "+names[i])) return "p_"+keys[i];
        return "";
    }
    async void PresentNotices() {
        if(exiting || deciding || presenting || noticeShown || !openNotices || notices.Count==0 || !webReady || !Trusted(browser.Source?.AbsoluteUri)) return;
        presenting=true;
        var text=notices.Peek();
        var generation=noticePage;
        try {
            if(!Visible || WindowState==FormWindowState.Minimized) RestoreForNotice();
            string script="(()=>{const m=window.M;if(!m?.state?.config||!m.bar||!m.esc||document.getElementById('remindbar')||document.getElementById('desktop-remindbar'))return false;"
                +"const text="+JsString(text)+",id="+JsString(PrayerId(text))+";"
                +"m.bar('desktop-remindbar','🔔 <b>'+m.esc(text)+'</b>',[['go','ثبت می‌کنم','primary'],['later','بعداً']]).then(k=>{"
                +"try{if(k==='go'&&id!==''&&m.ui){m.ui.date=null;m.go('today');m.focusItem?.(id);}else if(k==='go'&&m.ui){m.ui.date=null;m.go('today');}}"
                +"finally{window.chrome.webview.postMessage('mizan:notice-dismissed');}});return true;})()";
            var result=await browser.CoreWebView2.ExecuteScriptAsync(script);
            if(generation==noticePage && !exiting) {
                noticeShown=result=="true";
                if(!ContainsFocus && noticeShown) tray.ShowBalloonTip(7000,"میزان",text,ToolTipIcon.Info);
            }
        } catch(Exception ex) {
            System.Diagnostics.Debug.WriteLine(ex.Message);
            if(!exiting) tray.ShowBalloonTip(7000,"میزان",text,ToolTipIcon.Info);
        } finally { presenting=false; }
    }
    void ReceiveDesktop(object sender, CoreWebView2WebMessageReceivedEventArgs e) {
        if(!Trusted(e.Source) || !webReady || exiting) return;
        string data;
        try { data=e.TryGetWebMessageAsString(); } catch(ArgumentException) { return; }
        if(data=="mizan:notice-dismissed" && noticeShown) {
            noticeShown=false;
            if(notices.Count>0) notices.Dequeue();
            if(notices.Count==0) openNotices=false;
            PresentNotices();
            return;
        }
        if(data=="mizan:options" && Visible && ContainsFocus) BeginInvoke((Action)(()=>Options(false)));
        if(data!=null && data.StartsWith("mizan:notice:",StringComparison.Ordinal) && data.Length>13 && data.Length<250)
            Alert(data.Substring(13));
    }
    async void TickReminders() {
        if(!webReady || checking || exiting || (Visible && ContainsFocus && WindowState!=FormWindowState.Minimized)) return;
        checking=true;
        try { await browser.CoreWebView2.ExecuteScriptAsync("window.M?.desktopTick?.(); void 0"); }
        catch(Exception ex) { System.Diagnostics.Debug.WriteLine(ex.Message); }
        finally { checking=false; }
    }
    [DllImport("dwmapi.dll")]
    static extern int DwmSetWindowAttribute(IntPtr hwnd,int attribute,ref int value,int size);
    static void ThemeTitle(Form form,bool dark) {
        try {
            int value=dark?1:0;
            if(DwmSetWindowAttribute(form.Handle,20,ref value,4)!=0)
                DwmSetWindowAttribute(form.Handle,19,ref value,4);
        } catch(DllNotFoundException) {} catch(EntryPointNotFoundException) {}
    }
    static Color Mix(Color a,Color b,int amount) {
        return Color.FromArgb((a.R*(100-amount)+b.R*amount)/100,
            (a.G*(100-amount)+b.G*amount)/100,(a.B*(100-amount)+b.B*amount)/100);
    }
    sealed class TrayColors : ProfessionalColorTable {
        readonly Color surface, selected, line;
        public TrayColors(Color surface,Color selected,Color line) {
            this.surface=surface;this.selected=selected;this.line=line;UseSystemColors=false;
        }
        public override Color ToolStripDropDownBackground=>surface;
        public override Color MenuItemSelected=>selected;
        public override Color MenuItemBorder=>selected;
        public override Color MenuBorder=>line;
        public override Color SeparatorDark=>line;
        public override Color SeparatorLight=>line;
        public override Color ImageMarginGradientBegin=>surface;
        public override Color ImageMarginGradientMiddle=>surface;
        public override Color ImageMarginGradientEnd=>surface;
    }
    void StyleTrayMenu() {
        var surface=Mix(bar.BackColor,bar.ForeColor,7);
        var selected=Mix(surface,bar.ForeColor,14);
        trayMenu.BackColor=surface; trayMenu.ForeColor=bar.ForeColor;
        trayMenu.Renderer=new ToolStripProfessionalRenderer(new TrayColors(surface,selected,Mix(surface,bar.ForeColor,22)));
        foreach(ToolStripItem item in trayMenu.Items) {
            item.ForeColor=bar.ForeColor;
            item.BackColor=surface;
        }
    }

    sealed class OptionsView : IDisposable {
        public readonly Form Dialog;
        public readonly CheckBox Remember, Startup, Popup;
        public readonly RadioButton[] Modes;
        public OptionsView(Form dlg,CheckBox remember,CheckBox startup,CheckBox popup,RadioButton[] modes) {
            Dialog=dlg;Remember=remember;Startup=startup;Popup=popup;Modes=modes;
        }
        public void Dispose()=>Dialog.Dispose();
    }
    OptionsView BuildOptions(bool closing,bool startupValue) {
        var bg=bar.BackColor;
        var fg=bar.ForeColor;
        bool dark=bg.GetBrightness()<.54;
        var surface=Mix(bg,fg,8);
        var line=Mix(bg,fg,24);
        var accent=dark?Color.FromArgb(29,102,134):Color.FromArgb(16,87,123);
        var dlg=new Form {
            Text=closing?"بستن میزان":"تنظیمات اجرای میزان", Font=new Font("Segoe UI",10),
            FormBorderStyle=FormBorderStyle.FixedDialog, MaximizeBox=false,MinimizeBox=false,
            ShowInTaskbar=false, RightToLeft=RightToLeft.Yes,RightToLeftLayout=false,
            StartPosition=FormStartPosition.CenterParent,AutoScaleMode=AutoScaleMode.Dpi,
            AutoScaleDimensions=new SizeF(96,96),ClientSize=new Size(500,closing?292:360),
            BackColor=bg,ForeColor=fg
        };
        var viewport=new Panel { Dock=DockStyle.Fill, AutoScroll=true, RightToLeft=RightToLeft.No, BackColor=bg };
        var table=new TableLayoutPanel {ColumnCount=1,RowCount=0,BackColor=bg,RightToLeft=RightToLeft.Yes};
        table.ColumnStyles.Add(new ColumnStyle(SizeType.Percent,100));
        viewport.Controls.Add(table);
        dlg.Controls.Add(viewport);
        var rows=new List<Control>();
        var heights=new List<int>();
        Action<Control,int> row=(control,height)=>{
            int index=table.RowCount++;
            table.RowStyles.Add(new RowStyle(SizeType.Absolute,height));
            control.Dock=DockStyle.Fill;
            table.Controls.Add(control,0,index);
            rows.Add(control); heights.Add(height);
        };
        row(new Label {Text=closing?"بعد از بستن پنجره چه اتفاقی بیفتد؟":"رفتار دکمهٔ بستن پنجره",
            TextAlign=ContentAlignment.MiddleLeft,Font=new Font(dlg.Font,FontStyle.Bold)},32);
        row(new Label {Text="در پس‌زمینه، میزان کنار ساعت می‌ماند و یادآورها فعال‌اند. با خروج کامل، یادآورها تا اجرای بعدی متوقف می‌شوند.",
            ForeColor=Mix(fg,bg,20),TextAlign=ContentAlignment.MiddleLeft},60);
        var remember=new CheckBox {Text="انتخابم را به خاطر بسپار",AutoSize=false,ForeColor=fg};
        var modes=new RadioButton[3];
        if(closing) row(remember,36);
        else {
            var choices=new TableLayoutPanel {ColumnCount=1,RowCount=3,Dock=DockStyle.Fill,Margin=new Padding(0)};
            choices.ColumnStyles.Add(new ColumnStyle(SizeType.Percent,100));
            string[] labels={"هر بار بپرس","ماندن در پس‌زمینه","خروج کامل"};
            for(int i=0;i<3;i++) {
                choices.RowStyles.Add(new RowStyle(SizeType.Percent,100f/3));
                var radio=new RadioButton {Text=labels[i],Appearance=Appearance.Button,FlatStyle=FlatStyle.Flat,
                    BackColor=surface,ForeColor=fg,TextAlign=ContentAlignment.MiddleCenter,Dock=DockStyle.Fill,Margin=new Padding(0,2,0,2)};
                radio.FlatAppearance.BorderColor=line;
                radio.FlatAppearance.CheckedBackColor=accent;
                radio.FlatAppearance.MouseOverBackColor=Mix(surface,fg,12);
                radio.FlatAppearance.MouseDownBackColor=Mix(surface,fg,20);
                radio.CheckedChanged+=(s,e)=>{
                    radio.ForeColor=radio.Checked?Color.White:fg;
                    radio.FlatAppearance.MouseOverBackColor=radio.Checked?accent:Mix(surface,fg,12);
                    radio.FlatAppearance.MouseDownBackColor=radio.Checked?accent:Mix(surface,fg,20);
                };
                choices.Controls.Add(radio,0,i);modes[i]=radio;
            }
            modes[behavior=="tray"?1:behavior=="exit"?2:0].Checked=true;
            row(choices,150);
        }
        var startup=new CheckBox {Text="اجرای خودکار کنار ساعت پس از ورود به ویندوز",Checked=startupValue,AutoSize=false,ForeColor=fg};
        var popup=new CheckBox {Text="باز کردن پنجرهٔ میزان هنگام یادآوری",Checked=popupOnReminder,AutoSize=false,ForeColor=fg};
        row(startup,35);row(popup,35);
        var buttons=new TableLayoutPanel {ColumnCount=closing?3:2,RowCount=1,Dock=DockStyle.Fill,RightToLeft=RightToLeft.Yes};
        for(int i=0;i<buttons.ColumnCount;i++) buttons.ColumnStyles.Add(new ColumnStyle(SizeType.Percent,100f/buttons.ColumnCount));
        Func<string,DialogResult,Button> button=(label,result)=>{
            var b=new Button {Text=label,DialogResult=result,FlatStyle=FlatStyle.Flat,Dock=DockStyle.Fill,
                BackColor=result==DialogResult.Yes?accent:surface,ForeColor=result==DialogResult.Yes?Color.White:fg,
                Margin=new Padding(4,4,4,4)};
            b.FlatAppearance.BorderColor=result==DialogResult.Yes?accent:line;
            buttons.Controls.Add(b);return b;
        };
        dlg.AcceptButton=button(closing?"ماندن کنار ساعت":"ذخیره",DialogResult.Yes);
        if(closing) button("خروج کامل",DialogResult.No);
        dlg.CancelButton=button("لغو",DialogResult.Cancel);
        row(buttons,56);
        // Measure the actual Persian text on the target monitor. Keep the viewport
        // scrollable when the work area cannot contain the full dialog.
        Action layout=()=>{
            int dpi=dlg.DeviceDpi;
            Func<int,int> px=n=>Math.Max(1,(int)Math.Ceiling(n*dpi/96.0));
            var area=Screen.FromControl(dlg).WorkingArea;
            int width=Math.Min(px(500),Math.Max(1,area.Width-(dlg.Width-dlg.ClientSize.Width)-px(24)));
            int limit=Math.Max(1,area.Height-(dlg.Height-dlg.ClientSize.Height)-px(24));
            int gap=px(3),pad=px(18);
            int content=Math.Max(1,width-2*pad-SystemInformation.VerticalScrollBarWidth);
            int total=px(28);
            var flags=TextFormatFlags.NoPrefix|TextFormatFlags.RightToLeft|TextFormatFlags.WordBreak;
            Func<Control,int,int> textHeight=(c,w)=>TextRenderer.MeasureText(c.Text,c.Font,
                new Size(Math.Max(1,w),int.MaxValue),flags).Height;
            table.SuspendLayout();
            table.Padding=new Padding(pad,px(14),pad,px(14));
            for(int i=0;i<rows.Count;i++) {
                Control c=rows[i];
                c.Margin=new Padding(0,gap,0,gap);
                int h=px(heights[i]);
                if(c is Label || c is CheckBox) {
                    int measured=textHeight(c,content-(c is CheckBox?px(34):0));
                    h=Math.Max(h,measured+2*gap+px(6));
                } else if(c==buttons) {
                    foreach(Control button in buttons.Controls) {
                        button.Margin=new Padding(gap);
                        h=Math.Max(h,textHeight(button,content/buttons.ColumnCount-px(24))+4*gap+px(16));
                    }
                } else {
                    int cell=px(50);
                    foreach(var radio in modes) {
                        radio.Margin=new Padding(0,gap,0,gap);
                        cell=Math.Max(cell,textHeight(radio,content-px(24))+2*gap+px(18));
                    }
                    h=cell*modes.Length+2*gap;
                }
                table.RowStyles[i].Height=h;
                total+=h;
            }
            viewport.AutoScrollPosition=Point.Empty;
            dlg.ClientSize=new Size(width,Math.Min(limit,total));
            table.Bounds=new Rectangle(0,0,width-(total>limit?SystemInformation.VerticalScrollBarWidth:0),total);
            table.ResumeLayout(true);
            viewport.PerformLayout();
        };
        dlg.Load+=(s,e)=>layout();
        dlg.Shown+=(s,e)=>ThemeTitle(dlg,dark);
        dlg.DpiChanged+=(s,e)=>dlg.BeginInvoke((Action)(()=>{if(!dlg.IsDisposed)layout();}));
        dlg.FontChanged+=(s,e)=>{if(dlg.Visible)layout();};
        return new OptionsView(dlg,remember,startup,popup,modes);
    }
    void Options(bool closing) {
        if(deciding || exiting || IsDisposed) return;
        deciding=true;
        try {
            bool previous=false, startupAvailable=true;
            try { previous=AutoStart(); } catch { startupAvailable=false; }
            using(var view=BuildOptions(closing,previous)) {
                view.Startup.Enabled=startupAvailable;
                var choice=view.Dialog.ShowDialog(this);
                if(choice!=DialogResult.Yes && choice!=DialogResult.No) return;
                if(startupAvailable && previous!=view.Startup.Checked) SetStartup(view.Startup.Checked);
                using(var prefs=Registry.CurrentUser.CreateSubKey(UserPrefs)) {
                    if(!closing || view.Remember.Checked) {
                        var value=closing?(choice==DialogResult.Yes?"tray":"exit"):new[]{"ask","tray","exit"}[Array.FindIndex(view.Modes,r=>r.Checked)];
                        prefs.SetValue("OnClose",value);behavior=value;
                    }
                    prefs.SetValue("PopupOnReminder",view.Popup.Checked?1:0,RegistryValueKind.DWord);
                    popupOnReminder=view.Popup.Checked;
                }
                if(closing) {if(choice==DialogResult.Yes) Park(); else Quit();}
            }
        } catch(Exception ex) {
            MessageBox.Show(this,"ذخیرهٔ تنظیمات ممکن نشد.\n"+ex.Message,Text);
        } finally {deciding=false;}
    }
}
