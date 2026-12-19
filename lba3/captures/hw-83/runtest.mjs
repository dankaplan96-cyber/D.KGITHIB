import { serve } from 'file:///C:/Users/danka/dev/D.KGITHIB/lba3/tools/testlab/engine/server.mjs';
import { spawn } from 'node:child_process';
const [ROOT, TEST, ...rest] = process.argv.slice(2);
const server = await serve(ROOT);
// a save kept by an earlier run (another port: another origin) is moved to this run's origin
import fs from 'node:fs';
if (process.env.LOAD && fs.existsSync(process.env.LOAD)) { const o = new URL(server.url).origin, st = JSON.parse(fs.readFileSync(process.env.LOAD, 'utf8')); for (const x of st.origins || []) x.origin = o; const t = process.env.LOAD.replace(/\.json$/, '') + '.here.json'; fs.writeFileSync(t, JSON.stringify(st)); process.env.LOAD = t; }
const p = spawn(process.execPath, [`C:/Users/danka/dev/lba3-bench/hw154/tests/${TEST}`, ...rest], { cwd: ROOT, env: { ...process.env, GAME_URL: server.url.endsWith('/') ? server.url : server.url + '/' }, stdio: 'inherit' });
p.on('exit', (c) => { server.close?.(); process.exit(c ?? 0); });
