/**
 * BISHENG 自用局 · 帧级精准音效轨道合成模板
 * 用法：
 *   node build_sfx_track.mjs <sfxEventsJson> <sfxDir> <totalFrames> <outWav>
 *
 * sfxEventsJson 格式：
 *   [[3, "sfx_impact.wav", -10], [64, "sfx_whoosh.wav", -11], ...]
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const [, , eventsJsonPath, sfxDir, totalFramesArg, outWav] = process.argv;
if (!eventsJsonPath || !sfxDir || !totalFramesArg || !outWav) {
  console.error('Usage: node build_sfx_track.mjs <sfxEventsJson> <sfxDir> <totalFrames> <outWav>');
  process.exit(1);
}

const totalFrames = Number(totalFramesArg);
const totalSamples = totalFrames * 1600;
const totalDur = (totalFrames / 30).toFixed(3);
const sfxEvents = JSON.parse(fs.readFileSync(eventsJsonPath, 'utf8'));

const inputs = ['-f', 'lavfi', '-t', totalDur, '-i', 'anullsrc=r=48000:cl=stereo'];
const filters = [];
const mixLabels = ['[0:a]'];

sfxEvents.forEach(([fr, file, db], i) => {
  const ms = Math.max(0, Math.round((fr / 30) * 1000));
  inputs.push('-i', path.join(sfxDir, file));
  filters.push(
    `[${i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${db}dB,adelay=${ms}|${ms}[s${i}]`,
  );
  mixLabels.push(`[s${i}]`);
});

filters.push(
  `${mixLabels.join('')}amix=inputs=${mixLabels.length}:duration=first:normalize=0,` +
    `alimiter=limit=0.95,atrim=start_sample=0:end_sample=${totalSamples},apad=whole_len=${totalSamples}[sfxout]`,
);

execFileSync(
  'ffmpeg',
  ['-y', '-v', 'error', ...inputs, '-filter_complex', filters.join(';'), '-map', '[sfxout]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', outWav],
  { stdio: 'inherit' },
);

console.log(`SFX track built: ${outWav} (${sfxEvents.length} events, ${totalFrames} frames / ${totalSamples} samples)`);
