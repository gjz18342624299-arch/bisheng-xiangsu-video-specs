$ErrorActionPreference = 'Stop'
$env:TEMP = 'd:\官号口播视频\temp'
$env:TMP = 'd:\官号口播视频\temp'

$remDir = 'd:\官号口播视频\remotion-edit'
$pubDir = Join-Path $remDir 'public_xiangsu_v3'
$tmpDir = 'd:\官号口播视频\temp'
$outDir = 'd:\官号口播视频\output_4k'
$sfxScript = 'C:\Users\数据项素\.gemini\config\skills\bisheng-ziyongju-video\scripts\build_sfx_track.mjs'
$sfxDir = 'd:\官号口播视频\remotion-edit\public\dsh-full'
$bgm = Join-Path $tmpDir 'v7_bgm_dry_garage.wav'
$sharedBodyVoice = Join-Path $tmpDir 'v5_body_final.mp4'
$sharedBody4k = Join-Path $tmpDir 'v7_body_4k.mp4'
$intro4k = Join-Path $tmpDir 'v7_intro_noding_4k.mp4'
$outro4k = Join-Path $tmpDir 'v7_outro_4k.mp4'

Write-Host '=== [1/6] Building SFX & 3-Track Audio Mixes for B站 & 小红书 ==='
node -e "
const fs = require('fs');
const base = JSON.parse(fs.readFileSync('d:/官号口播视频/temp/v6_sfx_body_events.json','utf8')).filter(e => e[0] < 3511);

const biliHook = [
  [2, 'sfx_impact.wav', -10],
  [309, 'sfx_whoosh.wav', -10],
  [319, 'sfx_pop.wav', -10],
  [387, 'sfx_pop.wav', -10],
  [454, 'sfx_pop.wav', -10],
  [536, 'sfx_card.wav', -9],
];
const biliBodyExtra = [
  [3511, 'sfx_whoosh.wav', -10],
  [3860, 'sfx_card.wav', -10],
  [4002, 'sfx_whoosh.wav', -10],
  [4122, 'sfx_pop.wav', -10],
  [4202, 'sfx_pop.wav', -10],
  [4292, 'sfx_pop.wav', -10],
  [4576, 'sfx_ding.wav', -9],
  [4800, 'sfx_sparkle.wav', -10],
  [5034, 'sfx_whoosh.wav', -11],
  [5094, 'sfx_pop.wav', -10],
  [5256, 'sfx_card.wav', -10],
  [5508, 'sfx_card.wav', -9],
  [5626, 'sfx_sparkle.wav', -9],
  [5671, 'sfx_ding.wav', -9],
];

const xhsHook = [
  [2, 'sfx_impact.wav', -10],
  [208, 'sfx_whoosh.wav', -10],
  [218, 'sfx_pop.wav', -10],
  [308, 'sfx_pop.wav', -10],
  [433, 'sfx_pop.wav', -10],
  [572, 'sfx_card.wav', -9],
];
const xhsBodyExtra = [
  [3511, 'sfx_whoosh.wav', -10],
  [3837, 'sfx_card.wav', -10],
  [4385, 'sfx_whoosh.wav', -10],
  [4475, 'sfx_pop.wav', -10],
  [4575, 'sfx_pop.wav', -10],
  [4695, 'sfx_pop.wav', -10],
  [4851, 'sfx_ding.wav', -9],
  [5030, 'sfx_sparkle.wav', -10],
  [5217, 'sfx_whoosh.wav', -11],
  [5277, 'sfx_pop.wav', -10],
  [5350, 'sfx_card.wav', -10],
  [5552, 'sfx_card.wav', -9],
  [5624, 'sfx_sparkle.wav', -9],
  [5669, 'sfx_ding.wav', -9],
];

fs.writeFileSync('d:/官号口播视频/temp/bili_sfx_hook.json', JSON.stringify(biliHook, null, 2));
fs.writeFileSync('d:/官号口播视频/temp/bili_sfx_body.json', JSON.stringify([...base, ...biliBodyExtra], null, 2));
fs.writeFileSync('d:/官号口播视频/temp/xhs_sfx_hook.json', JSON.stringify(xhsHook, null, 2));
fs.writeFileSync('d:/官号口播视频/temp/xhs_sfx_body.json', JSON.stringify([...base, ...xhsBodyExtra], null, 2));
"

