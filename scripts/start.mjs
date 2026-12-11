import { spawn } from 'node:child_process';
import { parseArgs } from 'node:util';
import { existsSync } from 'node:fs';
try { process.loadEnvFile('.env'); } catch {}
const { values } = parseArgs({ options: { port: { type: 'string' }, hostname: { type: 'string' } } });
const server = '.next/standalone/server.js';
if (!existsSync(server)) throw new Error('Run npm run build before starting the production server.');
const port = values.port ?? process.env.PORT ?? '3000';
if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) throw new Error('Invalid port');
const child = spawn(process.execPath, [server], { stdio: 'inherit', env: { ...process.env, HOSTNAME: values.hostname ?? process.env.LISTEN_HOST ?? '127.0.0.1', PORT: port } });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('exit', code => process.exit(code ?? 0));
