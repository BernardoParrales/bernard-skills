// Genera la narración con edge-tts usando el Python del entorno local (.venv).
// Uso: npm run audio [-- --voz=es-CO-SalomeNeural] [-- --velocidad=+5%] [-- --forzar] [-- --guion=...]
import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {opcion, rutas} from './comun.mjs';

const python = ['.venv/Scripts/python.exe', '.venv/bin/python'].find((p) => existsSync(p));
if (!python) {
  console.error(
    'Falta el entorno de Python. Créalo una vez con:\n' +
      '  py -m venv .venv            (en macOS/Linux: python3 -m venv .venv)\n' +
      '  .venv\\Scripts\\python.exe -m pip install -r requirements.txt',
  );
  process.exit(1);
}

const args = ['scripts/generar_audio.py', '--guion', rutas.guion, '--salida', rutas.narracion, '--audio', rutas.audio];
for (const nombre of ['voz', 'velocidad']) {
  if (typeof opcion(nombre) === 'string') {
    args.push(`--${nombre}=${opcion(nombre)}`);
  }
}
if (opcion('forzar')) {
  args.push('--forzar');
}
const {status} = spawnSync(python, args, {stdio: 'inherit'});
process.exit(status ?? 1);
