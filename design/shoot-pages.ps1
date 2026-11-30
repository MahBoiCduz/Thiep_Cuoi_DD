param(
  [string]$Tag = 'p',
  [int]$H = 1080
)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$root = Split-Path -Parent $PSScriptRoot
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$shots = Join-Path $PSScriptRoot 'shots'
if (-not (Test-Path $shots)) { New-Item -ItemType Directory -Path $shots | Out-Null }

# Mỗi màn có bề rộng thiết kế riêng (--pw trong index.html)
$widths = @{ 1 = 905; 2 = 1036; 3 = 1036; 4 = 960; 5 = 960; 6 = 1920; 7 = 1920 }

$shotPage = Join-Path $root 'index.shot.html'
$src = Get-Content -LiteralPath (Join-Path $root 'index.html') -Raw -Encoding UTF8
$src = $src.Replace(' loading="lazy"', '')
$src = $src.Replace('</head>', '<style>html.booting .loader,.loader{display:none!important}.reveal{opacity:1!important;transform:none!important;transition:none!important}.names__line{-webkit-mask-image:none!important;mask-image:none!important}</style></head>')
Set-Content -LiteralPath $shotPage -Value $src -Encoding UTF8 -NoNewline

Add-Type -AssemblyName System.Drawing

foreach ($i in 1..7) {
  $w = [int]$widths[$i]
  $harness = Join-Path $PSScriptRoot 'harness.html'
  $html = "<!doctype html><meta charset=`"utf-8`"><style>html,body{margin:0;background:#111}iframe{display:block;width:${w}px;height:${H}px;border:0}</style><iframe src=`"../index.shot.html?man=$i`"></iframe>"
  Set-Content -LiteralPath $harness -Value $html -Encoding UTF8 -NoNewline

  $raw = Join-Path $env:TEMP "shot-$Tag-$i.png"
  if (Test-Path $raw) { Remove-Item -LiteralPath $raw -Force }
  $url = ('file:///' + ($harness -replace '\\','/')) -replace ' ','%20'
  $winW = [Math]::Max($w, 492)
  $winH = $H + 92
  $prof = Join-Path $env:TEMP "edge-shot-$Tag-$i"
  $args = @(
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
    '--no-first-run', "--user-data-dir=$prof", '--force-device-scale-factor=1',
    "--window-size=$winW,$winH", '--virtual-time-budget=25000',
    "--screenshot=$raw", $url
  )
  $errFile = Join-Path $env:TEMP "edge-err-$Tag-$i.txt"
  Start-Process -FilePath $edge -ArgumentList $args -RedirectStandardError $errFile -Wait -NoNewWindow | Out-Null
  for ($t = 0; $t -lt 60 -and -not (Test-Path $raw); $t++) { Start-Sleep -Milliseconds 250 }

  if (Test-Path $raw) {
    $bmp = [System.Drawing.Bitmap]::new($raw)
    $crop = $bmp.Clone([System.Drawing.Rectangle]::new(0, 0, $w, $H), $bmp.PixelFormat)
    $out = Join-Path $shots "$Tag-$i.png"
    $crop.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
    $crop.Dispose(); $bmp.Dispose()
    Remove-Item -LiteralPath $raw -Force
    "$Tag-$i.png ${w}x${H}"
  } else {
    "FAILED $i"
  }
}
