param([int]$W = 390, [int]$H = 844, [string]$Tag = 'phone', [int[]]$Only = @())
Add-Type -AssemblyName System.Drawing
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$root = Split-Path $PSScriptRoot -Parent
$out  = Join-Path $PSScriptRoot 'shots'
if (-not (Test-Path $out)) { New-Item -ItemType Directory -Path $out | Out-Null }

$idx = @(1, 2, 3, 4, 5, 6, 7, 8)
if ($Only.Count -gt 0) { $idx = $Only }

foreach ($i in $idx) {
  $harness = Join-Path $PSScriptRoot 'harness.html'
  $shotPage = Join-Path $root 'index.shot.html'
  $srcHtml = Get-Content -LiteralPath (Join-Path $root 'index.html') -Raw -Encoding UTF8
  $srcHtml = $srcHtml.Replace(' loading="lazy"', '').Replace('</head>', '<style>html.booting .loader,.loader{display:none!important}.reveal{opacity:1!important;transform:none!important;transition:none!important}</style></head>')
  Set-Content -LiteralPath $shotPage -Value $srcHtml -Encoding UTF8 -NoNewline
  $html = @"
<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#111}iframe{display:block;width:${W}px;height:${H}px;border:0}</style><iframe src="../index.shot.html?man=$i"></iframe>
"@
  Set-Content -LiteralPath $harness -Value $html -Encoding UTF8

  $raw = Join-Path $out ('raw-{0}-{1}.png' -f $Tag, $i)
  if (Test-Path $raw) { Remove-Item -LiteralPath $raw -Force }
  $winW = [Math]::Max($W, 492)
  $args = @(
    '--headless=new','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=1',
    '--allow-file-access-from-files','--virtual-time-budget=25000',
    "--window-size=$winW,$($H + 92)", "--screenshot=$raw",
    ('file:///' + ($harness -replace '\\', '/' -replace ' ', '%20'))
  )
  & $edge @args 2>$null | Out-Null
  if (-not (Test-Path $raw)) { Write-Output ("{0}: FAILED" -f $i); continue }

  $src = [System.Drawing.Bitmap]::new($raw)
  $dst = New-Object System.Drawing.Bitmap $W, $H
  $g = [System.Drawing.Graphics]::FromImage($dst)
  $g.DrawImage($src, (New-Object System.Drawing.Rectangle 0, 0, $W, $H), (New-Object System.Drawing.Rectangle 0, 0, $W, $H), [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose()
  $file = Join-Path $out ('{0}-{1}.png' -f $Tag, $i)
  $dst.Save($file, [System.Drawing.Imaging.ImageFormat]::Png)
  $dst.Dispose(); $src.Dispose()
  Remove-Item -LiteralPath $raw -Force
  Write-Output ("{0} {1}x{2}" -f (Split-Path $file -Leaf), $W, $H)
}
