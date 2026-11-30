Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
# $PSScriptRoot = G:\...\design  -> root = G:\...
$src = [System.Drawing.Bitmap]::new((Join-Path $PSScriptRoot 'd2b.png'))
$outDir = Join-Path (Split-Path -Parent $PSScriptRoot) 'assets\img'
if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir | Out-Null }

# name, x, y, w, h   (design px, 1080-height space)
$windows = @(
  @('w-cover',    1292, 374, 295, 295),
  @('w-love1',    3002, 410, 329, 232),
  @('w-love2',    3355, 410, 232, 232),
  @('w-love3',    3610, 410, 232, 232),
  @('w-bwbg',     3840,   0, 960, 1080),
  @('w-bwcolor',  4088, 289, 465, 465),
  @('w-yes1',     5217, 257, 137, 204),
  @('w-yes2',     5217, 614, 137, 204),
  @('w-bride',    6010, 166, 491, 737),
  @('w-hearts',    400, 295, 190, 410),
  @('w-double1',  2163, 703,  51,  51),
  @('w-double2',  2572, 703,  51,  51),
  @('w-heart7',   7185, 602,  47,  56)
)

$enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]88)

foreach ($w in $windows) {
  $name = $w[0]; $x = [int]$w[1] * 2; $y = [int]$w[2] * 2; $ww = [int]$w[3] * 2; $hh = [int]$w[4] * 2
  $rect = [System.Drawing.Rectangle]::new($x, $y, $ww, $hh)
  $crop = $src.Clone($rect, $src.PixelFormat)
  $path = Join-Path $outDir ($name + '.jpg')
  if ($name -eq 'w-hearts' -or $name -eq 'w-double1' -or $name -eq 'w-double2' -or $name -eq 'w-heart7') {
    $path = Join-Path $outDir ($name + '.png')
    $crop.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  } else {
    $crop.Save($path, $enc, $ep)
  }
  $crop.Dispose()
  '{0}  {1}x{2}' -f $name, $ww, $hh
}
$src.Dispose()
