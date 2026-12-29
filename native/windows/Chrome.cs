using System;
using System.IO;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Runtime.InteropServices;
using System.Windows.Forms;

internal sealed partial class Mizan {
    const int WM_NCCALCSIZE = 0x83, WM_NCHITTEST = 0x84, WM_NCLBUTTONDOWN = 0xA1;
    [DllImport("user32.dll")] static extern bool ReleaseCapture();
    [DllImport("user32.dll")] static extern IntPtr SendMessage(IntPtr hwnd, int msg, IntPtr wp, IntPtr lp);
    [DllImport("user32.dll")] static extern bool IsZoomed(IntPtr hwnd);
    [DllImport("user32.dll")] static extern IntPtr GetWindowDpiAwarenessContext(IntPtr hwnd);
    [DllImport("user32.dll")] static extern bool AreDpiAwarenessContextsEqual(IntPtr a, IntPtr b);

    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int value, int size);
    [DllImport("gdi32.dll")] static extern IntPtr CreateRoundRectRgn(int l, int t, int r, int b, int w, int h);
    [DllImport("user32.dll")] static extern int SetWindowRgn(IntPtr hwnd, IntPtr rgn, bool redraw);
    bool nativeRound;

    // Windows 11 rounds the frameless window itself (DWMWA_WINDOW_CORNER_PREFERENCE = round); Windows 10 gets a rounded region instead.
    protected override void OnHandleCreated(EventArgs e) {
        base.OnHandleCreated(e);
        try { int round = 2; nativeRound = DwmSetWindowAttribute(Handle, 33, ref round, 4) == 0; } catch { nativeRound = false; }
        SoftCorners();
    }
    protected override void OnSizeChanged(EventArgs e) { base.OnSizeChanged(e); SoftCorners(); }
    void SoftCorners() {
        if (!IsHandleCreated || nativeRound) return;
        try {
            int r = IsMax || Width < 2 ? 0 : Px(14);
            SetWindowRgn(Handle, r == 0 ? IntPtr.Zero : CreateRoundRectRgn(0, 0, Width + 1, Height + 1, r, r), true);
        } catch { }
    }

    readonly Panel bar = new Panel();
    readonly Timer hoverTimer = new Timer { Interval = 40 };
    readonly Timer slideTimer = new Timer { Interval = 15 };
    readonly CaptionButton[] commands = { new CaptionButton(0), new CaptionButton(1), new CaptionButton(2) };
    DateTime holdUntil, lastTheme;
    bool open, reading;
    int Px(int units) => Math.Max(1, (int)Math.Round(units * DeviceDpi / 96.0));
    bool IsMax => IsHandleCreated && IsZoomed(Handle);
    int Edge => IsMax ? 0 : Px(5);

    // Keep the native resizable window and system menu but give its caption area to the client.
    protected override void WndProc(ref Message m) {
        if (m.Msg == WM_NCCALCSIZE && m.LParam != IntPtr.Zero) {
            if (IsZoomed(m.HWnd)) {
                int left = Marshal.ReadInt32(m.LParam,0), top = Marshal.ReadInt32(m.LParam,4);
                base.WndProc(ref m);
                int border = Math.Max(0, Marshal.ReadInt32(m.LParam,0) - left);
                Marshal.WriteInt32(m.LParam,4,top + border);
            }
            m.Result = IntPtr.Zero;
            return;
        }
        if (m.Msg == WM_NCHITTEST && !IsMax) {
            Point p = PointToClient(new Point(unchecked((int)m.LParam.ToInt64())));
            int x = p.X < Edge ? -1 : p.X >= ClientSize.Width - Edge ? 1 : 0;
            int y = p.Y < Edge ? -1 : p.Y >= ClientSize.Height - Edge ? 1 : 0;
            if (x != 0 || y != 0) {
                m.Result = (IntPtr)(y < 0 ? 13 + x : y > 0 ? 16 + x : x < 0 ? 10 : 11);
                return;
            }
        }
        base.WndProc(ref m);
    }
    void ToggleMax() {
        WindowState = IsMax ? FormWindowState.Normal : FormWindowState.Maximized;
        LayoutChrome();
    }
    void SetupChrome() {
        bar.Visible = false;
        bar.BackColor = Color.FromArgb(4,6,11);
        bar.ForeColor = Color.WhiteSmoke;
        Controls.Add(bar);
        bar.BringToFront();
        foreach (var b in commands) bar.Controls.Add(b);
        commands[0].Click += (s,e) => WindowState = FormWindowState.Minimized;
        commands[1].Click += (s,e) => ToggleMax();
        commands[2].Click += (s,e) => Close();
        bar.MouseDown += (s,e) => {
            if (e.Button != MouseButtons.Left) return;
            if (e.Clicks > 1) { ToggleMax(); return; }
            ReleaseCapture();
            SendMessage(Handle, WM_NCLBUTTONDOWN, (IntPtr)2, IntPtr.Zero);
        };
        bar.Paint += (s,e) => {
            int side = Px(20);
            if (Icon != null) e.Graphics.DrawIcon(Icon,new Rectangle(Px(13),(bar.Height-side)/2,side,side));
            TextRenderer.DrawText(e.Graphics,Text,Font,new Rectangle(Px(42),0,Px(100),bar.Height),bar.ForeColor,
                TextFormatFlags.Left | TextFormatFlags.VerticalCenter | TextFormatFlags.NoPadding);
            using (var pen = new Pen(Color.FromArgb(36,bar.ForeColor)))
                e.Graphics.DrawLine(pen,0,bar.Height-1,bar.Width,bar.Height-1);
        };
        Resize += (s,e) => LayoutChrome();
        DpiChanged += (s,e) => BeginInvoke((Action)LayoutChrome);
        Shown += (s,e) => { LayoutChrome(); Reveal(); hoverTimer.Start(); };
        FormClosed += (s,e) => { hoverTimer.Dispose(); slideTimer.Dispose(); };
        hoverTimer.Tick += (s,e) => {
            if (WindowState == FormWindowState.Minimized) return;
            Point p = PointToClient(Cursor.Position);
            bool inside = ClientRectangle.Contains(p) && (ActiveForm == this || ContainsFocus);
            if (inside && p.Y <= Px(6)) Reveal();
            else if (open && inside && p.Y < bar.Height + Edge + Px(5))
                holdUntil = DateTime.UtcNow.AddMilliseconds(360);
            else if (open && DateTime.UtcNow > holdUntil) { open = false; slideTimer.Start(); }
            if (open && (DateTime.UtcNow - lastTheme).TotalSeconds > 1) ReadTheme();
        };
        slideTimer.Tick += (s,e) => {
            int goal = open ? Edge : -bar.Height;
            int delta = goal - bar.Top;
            int distance = SystemInformation.IsMenuAnimationEnabled ? Math.Min(Math.Abs(delta), Px(6)) : Math.Abs(delta);
            bar.Top += Math.Sign(delta)*distance;
            if (bar.Top == goal) { slideTimer.Stop(); if (!open) bar.Hide(); }
        };
    }
    void LayoutChrome() {
        if (WindowState == FormWindowState.Minimized) return;
        int pad = Edge;
        if (Padding.Left != pad) Padding = new Padding(pad);
        int h = Px(40), w = Px(46);
        bar.SetBounds(pad,open ? pad : -h,Math.Max(1,ClientSize.Width-2*pad),h);
        for (int i=0;i<3;i++) commands[i].SetBounds(bar.Width-(3-i)*w,0,w,h);
        commands[1].AccessibleName = IsMax ? "بازگردانی اندازه" : "بزرگ کردن";
        bar.Invalidate(true);
    }
    void Reveal() {
        holdUntil = DateTime.UtcNow.AddMilliseconds(1150);
        if (open) return;
        open = true;
        ReadTheme();
        bar.Show();
        bar.BringToFront();
        slideTimer.Start();
    }
    async void ReadTheme() {
        if (reading || browser.CoreWebView2 == null || IsDisposed) return;
        reading = true;
        lastTheme = DateTime.UtcNow;
        try {
            string value = (await browser.CoreWebView2.ExecuteScriptAsync(
                "getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()")).Trim('"');
            if (IsDisposed || !System.Text.RegularExpressions.Regex.IsMatch(value,"^#[0-9a-fA-F]{6}$")) return;
            Color bg = ColorTranslator.FromHtml(value);
            Color tint = Color.FromArgb(bg.R*9/10,bg.G*9/10,bg.B*9/10);
            BackColor = bar.BackColor = tint;
            bar.ForeColor = tint.GetBrightness() > .54 ? Color.FromArgb(26,30,40) : Color.WhiteSmoke;
            bar.Invalidate(true);
        } catch (Exception ex) { System.Diagnostics.Debug.WriteLine(ex.Message); }
        finally { reading = false; }
    }

    sealed class CaptionButton : Button {
        readonly int kind;
        public CaptionButton(int type) {
            kind = type;
            AccessibleName = new[]{"کوچک کردن","بزرگ کردن","بستن"}[type];
            TabStop = false;
            FlatStyle = FlatStyle.Flat;
            UseVisualStyleBackColor = false;
            FlatAppearance.BorderSize = 0;
            SetStyle(ControlStyles.OptimizedDoubleBuffer | ControlStyles.UserPaint,true);
        }
        protected override void OnPaint(PaintEventArgs e) {
            var g=e.Graphics;
            bool hot=ClientRectangle.Contains(PointToClient(Cursor.Position));
            var fg=Parent.ForeColor;
            g.Clear(Parent.BackColor);
            float scale=DeviceDpi/96f;
            if (hot) {
                int inset=(int)(4*scale), diameter=(int)(12*scale);
                var rect=Rectangle.Inflate(ClientRectangle,-inset,-inset);
                using (var path=new GraphicsPath())
                using (var brush=new SolidBrush(kind==2 ? Color.FromArgb(221,47,63) : Color.FromArgb(32,fg))) {
                    path.AddArc(rect.Left,rect.Top,diameter,diameter,180,90);
                    path.AddArc(rect.Right-diameter,rect.Top,diameter,diameter,270,90);
                    path.AddArc(rect.Right-diameter,rect.Bottom-diameter,diameter,diameter,0,90);
                    path.AddArc(rect.Left,rect.Bottom-diameter,diameter,diameter,90,90);
                    path.CloseFigure();
                    g.SmoothingMode=SmoothingMode.AntiAlias; g.FillPath(brush,path);
                    if(kind==2) fg=Color.White;
                }
            }
            int size=(int)Math.Round(10*scale),x=(Width-size)/2,y=(Height-size)/2;
            using (var pen=new Pen(fg,Math.Max(1,(float)Math.Round(scale)))) {
                g.SmoothingMode=SmoothingMode.None;
                if(kind==0) g.DrawLine(pen,x,Height/2,x+size,Height/2);
                else if(kind==1) {
                    if(((Mizan)FindForm()).IsMax) {
                        int d=(int)Math.Round(3*scale);
                        g.DrawRectangle(pen,x,y+d,size-d,size-d);
                        g.DrawLines(pen,new[]{new Point(x+d,y+d),new Point(x+d,y),new Point(x+size,y),new Point(x+size,y+size-d),new Point(x+size-d,y+size-d)});
                    } else g.DrawRectangle(pen,x,y,size,size);
                } else {
                    g.SmoothingMode=SmoothingMode.AntiAlias; pen.Width=1.2f*scale;
                    g.DrawLine(pen,x,y,x+size,y+size); g.DrawLine(pen,x+size,y,x,y+size);
                }
            }
        }
    }
    void CheckWindow() {
        try {
            if (!AreDpiAwarenessContextsEqual(GetWindowDpiAwarenessContext(Handle),(IntPtr)(-4))) throw new Exception("DPI context");
            LayoutChrome();
            if (commands[2].Right!=bar.Width || !bar.Visible || !open) throw new Exception("caption layout");
            var before=browser.Bounds;
            using(var bitmap=new Bitmap(bar.Width,bar.Height)) bar.DrawToBitmap(bitmap,bar.ClientRectangle);
            bar.Hide();
            if (before!=browser.Bounds) throw new Exception("content shifted");
            ToggleMax();
            if (!IsMax) throw new Exception("maximize");
            ToggleMax();
            if (IsMax) throw new Exception("restore");
            testMode=false; behavior="tray";
            Close();
            if (IsDisposed || Visible || !tray.Visible) throw new Exception("tray close");
            RestoreApp();
            if(!Visible || trayMenu.Items.Count!=5) throw new Exception("tray restore");
            Park();
            RestoreForNotice();
            if(!Visible || WindowState!=FormWindowState.Normal) throw new Exception("notice restore");
            var work=Screen.FromHandle(Handle).WorkingArea;
            if(Math.Abs(Left+(Width/2)-(work.Left+work.Width/2))>2 ||
                Math.Abs(Top+(Height/2)-(work.Top+work.Height/2))>2)
                throw new Exception("notice center");
            using(var settings=BuildOptions(false,false)) {
                if(settings.Modes.Length!=3 || !settings.Modes[1].Checked || settings.Startup.Checked || !settings.Popup.Checked)
                    throw new Exception("settings choices");
                settings.Dialog.Show(this);
                foreach(var mode in settings.Modes) {
                    var text=TextRenderer.MeasureText(mode.Text,mode.Font);
                    if(mode.ClientSize.Height<text.Height+8 || mode.ClientSize.Width<text.Width+8 ||
                       !mode.Parent.ClientRectangle.Contains(mode.Bounds))
                        throw new Exception("clipped tray option "+mode.Text+" "+mode.Bounds+" text "+text);
                }
                settings.Dialog.Close();
            }
            using(var settings=BuildOptions(true,false)) {
                if(settings.Dialog.AcceptButton==null || settings.Dialog.CancelButton==null)
                    throw new Exception("close dialog");
            }
            if(PrayerId("وقت اذان صبح است.")!="p_fajr" || PrayerId("نماز عشا هنوز ثبت نشده است.")!="p_isha" ||
               PrayerId("اعلان آزمایشی میزان")!="") throw new Exception("reminder destination");
            Environment.ExitCode=0;
        } catch (Exception ex) {
            File.WriteAllText("window-test-error.txt",ex.ToString());
            Environment.ExitCode=1;
        }
        Quit();
    }
}
