import { spawn } from 'node:child_process';
const servers = [];
function shutdown(code) {
  for (const child of servers) child.kill();
  process.exit(code);
}
for (const [cmd, args] of [['php',['-S','127.0.0.1:8000','-t','public']], [process.execPath,['node_modules/vite/bin/vite.js']]]) {
  const child = spawn(cmd,args,{stdio:'inherit'});
  servers.push(child);
  child.on('error', e => { console.error(e.message); shutdown(1); });
  child.on('exit', code => shutdown(code ?? 0));
}
process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
