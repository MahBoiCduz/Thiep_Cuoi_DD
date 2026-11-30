# Regenerate high-resolution photo assets for the wedding invitation site.
# ASCII only. No dependency besides System.Drawing.
# Run: powershell -NoProfile -ExecutionPolicy Bypass -File "<this file>"
#
# What it does:
#   1. w-yes1.jpg <- design\images\image8_786_20191.jpg (EXIF orientation 8 -> rotate 270)
#   2. w-yes2.jpg <- design\images\image7_786_20191.jpg (EXIF orientation 8 -> rotate 270)
#      Both: center crop to the 493x734 frame ratio, resize to 986x1468, JPEG q82.
#   3. w-bwbg.jpg <- design\d2b.png (2x render of the design), crop 1920x2160, JPEG q72.
#      The black/white background is a composed crop of the design render, so the
#      design render - not the raw photo image5 - is the correct source of truth.
#
# Outputs keep their existing names and stay in this folder.

Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'

$imgDir    = $PSScriptRoot
$root      = Split-Path (Split-Path $imgDir -Parent) -Parent
$designDir = Join-Path $root 'design'

function Save-Jpeg {
  param([System.Drawing.Bitmap]$Bmp, [string]$Path, [int]$Quality)
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
    Where-Object { $_.MimeType -eq 'image/jpeg' }
  $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
    [System.Drawing.Imaging.Encoder]::Quality, [long]$Quality)
  $Bmp.Save($Path, $codec, $ep)
  $ep.Dispose()
}

function Get-Orientation {
  param([System.Drawing.Image]$Img)
  if ($Img.PropertyIdList -contains 0x0112) {
    return [int]$Img.GetPropertyItem(0x0112).Value[0]
  }
  return 1
}

# Load a file and physically apply its EXIF orientation, so the bitmap is upright.
function Get-UprightBitmap {
  param([string]$Path)
  $img = [System.Drawing.Image]::FromFile($Path)
  try {
    $ori = Get-Orientation $img
    $bmp = New-Object System.Drawing.Bitmap $img.Width, $img.Height
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.DrawImage($img, 0, 0, $img.Width, $img.Height)
    $g.Dispose()
  } finally {
    $img.Dispose()
  }
  switch ($ori) {
    2 { $bmp.RotateFlip([System.Drawing.RotateFlipType]::RotateNoneFlipX) }
    3 { $bmp.RotateFlip([System.Drawing.RotateFlipType]::Rotate180FlipNone) }
    4 { $bmp.RotateFlip([System.Drawing.RotateFlipType]::RotateNoneFlipY) }
    5 { $bmp.RotateFlip([System.Drawing.RotateFlipType]::Rotate90FlipX) }
    6 { $bmp.RotateFlip([System.Drawing.RotateFlipType]::Rotate90FlipNone) }
    7 { $bmp.RotateFlip([System.Drawing.RotateFlipType]::Rotate270FlipX) }
    8 { $bmp.RotateFlip([System.Drawing.RotateFlipType]::Rotate270FlipNone) }
  }
  Write-Host ("    EXIF orientation {0} -> applied" -f $ori)
  return $bmp
}

