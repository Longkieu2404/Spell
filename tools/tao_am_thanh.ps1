# Tao toan bo am thanh bang Google Cloud Text-to-Speech (chay tren Windows PowerShell)
$ErrorActionPreference = "Stop"
$env:PYTHONUTF8 = "1"
Set-Location (Split-Path $PSScriptRoot -Parent)
python -m pip install --quiet requests
$sec = Read-Host "Dan Google API key (se bi an khi go)" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
$env:GOOGLE_TTS_API_KEY = [Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
$a = Read-Host "Tao thu 20 file de nghe truoc? (Enter = co, n = bo qua)"
if ($a -ne "n") {
  python tools/gen_audio.py --limit 20
  Write-Host "Hay mo thu muc audio, nghe thu vai file mp3."
  Read-Host "Nhan Enter de tao TOAN BO (Ctrl+C de dung)"
}
python tools/gen_audio.py
Write-Host "Xong! Hay commit thu muc audio va push len GitHub."
