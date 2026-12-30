<#
.SYNOPSIS
BISHENG 自用局 · 4K 序列帧渲染、零漂移音画封装与交付验收模板
#>
param(
  [Parameter(Mandatory=$true)][string]$RemotionDir,
  [Parameter(Mandatory=$true)][string]$BundleDir,
  [Parameter(Mandatory=$true)][string]$CompId,
  [Parameter(Mandatory=$true)][string]$SeqDir,
  [Parameter(Mandatory=$true)][string]$AudioWav,
  [Parameter(Mandatory=$true)][int]$TotalFrames,
  [Parameter(Mandatory=$true)][string]$FinalOut,
  [string]$TempRoot = 'd:\官号口播视频\temp'
)

$ErrorActionPreference = 'Stop'
$env:TEMP = $TempRoot
$env:TMP = $TempRoot
$env:NPM_CONFIG_CACHE = (Join-Path (Split-Path $TempRoot -Parent) '.npm-cache')
$env:NODE_COMPILE_CACHE = (Join-Path $TempRoot 'node-compile-cache')

New-Item -ItemType Directory -Force -Path $SeqDir | Out-Null
New-Item -ItemType Directory -Force -Path (Split-Path $FinalOut -Parent) | Out-Null

Write-Output "=== [1/3] Rendering 4K JPEG sequence ($TotalFrames frames @ scale=2) ==="
Push-Location $RemotionDir
npx remotion render $BundleDir $CompId $SeqDir `
  --sequence --frames="0-$($TotalFrames - 1)" `
  --scale=2 --image-format=jpeg --jpeg-quality=94 `
  --concurrency=6 --log=warn
if ($LASTEXITCODE -ne 0) { Pop-Location; throw "Remotion render failed" }
Pop-Location

$renderedCount = (Get-ChildItem $SeqDir -Filter 'element-*.jpeg').Count
if ($renderedCount -ne $TotalFrames) {
  throw "Expected $TotalFrames frames, got $renderedCount"
}

$digits = if ($TotalFrames -ge 10000) { 5 } elseif ($TotalFrames -ge 1000) { 4 } else { 3 }
$pattern = Join-Path $SeqDir ("element-%0{0}d.jpeg" -f $digits)

Write-Output "=== [2/3] Encoding 4K BT.709 H.264 + 48kHz AAC ==="
ffmpeg -y -v error `
  -framerate 30 -start_number 0 -i $pattern `
  -i $AudioWav `
  -map 0:v:0 -map 1:a:0 `
  -frames:v $TotalFrames `
  -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p `
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 `
  -video_track_timescale 30000 `
  -c:a aac -b:a 192k -ar 48000 -ac 2 `
  -movflags +faststart `
  $FinalOut
if ($LASTEXITCODE -ne 0) { throw "FFmpeg final encode failed" }

Write-Output "=== [3/3] Delivery Verification ==="
ffprobe -v error -show_entries format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,duration -of default=noprint_wrappers=1 $FinalOut
ffmpeg -v error -xerror -err_detect explode -i $FinalOut -f null -
if ($LASTEXITCODE -ne 0) { throw "Decode verification failed!" }
Write-Output "4K_DELIVERY_VERIFIED_OK: $FinalOut"