# Center crop a bitmap to OutW/OutH ratio, then high-quality bicubic resize.
function Save-CenterCrop {
  param([System.Drawing.Bitmap]$Src, [int]$OutW, [int]$OutH,
        [string]$Path, [int]$Quality, [string]$Label)
  $ratio = [double]$OutW / [double]$OutH
  $w = $Src.Width
  $h = $Src.Height
  $cw = [int][math]::Round($h * $ratio)
  if ($cw -le $w) {
    $ch = $h
  } else {
    $cw = $w
    $ch = [int][math]::Round($cw / $ratio)
  }
  $cx = [int](($w - $cw) / 2)
  $cy = [int](($h - $ch) / 2)

  $out = New-Object System.Drawing.Bitmap $OutW, $OutH
  $g = [System.Drawing.Graphics]::FromImage($out)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode   = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.SmoothingMode     = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $dest = New-Object System.Drawing.Rectangle 0, 0, $OutW, $OutH
  $srcRect = New-Object System.Drawing.Rectangle $cx, $cy, $cw, $ch
  $g.DrawImage($Src, $dest, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose()

  $tmp = $Path + '.tmp'
  Save-Jpeg $out $tmp $Quality
  $out.Dispose()
  Move-Item -LiteralPath $tmp -Destination $Path -Force
  Write-Host ("    center crop {0}x{1} at ({2},{3}) -> {4}x{5} q{6}" -f $cw, $ch, $cx, $cy, $OutW, $OutH, $Quality)
}

function Get-FileInfo {
  param([string]$Path)
  $item = Get-Item -LiteralPath $Path
  $img = [System.Drawing.Image]::FromFile($Path)
  try {
    $info = [pscustomobject]@{
      Name = $item.Name
      W = $img.Width
      H = $img.Height
      KB = [math]::Round($item.Length / 1KB, 1)
      Orient = (Get-Orientation $img)
    }
  } finally {
    $img.Dispose()
  }
  return $info
}

$before = @{}
foreach ($n in 'w-yes1.jpg', 'w-yes2.jpg', 'w-bwbg.jpg') {
  $p = Join-Path $imgDir $n
  if (Test-Path -LiteralPath $p) { $before[$n] = Get-FileInfo $p }
}

Write-Host '=== w-yes1.jpg (bride) ==='
$p = Join-Path $designDir 'images\image8_786_20191.jpg'
Write-Host ("    source: {0}" -f $p)
$bmp = Get-UprightBitmap $p
Save-CenterCrop $bmp 986 1468 (Join-Path $imgDir 'w-yes1.jpg') 82 'w-yes1'
$bmp.Dispose()

Write-Host '=== w-yes2.jpg (groom) ==='
$p = Join-Path $designDir 'images\image7_786_20191.jpg'
Write-Host ("    source: {0}" -f $p)
$bmp = Get-UprightBitmap $p
Save-CenterCrop $bmp 986 1468 (Join-Path $imgDir 'w-yes2.jpg') 82 'w-yes2'
$bmp.Dispose()

Write-Host '=== w-bwbg.jpg (black/white background) ==='
$p = Join-Path $designDir 'd2b.png'
Write-Host ("    source: {0}" -f $p)
$src = [System.Drawing.Bitmap]::new($p)
# Design stage 3840..4800 x 0..1080 at 2x -> 1920x2160 native pixels.
$rect = New-Object System.Drawing.Rectangle 7680, 0, 1920, 2160
$crop = $src.Clone($rect, $src.PixelFormat)
$src.Dispose()
$tmp = Join-Path $imgDir 'w-bwbg.jpg.tmp'
Save-Jpeg $crop $tmp 72
$crop.Dispose()
Move-Item -LiteralPath $tmp -Destination (Join-Path $imgDir 'w-bwbg.jpg') -Force
Write-Host ("    crop {0}x{1} at ({2},{3}) -> 1920x2160 q72" -f $rect.Width, $rect.Height, $rect.X, $rect.Y)

Write-Host ''
Write-Host '=== RESULT ==='
foreach ($n in 'w-yes1.jpg', 'w-yes2.jpg', 'w-bwbg.jpg') {
  $after = Get-FileInfo (Join-Path $imgDir $n)
  $b = $before[$n]
  Write-Host ("{0,-12} {1,4}x{2,-5} {3,7} KB  ->  {4,4}x{5,-5} {6,7} KB  EXIF={7}" -f `
    $n, $b.W, $b.H, $b.KB, $after.W, $after.H, $after.KB, $after.Orient)
}

Write-Host '=== VERIFY ==='
$ok = $true
foreach ($n in 'w-yes1.jpg', 'w-yes2.jpg') {
  $after = Get-FileInfo (Join-Path $imgDir $n)
  $dimOk = ($after.W -eq 986 -and $after.H -eq 1468)
  $exifOk = ($after.Orient -eq 1 -or $after.Orient -eq 0)
  Write-Host ("{0}: {1}x{2} dims={3} exif_orientation={4}" -f $n, $after.W, $after.H, $dimOk, $after.Orient)
  if (-not ($dimOk -and $exifOk)) { $ok = $false }
}
$after = Get-FileInfo (Join-Path $imgDir 'w-bwbg.jpg')
$dimOk = ($after.W -eq 1920 -and $after.H -eq 2160)
Write-Host ("w-bwbg.jpg: {0}x{1} dims={2}" -f $after.W, $after.H, $dimOk)
if (-not $dimOk) { $ok = $false }

if ($ok) { Write-Host 'ALL CHECKS PASSED' } else { Write-Host 'CHECK FAILED'; exit 1 }
