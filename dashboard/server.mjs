#!/usr/bin/env node
// 세컨브레인 대시보드: 내 컴퓨터(127.0.0.1)에서만 열리는 웹 화면과, 그 화면이 작업폴더를 읽고 쓰게 해 주는 작은 서버.
// Node.js 20 이상의 기본 모듈만 쓴다(따로 설치할 것 없음). 어떤 AI 도구에서 실행해도 같다.
//   node server.mjs            켜고 브라우저로 연다. 이미 켜져 있으면 브라우저만 연다
//   node server.mjs stop       끈다
//   node server.mjs status     켜져 있는지 본다
//   node server.mjs 깔기 [작업폴더]   작업폴더에 brain 폴더들을 만들고, 대시보드와 찾기 도구를 brain/설정/도구/에 복사한다. ~/.my-brain.json이 없으면 이 작업폴더를 적는다
//   --no-open                  브라우저를 열지 않고 주소만 알려 준다
import { createServer, request } from 'node:http';
import { execFile, spawn } from 'node:child_process';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { openSync, realpathSync } from 'node:fs';
import { access, copyFile, mkdir, readdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, extname, isAbsolute, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), APP = 'my-brain-dashboard', VERSION = 1;
const PORTS = Array.from({ length: 10 }, (_, i) => 4517 + i), WIN = process.platform === 'win32', MAC = process.platform === 'darwin';
const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; font-src https://fonts.gstatic.com https://cdn.jsdelivr.net; img-src data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
const LIMIT = 32 * 1024 * 1024;

