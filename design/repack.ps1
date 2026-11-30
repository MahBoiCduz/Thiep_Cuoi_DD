param(
  [string]$Root = (Split-Path -Parent $PSScriptRoot)
)
Add-Type -AssemblyName System.Drawing

$img = Join-Path $Root 'assets\img'
$src = Join-Path $Root 'design\d2b.png'

function Save-Jpeg {
  param($bmp, $path, $quality)
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
  $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [int64]$quality)
  $bmp.Save($path, $codec, $ep)
  $ep.Dispose()
}

function Crop-Scale {
  param($s, [int]$x, [int]$y, [int]$w, [int]$h, [int]$outW, [int]$outH, [int]$q, [string]$name)
  $rect = New-Object System.Drawing.Rectangle ($x * 2), ($y * 2), ($w * 2), ($h * 2)
  $crop = $s.Clone($rect, $s.PixelFormat)
  $out = New-Object System.Drawing.Bitmap $outW, $outH
  $g = [System.Drawing.Graphics]::FromImage($out)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.DrawImage($crop, 0, 0, $outW, $outH)
  $g.Dispose(); $crop.Dispose()
  $p = Join-Path $img "$name.jpg"
  Save-Jpeg $out $p $q
  $out.Dispose()
  $kb = [math]::Round((Get-Item $p).Length / 1KB)
  Write-Output ("{0,-10} {1}x{2} q{3}  {4} KB" -f $name, $outW, $outH, $q, $kb)
}

$s = [System.Drawing.Bitmap]::new($src)

# x, y, w, h  - ket qua tu design; outW/outH la kich thuoc xuat (2x hien thi)
Crop-Scale $s 1287 352 306 314 590 590 72 'w-cover'
Crop-Scale $s 2995 411 344 230 658 464 72 'w-love1'
Crop-Scale $s 3320 310 288 431 464 464 74 'w-love2'
Crop-Scale $s 3496 96 586 879 464 464 74 'w-love3'
Crop-Scale $s 3840 0 960 1080 1440 1620 54 'w-bwbg'
Crop-Scale $s 4047 239 526 566 930 930 68 'w-bwcolor'
Crop-Scale $s 5217 257 137 204 274 408 74 'w-yes1'
Crop-Scale $s 5217 614 137 204 274 408 74 'w-yes2'
Crop-Scale $s 6010 166 491 737 982 1474 64 'w-bride'

$s.Dispose()

# paper texture: chi de phu opacity 7% nen ha manh
$paperSrc = Join-Path $Root 'design\images\image0_786_20191.jpg'
$p0 = [System.Drawing.Bitmap]::new($paperSrc)
$pw = 300; $ph = [int]($p0.Height * $pw / $p0.Width)
$pout = New-Object System.Drawing.Bitmap $pw, $ph
$g = [System.Drawing.Graphics]::FromImage($pout)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($p0, 0, 0, $pw, $ph)
$g.Dispose(); $p0.Dispose()
$pp = Join-Path $img 'paper.jpg'
Save-Jpeg $pout $pp 42
$pout.Dispose()
Write-Output ("{0,-10} {1}x{2} q42  {3} KB" -f 'paper', $pw, $ph, [math]::Round((Get-Item $pp).Length / 1KB))
