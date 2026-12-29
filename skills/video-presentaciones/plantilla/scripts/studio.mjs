// Abre Remotion Studio con el guion activo.
// Uso: npm run studio [-- --guion=contenido/otro.json]
import {spawnSync} from 'node:child_process';
import './comun.mjs';

const {status} = spawnSync('npx', ['remotion', 'studio'], {stdio: 'inherit', shell: true});
process.exit(status ?? 0);
