' Content OS launcher: starts the server hidden (if it is not running yet),
' then opens the app in its own window. The desktop shortcut "OS" points here.
Option Explicit
Const URL = "http://127.0.0.1:8765/"

Dim sh, fso, root, i
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
root = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName))

Function IsUp()
  Dim http
  IsUp = False
  On Error Resume Next
  Set http = CreateObject("MSXML2.ServerXMLHTTP.6.0")
  http.setTimeouts 1000, 1000, 1000, 1000
  http.Open "GET", URL & "api/challenge", False
  http.Send
  If Err.Number = 0 Then If http.Status = 200 Then IsUp = True
  On Error GoTo 0
End Function

If Not IsUp() Then
  sh.CurrentDirectory = root
  ' window style 0 = hidden; the server's output goes to data\server.log
  sh.Run "cmd /c python -m app.server > data\server.log 2>&1", 0, False
  For i = 1 To 40
    WScript.Sleep 500
    If IsUp() Then Exit For
  Next
  If Not IsUp() Then
    MsgBox "Content OS did not start. Look at data\server.log in " & root, vbExclamation, "OS"
    WScript.Quit 1
  End If
End If

' Open as an app window in Edge; fall back to the default browser.
On Error Resume Next
sh.Run "msedge --app=" & URL, 1, False
If Err.Number <> 0 Then
  Err.Clear
  sh.Run URL, 1, False
End If