node $sfxScript (Join-Path $tmpDir 'bili_sfx_hook.json') $sfxDir 874  (Join-Path $tmpDir 'bili_sfx_hook.wav')
node $sfxScript (Join-Path $tmpDir 'bili_sfx_body.json') $sfxDir 5813 (Join-Path $tmpDir 'bili_sfx_body.wav')
node $sfxScript (Join-Path $tmpDir 'xhs_sfx_hook.json')  $sfxDir 898  (Join-Path $tmpDir 'xhs_sfx_hook.wav')
node $sfxScript (Join-Path $tmpDir 'xhs_sfx_body.json')  $sfxDir 5726 (Join-Path $tmpDir 'xhs_sfx_body.wav')

# Mix B站 Hook Audio (874f = 29.133s)
ffmpeg -y -v warning -i (Join-Path $pubDir 'bili_hook_1080p.mp4') -i (Join-Path $tmpDir 'bili_sfx_hook.wav') -stream_loop -1 -i $bgm `
  -filter_complex `
  "[0:a]aresample=48000,aformat=channel_layouts=stereo,highpass=f=80,asplit=2[v_main][v_sc];`
   [1:a]aresample=48000,aformat=channel_layouts=stereo,volume=+1.5dB[sfx];`
   [2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:29.1333,asetpts=PTS-STARTPTS,volume=-13.8dB,afade=t=in:st=0:d=0.25,afade=t=out:st=28.633:d=0.5[bgm_raw];`
   [bgm_raw][v_sc]sidechaincompress=threshold=0.06:ratio=1.6:attack=30:release=250:makeup=1[bgm_duck];`
   [v_main][sfx][bgm_duck]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.95[out]" `
  -map "[out]" -ar 48000 -ac 2 -c:a pcm_s16le (Join-Path $tmpDir 'bili_audio_hook_mix.wav')

