[Setup]
AppId=dev.enzonic.mizanapp
AppName=Mizan
AppVersion={#ReleaseVersion}
VersionInfoVersion={#ReleaseVersion}.0
DefaultDirName={localappdata}\Programs\Mizan
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
UninstallDisplayIcon={app}\Mizan.exe
SetupIconFile=Mizan.ico
OutputDir=..\..\out
OutputBaseFilename=Mizan-Setup
WizardStyle=modern
Compression=lzma2
CloseApplications=yes
[Files]
Source: "..\..\build\win\*"; DestDir: "{app}"; Flags: recursesubdirs ignoreversion
[Icons]
Name: "{userprograms}\Mizan"; Filename: "{app}\Mizan.exe"
Name: "{userdesktop}\Mizan"; Filename: "{app}\Mizan.exe"
[Run]
Filename: "{app}\Mizan.exe"; Description: "Open Mizan"; Flags: postinstall nowait skipifsilent

[Registry]
Root: HKCU; Subkey: "Software\Microsoft\Windows\CurrentVersion\Run"; ValueType: none; ValueName: "MizanDesktop"; Flags: dontcreatekey uninsdeletevalue
Root: HKCU; Subkey: "Software\Mizan\Desktop"; Flags: dontcreatekey uninsdeletekey
