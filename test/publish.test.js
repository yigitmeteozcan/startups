// The robot jobs publish through .github/publish.sh. Somebody else may publish while
// they run: that must neither fail the job nor lose anything.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const git = (cwd, ...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

// A repository with one file, a job's shallow copy of it and somebody else's.
function world(file, text) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'publish-'));
  const at = (who, f = file) => path.join(dir, who, f);
  git(dir, 'init', '-q', '--bare', '-b', 'main', 'hub.git');
  git(dir, 'clone', '-q', 'hub.git', 'other');
  git(path.join(dir, 'other'), 'checkout', '-q', '-B', 'main');
  const other = (f, content) => { fs.mkdirSync(path.dirname(at('other', f)), { recursive: true }); fs.writeFileSync(at('other', f), content); git(path.join(dir, 'other'), 'add', '-A'); git(path.join(dir, 'other'), 'commit', '-q', '-m', 'by hand'); git(path.join(dir, 'other'), 'push', '-q', 'origin', 'main'); };
  other(file, text);
  git(dir, 'clone', '-q', '--depth=1', `file://${dir}/hub.git`, 'job');
  const publish = (env = {}) => {
    const out = path.join(dir, 'out.txt');
    fs.writeFileSync(out, '');
    const r = spawnSync('bash', [path.join(ROOT, '.github/publish.sh'), 'chore: job', file], { cwd: path.join(dir, 'job'), encoding: 'utf8', env: { ...process.env, GITHUB_TOKEN: '', BRANCH: 'main', PAUSE: '0', GITHUB_OUTPUT: out, GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'commit.gpgsign', GIT_CONFIG_VALUE_0: 'false', ...env } });
    return { code: r.status, out: fs.readFileSync(out, 'utf8').trim(), log: r.stdout + r.stderr };
  };
  const online = (f = file) => git(dir, '--git-dir=hub.git', 'show', `main:${f}`);
  return { dir, other, publish, online, write: (t) => fs.writeFileSync(at('job'), t), read: () => fs.readFileSync(at('job'), 'utf8') };
}
const lines = (o) => `{\n${Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}\n`;

test('publish: nothing new is no commit, a change is one', () => {
  const w = world('data/a.json', 'one\n');
  assert.deepEqual([w.publish().code, w.publish().out], [0, '']);
  w.write('two\n');
  assert.equal(w.publish({ QUIET: 'data/a.json' }).out, '');
  assert.equal(w.online(), 'one');
  const r = w.publish();
  assert.deepEqual([r.code, r.out, w.online()], [0, 'pushed=true', 'two'], r.log);
});

test('publish: somebody else published another file meanwhile: both stay', () => {
  const w = world('data/a.json', 'one\n');
  w.write('two\n');
  w.other('data/b.json', 'theirs\n');
  const r = w.publish();
  assert.deepEqual([r.code, r.out, w.online(), w.online('data/b.json')], [0, 'pushed=true', 'two', 'theirs'], r.log);
});

test('publish: the same lines changed meanwhile: what is online stays, and the job fetches again', () => {
  const w = world('data/a.json', 'one\n');
  w.write('two\n');
  w.other('data/a.json', 'three\n');
  const r = w.publish();
  assert.deepEqual([r.code, r.out, w.online(), w.read()], [0, 'again=true', 'three', 'three\n'], r.log);
  w.write('three and two\n');
  assert.equal(w.publish().out, 'pushed=true');
  assert.equal(w.online(), 'three and two');
});

test('publish: website answers are joined with the ones saved meanwhile', () => {
  const file = 'data/_state/websites.json';
  const w = world(file, lines({ 'a.com': { at: '1' }, 'b.com': { at: '1' }, 'c.com': { at: '1' } }));
  w.write(lines({ 'a.com': { at: '2' }, 'b.com': { at: '1' }, 'c.com': { at: '1' }, 'd.com': { at: '2' } }));
  w.other(file, lines({ 'a.com': { at: '1' }, 'aa.com': { at: '3' }, 'b.com': { at: '3' }, 'c.com': { at: '1' }, 'e.com': { at: '3' } }));
  const r = w.publish({ JOIN: path.join(ROOT, 'scripts/join-websites.js') });
  assert.deepEqual([r.code, r.out], [0, 'pushed=true'], r.log);
  assert.deepEqual(JSON.parse(w.online()), { 'a.com': { at: '2' }, 'aa.com': { at: '3' }, 'b.com': { at: '3' }, 'c.com': { at: '1' }, 'd.com': { at: '2' }, 'e.com': { at: '3' } });
});

test('the robot jobs all publish through that script, and one at a time', () => {
  for (const f of ['check-websites', 'update-live', 'update-data']) {
    const y = fs.readFileSync(path.join(ROOT, `.github/workflows/${f}.yml`), 'utf8');
    assert.match(y, /\.github\/publish\.sh "/, f);
    assert.doesNotMatch(y, /git (push|pull|rebase)/, f);
    assert.match(y, /group: update-data\n\s+cancel-in-progress: false/, f);
  }
});
