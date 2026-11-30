Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$img  = Join-Path $root 'assets\img'

# 1) hand-drawn hearts crop from the rendered design (native resolution)
$src = [System.Drawing.Bitmap]::new((Join-Path $PSScriptRoot 'render-full.png'))
$crop = New-Object System.Drawing.Rectangle 400, 295, 190, 410
$dst = New-Object System.Drawing.Bitmap 190, 410
$g = [System.Drawing.Graphics]::FromImage($dst)
$g.DrawImage($src, (New-Object System.Drawing.Rectangle 0, 0, 190, 410), $crop, [System.Drawing.GraphicsUnit]::Pixel)
$g.Dispose()
$dst.Save((Join-Path $img 'hearts.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$dst.Dispose(); $src.Dispose()
Write-Output ('hearts.png ' + (Get-Item -LiteralPath (Join-Path $img 'hearts.png')).Length + ' bytes')

# 2) QR placeholders (600x600, clearly marked as placeholders)
function New-QrPlaceholder {
  param([string]$file, [string]$who, [string]$sub)
  $w = 600; $h = 600
  $bmp = New-Object System.Drawing.Bitmap $w, $h
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $g.TextRenderingHint = 'ClearTypeGridFit'
  $g.Clear([System.Drawing.Color]::White)
  $red = [System.Drawing.ColorTranslator]::FromHtml('#C6291A')
  $cream = [System.Drawing.ColorTranslator]::FromHtml('#FFF9E8')
  # fake qr blocks
  $rnd = New-Object System.Random 42
  $brush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(28, 198, 41, 26))
  for ($y = 30; $y -lt 570; $y += 22) {
    for ($x = 30; $x -lt 570; $x += 22) {
      if ((($x - 300) * ($x - 300) + ($y - 300) * ($y - 300)) -gt 160000 -or $rnd.Next(2) -eq 0) {
        $g.FillRectangle($brush, $x, $y, 18, 18)
      }
    }
  }
  $brush.Dispose()
  # white centre plate
  $plate = New-Object System.Drawing.Rectangle 110, 210, 380, 180
  $g.FillRectangle((New-Object System.Drawing.SolidBrush $cream), $plate)
  $f1 = New-Object System.Drawing.Font 'Segoe UI', 30, ([System.Drawing.FontStyle]::Bold)
  $f2 = New-Object System.Drawing.Font 'Segoe UI', 17, ([System.Drawing.FontStyle]::Regular)
  $sf = New-Object System.Drawing.StringFormat
  $sf.Alignment = 'Center'; $sf.LineAlignment = 'Center'
  $g.DrawString($who, $f1, (New-Object System.Drawing.SolidBrush $red), (New-Object System.Drawing.RectangleF 110, 235, 380, 60), $sf)
  $g.DrawString($sub, $f2, (New-Object System.Drawing.SolidBrush $red), (New-Object System.Drawing.RectangleF 110, 292, 380, 90), $sf)
  $g.Dispose()
  $bmp.Save($file, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  $f1.Dispose(); $f2.Dispose(); $sf.Dispose()
  Write-Output ((Split-Path $file -Leaf) + ' ok')
}
New-QrPlaceholder (Join-Path $img 'qr-co-dau.png') 'QR CO DAU' "Anh Duong`n(thay anh QR that)"
New-QrPlaceholder (Join-Path $img 'qr-chu-re.png') 'QR CHU RE' "Sy Duc`n(thay anh QR that)"