# Mix B站 Body Audio (3632f shared + 2181f tail = 5813f = 193.7667s)
ffmpeg -y -v warning -i $sharedBodyVoice -i (Join-Path $pubDir 'bili_tail_1080p.mp4') -i (Join-Path $tmpDir 'bili_sfx_body.wav') -stream_loop -1 -i $bgm `
  -filter_complex `
  "[0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=end_sample=5811200,asetpts=PTS-STARTPTS[v0];`
   [1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=end_sample=3489600,asetpts=PTS-STARTPTS[v1];`
   [v0][v1]concat=n=2:v=0:a=1,highpass=f=80,asplit=2[v_main][v_sc];`
   [2:a]aresample=48000,aformat=channel_layouts=stereo,volume=+1.5dB[sfx];`
   [3:a]aresample=48000,aformat=channel_layouts=stereo,atrim=32.0:225.7667,asetpts=PTS-STARTPTS,volume=-13.8dB,afade=t=in:st=0:d=0.3,afade=t=out:st=193.0667:d=0.7[bgm_raw];`
   [bgm_raw][v_sc]sidechaincompress=threshold=0.06:ratio=1.6:attack=30:release=250:makeup=1[bgm_duck];`
   [v_main][sfx][bgm_duck]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.95[out]" `
  -map "[out]" -ar 48000 -ac 2 -c:a pcm_s16le (Join-Path $tmpDir 'bili_audio_body_mix.wav')

# Mix 小红书 Hook Audio (898f = 29.933s)
ffmpeg -y -v warning -i (Join-Path $pubDir 'xhs_hook_1080p.mp4') -i (Join-Path $tmpDir 'xhs_sfx_hook.wav') -stream_loop -1 -i $bgm `
  -filter_complex `
  "[0:a]aresample=48000,aformat=channel_layouts=stereo,highpass=f=80,asplit=2[v_main][v_sc];`
   [1:a]aresample=48000,aformat=channel_layouts=stereo,volume=+1.5dB[sfx];`
   [2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:29.9333,asetpts=PTS-STARTPTS,volume=-13.8dB,afade=t=in:st=0:d=0.25,afade=t=out:st=29.433:d=0.5[bgm_raw];`
   [bgm_raw][v_sc]sidechaincompress=threshold=0.06:ratio=1.6:attack=30:release=250:makeup=1[bgm_duck];`
   [v_main][sfx][bgm_duck]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.95[out]" `
  -map "[out]" -ar 48000 -ac 2 -c:a pcm_s16le (Join-Path $tmpDir 'xhs_audio_hook_mix.wav')

# Mix 小红书 Body Audio (3632f shared + 2094f tail = 5726f = 190.8667s)
ffmpeg -y -v warning -i $sharedBodyVoice -i (Join-Path $pubDir 'xhs_tail_1080p.mp4') -i (Join-Path $tmpDir 'xhs_sfx_body.wav') -stream_loop -1 -i $bgm `
  -filter_complex `
  "[0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=end_sample=5811200,asetpts=PTS-STARTPTS[v0];`
   [1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=end_sample=3350400,asetpts=PTS-STARTPTS[v1];`
   [v0][v1]concat=n=2:v=0:a=1,highpass=f=80,asplit=2[v_main][v_sc];`
   [2:a]aresample=48000,aformat=channel_layouts=stereo,volume=+1.5dB[sfx];`
   [3:a]aresample=48000,aformat=channel_layouts=stereo,atrim=32.0:222.8667,asetpts=PTS-STARTPTS,volume=-13.8dB,afade=t=in:st=0:d=0.3,afade=t=out:st=190.1667:d=0.7[bgm_raw];`
   [bgm_raw][v_sc]sidechaincompress=threshold=0.06:ratio=1.6:attack=30:release=250:makeup=1[bgm_duck];`
   [v_main][sfx][bgm_duck]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.95[out]" `
  -map "[out]" -ar 48000 -ac 2 -c:a pcm_s16le (Join-Path $tmpDir 'xhs_audio_body_mix.wav')

Write-Host '=== [2/6] Bundling Remotion once for both platforms ==='
Set-Location $remDir
$bundleDir = Join-Path $tmpDir 'bili_xhs_bundle'
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $bundleDir
npx remotion bundle src/index.ts --public-dir=public_xiangsu_v3 --out-dir=$bundleDir

Write-Host '=== [3/6] Rendering B站 Toy 4K Sequences (Hook 874f + TopBar 3511f + Tail 2302f) ==='
$bHookSeq = Join-Path $tmpDir 'bili_hook_4k_seq'
$bBarSeq  = Join-Path $tmpDir 'bili_bar_4k_seq'
$bTailSeq = Join-Path $tmpDir 'bili_tail_4k_seq'
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $bHookSeq, $bBarSeq, $bTailSeq
npx remotion render $bundleDir Video1BiliHookV3   $bHookSeq --sequence --scale=2 --image-format=jpeg --jpeg-quality=94 --concurrency=6 --gl=angle
npx remotion render $bundleDir Video1BiliTopBarV3 $bBarSeq  --sequence --scale=2 --image-format=jpeg --jpeg-quality=95 --concurrency=6 --gl=angle
npx remotion render $bundleDir Video1BiliTailV3   $bTailSeq --sequence --scale=2 --image-format=jpeg --jpeg-quality=94 --concurrency=6 --gl=angle

Write-Host '=== [4/6] Single-Pass 4K Concat for B站 Toy ==='
$bFinal = Join-Path $outDir '项素实验室_视频1_2027新岁求签_B站Toy_V1_4K终版.mp4'
ffmpeg -y -v warning `
  -framerate 30 -i "$bHookSeq\element-%03d.jpeg" `
  -i (Join-Path $tmpDir 'bili_audio_hook_mix.wav') `
  -i $intro4k `
  -i $sharedBody4k `
  -framerate 30 -i "$bBarSeq\element-%04d.jpeg" `
  -framerate 30 -i "$bTailSeq\element-%04d.jpeg" `
  -i (Join-Path $tmpDir 'bili_audio_body_mix.wav') `
  -i $outro4k `
  -filter_complex `
  "[0:v]scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p,setpts=PTS-STARTPTS[hv];`
   [3:v]trim=start_frame=0:end_frame=3511,setpts=PTS-STARTPTS[b0_raw];`
   [4:v]scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p,setpts=PTS-STARTPTS[bar];`
   [b0_raw][bar]overlay=x=2500:y=0:shortest=1[b0];`
   [5:v]scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p,setpts=PTS-STARTPTS[b1];`
   [b0][b1]concat=n=2:v=1:a=0[bv];`
   [hv][1:a][2:v][2:a][bv][6:a][7:v][7:a]concat=n=4:v=1:a=1[v][a];`
   [a]loudnorm=I=-16:TP=-1.5:LRA=11[anorm]" `
  -map "[v]" -map "[anorm]" `
  -c:v libx264 -crf 17 -preset veryfast -pix_fmt yuv420p -r 30 `
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 `
  -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +write_colr+faststart $bFinal
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $bHookSeq, $bBarSeq, $bTailSeq

Write-Host '=== [5/6] Rendering 小红书小工具 4K Sequences (Hook 898f + TopBar 3511f + Tail 2215f) ==='
$xHookSeq = Join-Path $tmpDir 'xhs_hook_4k_seq'
$xBarSeq  = Join-Path $tmpDir 'xhs_bar_4k_seq'
$xTailSeq = Join-Path $tmpDir 'xhs_tail_4k_seq'
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $xHookSeq, $xBarSeq, $xTailSeq
npx remotion render $bundleDir Video1XhsHookV3   $xHookSeq --sequence --scale=2 --image-format=jpeg --jpeg-quality=94 --concurrency=6 --gl=angle
npx remotion render $bundleDir Video1XhsTopBarV3 $xBarSeq  --sequence --scale=2 --image-format=jpeg --jpeg-quality=95 --concurrency=6 --gl=angle
npx remotion render $bundleDir Video1XhsTailV3   $xTailSeq --sequence --scale=2 --image-format=jpeg --jpeg-quality=94 --concurrency=6 --gl=angle

Write-Host '=== [6/6] Single-Pass 4K Concat for 小红书小工具 + QA Strips ==='
$xFinal = Join-Path $outDir '项素实验室_视频1_2027新岁求签_小红书小工具_V1_4K终版.mp4'
ffmpeg -y -v warning `
  -framerate 30 -i "$xHookSeq\element-%03d.jpeg" `
  -i (Join-Path $tmpDir 'xhs_audio_hook_mix.wav') `
  -i $intro4k `
  -i $sharedBody4k `
  -framerate 30 -i "$xBarSeq\element-%04d.jpeg" `
  -framerate 30 -i "$xTailSeq\element-%04d.jpeg" `
  -i (Join-Path $tmpDir 'xhs_audio_body_mix.wav') `
  -i $outro4k `
  -filter_complex `
  "[0:v]scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p,setpts=PTS-STARTPTS[hv];`
   [3:v]trim=start_frame=0:end_frame=3511,setpts=PTS-STARTPTS[b0_raw];`
   [4:v]scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p,setpts=PTS-STARTPTS[bar];`
   [b0_raw][bar]overlay=x=2500:y=0:shortest=1[b0];`
   [5:v]scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p,setpts=PTS-STARTPTS[b1];`
   [b0][b1]concat=n=2:v=1:a=0[bv];`
   [hv][1:a][2:v][2:a][bv][6:a][7:v][7:a]concat=n=4:v=1:a=1[v][a];`
   [a]loudnorm=I=-16:TP=-1.5:LRA=11[anorm]" `
  -map "[v]" -map "[anorm]" `
  -c:v libx264 -crf 17 -preset veryfast -pix_fmt yuv420p -r 30 `
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 `
  -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +write_colr+faststart $xFinal
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $xHookSeq, $xBarSeq, $xTailSeq

# 6-point QA contact sheets
ffmpeg -y -v warning -ss 1.5 -i $bFinal -ss 14.0 -i $bFinal -ss 45.0 -i $bFinal -ss 162.0 -i $bFinal -ss 205.0 -i $bFinal -ss 222.0 -i $bFinal `
  -filter_complex "[0:v]scale=640:360[a];[1:v]scale=640:360[b];[2:v]scale=640:360[c];[3:v]scale=640:360[d];[4:v]scale=640:360[e];[5:v]scale=640:360[f];[a][b][c]hstack=inputs=3[top];[d][e][f]hstack=inputs=3[bot];[top][bot]vstack=inputs=2" `
  -frames:v 1 -q:v 3 (Join-Path $tmpDir 'qa_bili_4k_strip6.jpg')

ffmpeg -y -v warning -ss 1.5 -i $xFinal -ss 11.0 -i $xFinal -ss 45.0 -i $xFinal -ss 162.0 -i $xFinal -ss 209.0 -i $xFinal -ss 221.0 -i $xFinal `
  -filter_complex "[0:v]scale=640:360[a];[1:v]scale=640:360[b];[2:v]scale=640:360[c];[3:v]scale=640:360[d];[4:v]scale=640:360[e];[5:v]scale=640:360[f];[a][b][c]hstack=inputs=3[top];[d][e][f]hstack=inputs=3[bot];[top][bot]vstack=inputs=2" `
  -frames:v 1 -q:v 3 (Join-Path $tmpDir 'qa_xhs_4k_strip6.jpg')

foreach ($f in @($bFinal, $xFinal)) {
  $info = ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -show_entries format=duration -of csv=p=0 $f
  $mb = [math]::Round((Get-Item $f).Length / 1MB, 2)
  Write-Host "DONE 4K: $f | $info | ${mb} MB"
}
