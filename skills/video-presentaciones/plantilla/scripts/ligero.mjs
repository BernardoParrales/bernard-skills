// Crea una copia más liviana del video, para enviarla: out/video.mp4 -> out/video-ligero.mp4.
// Uso: npm run video:ligero [-- --guion=contenido/otro.json] [-- --vertical] [-- --crf=28]
import {spawnSync} from 'node:child_process';
import {opcion, sufijo} from './comun.mjs';

const base = `out/video${sufijo}${opcion('vertical') ? '-vertical' : ''}`;
const {status} = spawnSync(
  'npx',
  ['remotion', 'ffmpeg', '-y', '-i', `${base}.mp4`, '-c:v', 'libx264', '-crf', String(opcion('crf') ?? 28), '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', `${base}-ligero.mp4`],
  {stdio: 'inherit', shell: true},
);
if (status === 0) console.log(`Listo: ${base}-ligero.mp4`);
process.exit(status ?? 1);