const run = (file, args, options = {}) => new Promise((ok, fail) => execFile(file, args, { timeout: 15000, windowsHide: true, ...options }, (e, out) => e ? fail(e) : ok(String(out))));
const there = p => access(p).then(() => true, () => false);
const same = (a, b) => { const x = Buffer.from(String(a ?? '')), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
const flags = s => ({ isFile: s.isFile(), isDirectory: s.isDirectory(), isSymbolicLink: s.isSymbolicLink() });
/** 흔한 설치 자리에서, 없으면 PATH에서 프로그램을 찾는다. Windows는 .exe를 먼저, 없으면 npm이 만든 .cmd를 찾는다 */
async function which(name, list) {
  for (const p of list) if (await there(p)) return p;
  for (const ask of WIN ? [`${name}.exe`, `${name}.cmd`] : [name]) {
    const found = await (WIN ? run('where', [ask]) : run('/bin/sh', ['-c', `command -v ${name}`])).catch(() => '');
    if (found.trim()) return found.trim().split(/\r?\n/)[0];
  }
  return null;
}
/** 실제로 실행할 것: {file, pre}. Windows의 .cmd · .bat은 셸 없이 실행할 수 없고, 셸로 돌리면 요청 글이 명령으로 읽힐 수 있다.
 *  그래서 npm이 만든 .cmd 안에 적힌 실제 프로그램(.exe나 .js)을 찾아 그것을 직접 실행한다. 못 찾으면 null */
export async function unwrap(path) {
  if (!path) return null;
  if (!/\.(cmd|bat)$/i.test(path)) return { file: path, pre: [] };
  const text = await readFile(path, 'utf8').catch(() => ''), target = [...text.matchAll(/"%~?dp0%?\\([^"%]+?\.(?:js|mjs|cjs|exe))"/gi)].at(-1);
  if (!target) return null;
  const full = join(dirname(path), ...target[1].split('\\'));
  if (!await there(full)) return null;
  return /\.exe$/i.test(full) ? { file: full, pre: [] } : { file: process.execPath, pre: [full] };
}
const refuse = text => Object.assign(new Error(`EPERM: ${text}`), { code: 'EPERM' });

/* ── 이 컴퓨터에서 하는 일. 시험에서는 가짜로 바꿔 끼운다 ── */
export const system = {
  home: homedir,
  html: () => readFile(join(HERE, 'index.html'), 'utf8'),
  /** 스킬 단추를 돌릴 AI 도구: {kind: 'claude' | 'codex' | 'hermes', path, run}. ~/.my-brain.json의 "AI"에 적힌 것을 먼저 찾는다.
   *  path는 화면이 실행을 부탁할 때 쓰는 이름이고, run은 서버가 실제로 실행하는 것이다. 모두 없으면 null이고, 화면이 AI에 붙여 넣을 말을 준다 */
  async findAI() {
    let want = ''; try { want = String(JSON.parse((await readFile(join(this.home(), '.my-brain.json'), 'utf8')).replace(/^\uFEFF/, '')).AI ?? '').toLowerCase(); } catch { want = ''; }
    const first = /hermes/.test(want) ? 'hermes' : /codex|chatgpt/.test(want) ? 'codex' : 'claude';
    for (const kind of [first, ...['claude', 'codex', 'hermes'].filter(k => k !== first)]) {
      const path = await { claude: () => this.findClaude(), codex: () => this.findCodex(), hermes: () => this.findHermes() }[kind](), runs = await unwrap(path);
      if (runs) return { kind, path, run: runs, ...(kind === 'hermes' ? { home: this.hermesHome() } : {}) };
    }
    return null;
  },
  /** Hermes가 설정 · 스킬 · 예약을 두는 폴더. HERMES_HOME이 있으면 그것, Windows는 %LOCALAPPDATA%\hermes, 나머지는 ~/.hermes */
  hermesHome() {
    const set = String(process.env.HERMES_HOME ?? '').trim();
    if (set) return resolve(set.replace(/^~(?=$|[\\/])/, this.home()));
    return WIN ? join(process.env.LOCALAPPDATA || join(this.home(), 'AppData', 'Local'), 'hermes') : join(this.home(), '.hermes');
  },
  findHermes() { const home = this.home(); return which('hermes', WIN ? [join(process.env.LOCALAPPDATA || join(home, 'AppData', 'Local'), 'hermes', 'bin', 'hermes.exe'), join(home, '.local', 'bin', 'hermes.exe')] : [join(home, '.local/bin/hermes'), '/opt/homebrew/bin/hermes', '/usr/local/bin/hermes']); },
  findCodex() { const home = this.home(); return which('codex', WIN ? [join(process.env.LOCALAPPDATA || join(home, 'AppData', 'Local'), 'Programs', 'OpenAI', 'Codex', 'bin', 'codex.exe')] : [join(home, '.local/bin/codex'), '/opt/homebrew/bin/codex', '/usr/local/bin/codex']); },
  async findClaude() {
    const home = this.home(), found = await which('claude', WIN ? [join(home, '.local', 'bin', 'claude.exe')] : [join(home, '.local/bin/claude'), '/opt/homebrew/bin/claude', '/usr/local/bin/claude', join(home, '.claude/local/claude')]);
    if (found) return found;
    // 터미널용이 없으면 Claude 데스크톱 앱에 들어 있는 것을 쓴다
    const base = WIN ? join(home, 'AppData/Roaming/Claude/claude-code') : join(home, 'Library/Application Support/Claude/claude-code'), inner = WIN ? 'claude.exe' : 'claude.app/Contents/MacOS/claude';
    const folders = async dir => (await readdir(dir, { withFileTypes: true }).catch(() => [])).filter(e => e.isDirectory()).map(e => join(dir, e.name)).sort((a, b) => b.localeCompare(a, 'en', { numeric: true }));
    for (const version of await folders(base)) for (const dir of [version, ...await folders(version)]) if (await there(join(dir, inner))) return join(dir, inner);
    return null;
  },
  spawn: (command, args, options) => spawn(command, args, { ...options, windowsHide: true }),
  /** how: open(파일 열기) · show(폴더에서 보기) · browser(주소 열기) */
  reveal(how, target) {
    const [file, args] = MAC ? ['open', how === 'show' ? ['-R', target] : [target]] : WIN ? ['explorer.exe', [how === 'show' ? `/select,${target}` : target]] : ['xdg-open', [how === 'show' ? dirname(target) : target]];
    return run(file, args).catch(e => { if (!WIN) throw e; }); // explorer는 잘 열려도 1을 돌려준다
  },
  /** 컴퓨터 휴지통으로. 되살릴 수 있다 */
  async trash(path) {
    if (MAC && await there('/usr/bin/trash')) return void await run('/usr/bin/trash', [path]);
    if (WIN) return void await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', "Add-Type -AssemblyName Microsoft.VisualBasic; [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile($env:MY_BRAIN_TRASH, 'OnlyErrorDialogs', 'SendToRecycleBin')"], { env: { ...process.env, MY_BRAIN_TRASH: path } });
    if (!MAC && await run('gio', ['trash', path]).then(() => true, () => false)) return;
    const bin = MAC ? join(this.home(), '.Trash') : join(this.home(), '.local/share/Trash/files'), name = basename(path), ext = extname(name);
    await rename(path, join(bin, await there(join(bin, name)) ? `${name.slice(0, name.length - ext.length)} ${Date.now()}${ext}` : name));
  }
};

/* ── 대시보드가 열 수 있는 곳: 작업폴더(읽기 · 쓰기)와 스킬 · 예약 작업 목록(읽기). Hermes는 스킬 폴더와 예약 파일만 읽는다(설정 · 비밀 파일은 읽지 않는다) ── */
const norm = p => { const r = resolve(p); return WIN ? r.toLowerCase() : r; };
const under = (p, dir) => { const a = norm(p), b = norm(dir); return a === b || a.startsWith(b.endsWith(sep) ? b : b + sep); };
async function places(sys) {
  const home = resolve(sys.home()), file = join(home, '.my-brain.json'); let root = '';
  try { root = String(JSON.parse((await readFile(file, 'utf8')).replace(/^\uFEFF/, '')).폴더 ?? '').trim().replace(/[\\/]+$/, ''); } catch { root = ''; }
  // 홈이나 그 위 폴더를 작업폴더로 적었으면 열지 않는다
  if (!root || !isAbsolute(root) || under(home, root)) root = '';
  const read = [file, join(home, '.claude', 'skills'), join(home, '.claude', 'scheduled-tasks'), join(home, 'Library', 'Application Support', 'Claude', 'claude-code-sessions'), join(home, 'AppData', 'Roaming', 'Claude', 'claude-code-sessions'), join(home, '.agents', 'skills'), join(sys.hermesHome(), 'skills'), join(sys.hermesHome(), 'cron', 'jobs.json')];
  return { home, root: root && resolve(root), read };
}
async function check(sys, path, write) {
  const { home, root, read } = await places(sys), raw = String(path ?? ''), full = resolve(raw === '~' || /^~[\\/]/.test(raw) ? join(home, raw.slice(1)) : raw);
  if (!isAbsolute(raw.replace(/^~/, home))) throw refuse(`전체 경로가 아닙니다 (${raw})`);
  if ((root && under(full, root)) || (!write && read.some(d => under(full, d)))) return full;
  throw refuse(`대시보드는 작업폴더 밖을 ${write ? '고칠' : '읽을'} 수 없습니다 (${raw})`);
}

/* ── 스킬 실행: 화면이 시킨 Claude Code · Codex · Hermes를 작업폴더에서 돌리고, 나온 글을 화면으로 흘려보낸다 ── */
function jobsOf(sys) {
  const jobs = new Map(), ai = () => sys.findAI();
  return {
    ai,
    async start(command, args, cwd) {
      const found = await ai(), { root } = await places(sys);
      if (!found || command !== found.path) throw refuse('이 컴퓨터의 Claude Code · Codex · Hermes만 실행할 수 있습니다');
      if (!root || norm(String(cwd)) !== norm(root)) throw refuse('작업폴더에서만 실행할 수 있습니다');
      // 확인 없이 아무 명령이나 돌게 하는 방법은 받지 않는다
      if (!Array.isArray(args) || args.some(a => typeof a !== 'string' || /dangerously|bypass|yolo|accept-hooks/i.test(a))) throw refuse('허용하지 않는 실행 방법입니다');
      const env = { ...process.env }; delete env.HERMES_YOLO_MODE;
      const child = sys.spawn(found.run.file, [...found.run.pre, ...args], { cwd: root, env }), id = randomBytes(8).toString('hex'), job = { child, events: [], subs: new Set(), done: false };
      const push = e => { if (job.done) return; if (e.t === 'close' || e.t === 'error') { job.done = true; setTimeout(() => jobs.delete(id), 600000).unref?.(); } job.events.push(e); for (const s of job.subs) s(e); };
      child.stdout?.setEncoding?.('utf8'); child.stderr?.setEncoding?.('utf8');
      child.stdout?.on('data', d => push({ t: 'out', d: String(d) })); child.stderr?.on('data', d => push({ t: 'err', d: String(d) }));
      child.on('error', e => push({ t: 'error', d: e.message })); child.on('close', code => push({ t: 'close', d: code }));
      jobs.set(id, job); return id;
    },
    get(id) { const job = jobs.get(String(id)); if (!job) throw new Error('끝났거나 없는 실행입니다.'); return job; }
  };
}

export function dashboard(more = {}) {
  const sys = { ...system, ...more }, key = randomBytes(24).toString('hex'), jobs = jobsOf(sys);
  const OPS = {
    readFile: async (p, enc) => readFile(await check(sys, p), enc || 'utf8'),
    writeFile: async (p, data) => { if (typeof data !== 'string') throw new Error('글만 쓸 수 있습니다.'); await writeFile(await check(sys, p, true), data, 'utf8'); },
    exists: async p => { const full = await check(sys, p).catch(() => null); return full ? there(full) : false; },
    readdir: async p => (await readdir(await check(sys, p), { withFileTypes: true })).map(e => ({ name: e.name, ...flags(e) })),
    stat: async p => { const s = await stat(await check(sys, p)); return { size: s.size, mtimeMs: s.mtimeMs, birthtimeMs: s.birthtimeMs, ...flags(s) }; },
    trashItem: async p => { const full = await check(sys, p, true), { root } = await places(sys); if (norm(full) === norm(root)) throw refuse('작업폴더는 지울 수 없습니다'); await sys.trash(full); },
    openPath: async p => { await sys.reveal('open', await check(sys, p)); },
    showItemInFolder: async p => { await sys.reveal('show', await check(sys, p)); },
    platform: async () => process.platform,
    homedir: async () => resolve(sys.home()),
    hermesHome: async () => sys.hermesHome(),
    findAI: () => jobs.ai(),
    spawn: (command, args, cwd) => jobs.start(command, args, cwd),
    stdin: async (id, text) => { const { child } = jobs.get(id); await new Promise((ok, fail) => child.stdin.write(String(text), e => e ? fail(e) : ok())); },
    stdinEnd: async id => { jobs.get(id).child.stdin.end(); },
    kill: async id => { const job = jobs.get(id); if (!job.done) job.child.kill(); },
    /** 화면이 서버가 꺼졌을 때 보여 줄 다시 켜는 명령 */
    about: async () => ({ command: `node "${fileURLToPath(import.meta.url)}"` })
  };
  const server = createServer(async (req, res) => {
    const port = server.address()?.port, hosts = [`127.0.0.1:${port}`, `localhost:${port}`];
    const send = (code, type, body, extra = {}) => { if (res.headersSent) return res.end(); res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra }); res.end(body); };
    try {
      // 다른 이름으로 들어온 요청(DNS 리바인딩)과 다른 사이트에서 온 요청은 받지 않는다
      if (!hosts.includes(req.headers.host)) return send(403, 'text/plain; charset=utf-8', '');
      const path = req.url.split('?')[0];
      if (req.method === 'GET' && path === '/health') return send(200, 'application/json', JSON.stringify({ app: APP, version: VERSION, pid: process.pid }));
      if (req.method === 'GET' && path === '/favicon.ico') return send(204, 'text/plain', '');
      if (req.method === 'GET' && path === '/') return send(200, 'text/html; charset=utf-8', (await sys.html()).replace('<head>', () => `<head>\n<meta name="my-brain-key" content="${key}">`), { 'content-security-policy': CSP, 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY' });
      if (req.method !== 'POST' || !['/rpc', '/stream'].includes(path)) return send(404, 'text/plain; charset=utf-8', '');
      const origin = req.headers.origin, site = req.headers['sec-fetch-site'];
      if ((origin && !hosts.map(h => `http://${h}`).includes(origin)) || (site && site !== 'same-origin') || !same(req.headers['x-my-brain-key'], key)) return send(403, 'text/plain; charset=utf-8', '');
      let raw = '', size = 0; for await (const chunk of req) { size += chunk.length; if (size > LIMIT) return send(413, 'text/plain; charset=utf-8', ''); raw += chunk; }
      const body = JSON.parse(raw || '{}');
      if (path === '/stream') { // 실행 중인 스킬의 글을 한 줄씩(JSON) 흘려보낸다
        const job = jobs.get(body.id); res.writeHead(200, { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
        const write = e => { res.write(`${JSON.stringify(e)}\n`); if (e.t === 'close' || e.t === 'error') { job.subs.delete(write); res.end(); } };
        for (const e of job.events) write(e);
        if (!job.done) { job.subs.add(write); res.on('close', () => job.subs.delete(write)); }
        return;
      }
      if (!Object.hasOwn(OPS, body.op)) return send(404, 'text/plain; charset=utf-8', '');
      send(200, 'application/json', JSON.stringify({ value: (await OPS[body.op](...(Array.isArray(body.args) ? body.args : []))) ?? null }));
    } catch (e) { send(200, 'application/json', JSON.stringify({ failed: true, code: e.code ?? 'failed', message: String(e.message ?? e) })); }
  });
  return { server, key };
}

/* ── 켜기 · 끄기 ── */
function probe(port) {
  return new Promise(done => {
    const req = request({ host: '127.0.0.1', port, path: '/health', timeout: 1000 }, res => { let t = ''; res.on('data', c => { t += c; }); res.on('end', () => { try { const v = JSON.parse(t); done(v.app === APP ? { ours: true, pid: v.pid } : {}); } catch { done({}); } }); });
    req.on('timeout', () => req.destroy()); req.on('error', e => done(e.code === 'ECONNREFUSED' ? { free: true } : ['EPERM', 'EACCES'].includes(e.code) ? { blocked: true } : {})); req.end();
  });
}
/** 켜져 있는 대시보드, 아니면 비어 있는 포트. 연결 자체가 막혔으면(AI 도구의 샌드박스 등) blocked */
async function look() { let free = null, blocked = false; for (const port of PORTS) { const p = await probe(port); if (p.ours) return { port, pid: p.pid }; free ??= p.free ? port : null; blocked ||= !!p.blocked; } return { free, blocked }; }
const wait = ms => new Promise(r => setTimeout(r, ms)), address = port => `http://127.0.0.1:${port}/`;

/** 작업폴더에 brain 폴더들을 만들고, 대시보드와 찾기 도구를 brain/설정/도구/에 복사한다.
 *  어느 AI의 스킬 폴더에 깔려 있든 모든 AI가 작업폴더 안의 같은 자리(brain/설정/도구/)에서 도구를 부르게 하려는 것이다. 작업폴더의 다른 파일은 건드리지 않는다 */
async function install(target) {
  const root = resolve(target || process.cwd()), home = resolve(homedir());
  if (under(home, root)) return say1('홈 폴더나 그 위 폴더에는 깔지 않습니다. 작업폴더를 따로 만들어 주세요.');
  if (basename(root) === 'brain' || await there(join(root, '목록.yaml'))) return say1('brain 폴더가 아니라 그 위 작업폴더에서 실행해 주세요.');
  const tools = join(root, 'brain', '설정', '도구');
  for (const dir of [join(root, 'brain', '파일'), join(root, 'brain', '외부데이터'), tools, join(root, 'output')]) await mkdir(dir, { recursive: true });
  const find = [join(HERE, 'find.mjs'), join(HERE, '..', '..', 'my-brain-find', 'scripts', 'find.mjs')], from = { 'server.mjs': fileURLToPath(import.meta.url), 'index.html': join(HERE, 'index.html'), 'find.mjs': null };
  for (const p of find) if (!from['find.mjs'] && await there(p)) from['find.mjs'] = p;
  const missing = Object.entries(from).filter(([, p]) => !p).map(([n]) => n);
  if (missing.length) return say1(`복사할 파일을 찾지 못했습니다: ${missing.join(', ')}. my-brain-setup 폴더 바로 옆에 my-brain-find 폴더가 있는지 봐 주세요.`);
  for (const [name, p] of Object.entries(from)) if (norm(p) !== norm(join(tools, name))) await copyFile(p, join(tools, name));
  console.log(`깔았습니다: ${tools}\n대시보드: node "${join(tools, 'server.mjs')}"\n찾기: node "${join(tools, 'find.mjs')}" 맥락 "<질문>"${await remember(root)}`);
}
/** 대시보드 · 예약이 작업폴더를 찾는 ~/.my-brain.json이 없으면 이 작업폴더를 적는다. 홈에 쓰지 못하는 AI(Cowork)를 쓰는 사람이 터미널에서 깔 때를 위한 것이다. 있으면 그대로 둔다 */
async function remember(root) {
  const file = join(homedir(), '.my-brain.json');
  if (await there(file)) return '';
  await writeFile(file, `${JSON.stringify({ 폴더: root })}\n`);
  return `\n작업폴더를 적었습니다: ${file}`;
}
const say1 = text => { console.log(text); process.exitCode = 1; };

async function main(argv) {
  const what = argv.find(a => !a.startsWith('--')) ?? 'start', rest = argv.filter(a => a !== what), open = !argv.includes('--no-open') && what === 'start', log = join(tmpdir(), 'my-brain-dashboard.log');
  if (what === 'serve') { // 앞에서 돌기. start가 이 모양으로 따로 띄운다
    const port = Number(rest.find(a => /^\d+$/.test(a)) ?? PORTS[0]), { server } = dashboard();
    server.listen(port, '127.0.0.1', () => console.log(`mav 대시보드: ${address(port)}`));
    for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { server.close(); process.exit(0); });
    return;
  }
  if (what === '깔기' || what === 'install') return install(rest.find(a => !a.startsWith('--')));
  const at = await look();
  if (!at.port && !at.free && at.blocked) { console.log('이 실행 환경에서는 내 컴퓨터 안의 연결(127.0.0.1)이 막혀 있습니다. AI 도구의 샌드박스 때문이면 샌드박스 밖에서 실행하도록 허락하거나, 터미널에서 직접 실행해 주세요.'); process.exitCode = 1; return; }
  if (what === 'status') return console.log(at.port ? `켜져 있습니다: ${address(at.port)}` : '꺼져 있습니다.');
  if (what === 'stop') {
    if (!at.port) return console.log('꺼져 있습니다.');
    process.kill(at.pid, 'SIGTERM'); for (let i = 0; i < 50 && (await probe(at.port)).ours; i++) await wait(100);
    return console.log((await probe(at.port)).ours ? '끄지 못했습니다.' : '껐습니다.');
  }
  if (what !== 'start') { console.log('쓰는 법: node server.mjs [stop | status | 깔기 <작업폴더>] [--no-open]'); process.exitCode = 1; return; }
  let port = at.port;
  if (!port) {
    if (!at.free) { console.log(`비어 있는 포트가 없습니다(${PORTS[0]}~${PORTS.at(-1)}). 다른 프로그램을 끈 뒤 다시 실행해 주세요.`); process.exitCode = 1; return; }
    const out = openSync(log, 'a'), child = spawn(process.execPath, [fileURLToPath(import.meta.url), 'serve', String(at.free)], { detached: true, stdio: ['ignore', out, out], windowsHide: true });
    child.unref(); port = at.free;
    for (let i = 0; i < 80 && !(await probe(port)).ours; i++) await wait(100);
    if (!(await probe(port)).ours) { console.log(`켜지 못했습니다. 기록: ${log}`); process.exitCode = 1; return; }
  }
  if (open) await system.reveal('browser', address(port)).catch(() => console.log('브라우저를 열지 못했습니다. 주소를 브라우저에 붙여 넣어 주세요.'));
  console.log(`${at.port ? '이미 켜져 있습니다' : '켰습니다'}: ${address(port)}`);
}
/** 이 파일을 직접 실행했는지. 바로가기(심볼릭 링크) · Windows 드라이브 글자 대소문자가 달라도 같은 파일로 본다 */
const real = p => { try { return norm(realpathSync(p)); } catch { return norm(p); } };
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) await main(process.argv.slice(2));
