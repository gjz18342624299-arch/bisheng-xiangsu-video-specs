$ErrorActionPreference = 'Stop'
$env:TEMP = 'd:\官号口播视频\temp'
$env:TMP = 'd:\官号口播视频\temp'

$remDir = 'd:\官号口播视频\remotion-edit'
$tmpDir = 'd:\官号口播视频\temp'
$outDir = 'd:\官号口播视频\output_4k'

Set-Location $remDir

Write-Host '=== [1/4] Bundling Remotion V10 ==='
$bundleDir = Join-Path $tmpDir 'v10_bundle'
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $bundleDir
npx remotion bundle src/index.ts --public-dir=public_xiangsu_v3 --out-dir=$bundleDir

Write-Host '=== [2/4] Incremental 4K Render: Video1BodyV3 frames 4920..5673 (754f) ==='
$tailSeq = Join-Path $tmpDir 'v10_tail_4k_seq'
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $tailSeq
npx remotion render $bundleDir Video1BodyV3 $tailSeq --sequence --frames=4920-5673 --scale=2 --image-format=jpeg --jpeg-quality=94 --concurrency=6 --gl=angle

Write-Host '=== [3/4] Single-Pass 4K Splice + Zero-Drift Full Concat ==='
$finalMp4 = Join-Path $outDir '项素实验室_视频1_2027新岁求签_抖音小站_V10_4K终版.mp4'
ffmpeg -y -v warning `
  -i (Join-Path $tmpDir 'v8_hook_4k.mp4') `
  -i (Join-Path $tmpDir 'v7_intro_noding_4k.mp4') `
  -i (Join-Path $tmpDir 'v7_body_4k.mp4') `
  -framerate 30 -start_number 4920 -i "$tailSeq\element-%04d.jpeg" `
  -i (Join-Path $tmpDir 'v8_audio_body_mix.wav') `
  -i (Join-Path $tmpDir 'v7_outro_4k.mp4') `
  -filter_complex `
  "[2:v]trim=start_frame=0:end_frame=4920,setpts=PTS-STARTPTS[b0];`
   [3:v]scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p,setpts=PTS-STARTPTS[b1];`
   [b0][b1]concat=n=2:v=1:a=0[bv];`
   [0:v][0:a][1:v][1:a][bv][4:a][5:v][5:a]concat=n=4:v=1:a=1[v][a];`
   [a]loudnorm=I=-16:TP=-1.5:LRA=11[anorm]" `
  -map "[v]" -map "[anorm]" `
  -c:v libx264 -crf 17 -preset veryfast -pix_fmt yuv420p -r 30 `
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 `
  -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +write_colr+faststart $finalMp4

Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $tailSeq

Write-Host '=== [4/4] Extracting 4-Beat Outro QA Strip ==='
$qaImg = Join-Path $tmpDir 'qa_v10_outro4.jpg'
ffmpeg -y -v warning `
  -ss 203.0 -i $finalMp4 `
  -ss 209.0 -i $finalMp4 `
  -ss 214.0 -i $finalMp4 `
  -ss 221.0 -i $finalMp4 `
  -filter_complex "[0:v]scale=960:540[a];[1:v]scale=960:540[b];[2:v]scale=960:540[c];[3:v]scale=960:540[d];[a][b]hstack=inputs=2[top];[c][d]hstack=inputs=2[bot];[top][bot]vstack=inputs=2" `
  -frames:v 1 -q:v 3 $qaImg

$info = ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -show_entries format=duration -of csv=p=0 $finalMp4
$mb = [math]::Round((Get-Item $finalMp4).Length / 1MB, 2)
Write-Host "ALL DONE V10 4K! $finalMp4 | $info | ${mb} MB"
