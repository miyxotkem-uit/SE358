import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const BE_DIR = join(ROOT, 'src', 'be')
const FE_DIR = join(ROOT, 'src', 'fe')
const SUREFIRE_DIR = join(BE_DIR, 'target', 'surefire-reports')
const windows = process.platform === 'win32'
const nodeDir = dirname(process.execPath)
const npmCli = [
  join(nodeDir, 'node_modules', 'npm', 'bin', 'npm-cli.js'),
  join(nodeDir, '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js'),
].find(existsSync)
const fallbackNpmBin = existsSync(join(nodeDir, windows ? 'npm.cmd' : 'npm'))
  ? join(nodeDir, windows ? 'npm.cmd' : 'npm')
  : windows
    ? 'npm.cmd'
    : 'npm'
const fallbackNpxBin = existsSync(join(nodeDir, windows ? 'npx.cmd' : 'npx'))
  ? join(nodeDir, windows ? 'npx.cmd' : 'npx')
  : windows
    ? 'npx.cmd'
    : 'npx'
const pwCli = join(FE_DIR, 'node_modules', '@playwright', 'test', 'cli.js')

const rawArgs = process.argv.slice(2)
const includeE2e = rawArgs.includes('--e2e')
const skipProvider = rawArgs.includes('--skip-provider')
const beExtraArgs = []
for (const arg of rawArgs) {
  if (arg === '--e2e' || arg === '--skip-provider') continue
  if (arg.startsWith('-D') && /^[A-Za-z0-9_.,:=/-]+$/.test(arg)) {
    beExtraArgs.push(arg)
  } else {
    console.warn(`[test-all.mjs] Bỏ qua tham số không hợp lệ hoặc không hỗ trợ: ${arg}`)
  }
}

function resolveNpm(args) {
  return npmCli
    ? { cmd: process.execPath, args: [npmCli, ...args] }
    : { cmd: fallbackNpmBin, args }
}

function resolvePlaywright(args) {
  return existsSync(pwCli)
    ? { cmd: process.execPath, args: [pwCli, ...args] }
    : { cmd: fallbackNpxBin, args: ['playwright', ...args] }
}

function readCmd(cmd, args, cwd = ROOT) {
  try {
    const res = spawnSync(cmd, args, { cwd, encoding: 'utf8', windowsHide: true })
    const text = [res.stdout, res.stderr].filter(Boolean).join('\n').trim()
    return text || '(không xác định)'
  } catch {
    return '(không xác định)'
  }
}

function spawnSpec(cmd, args, cwd, env) {
  const needsShell = windows && /\.(cmd|bat)$/i.test(cmd)
  if (needsShell) {
    return spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', `""${cmd}" ${args.join(' ')}"`], {
      cwd,
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsVerbatimArguments: true,
      windowsHide: true,
    })
  }
  return spawn(cmd, args, {
    cwd,
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  })
}

function runStreaming(cmd, args, cwd = ROOT, env = process.env) {
  return new Promise(resolvePromise => {
    const started = Date.now()
    const child = spawnSpec(cmd, args, cwd, env)
    let out = ''
    child.stdout.on('data', chunk => {
      const s = chunk.toString()
      out += s
      process.stdout.write(s)
    })
    child.stderr.on('data', chunk => {
      const s = chunk.toString()
      out += s
      process.stderr.write(s)
    })
    child.on('error', err => {
      resolvePromise({ code: 1, output: out + '\n' + err.message, ms: Date.now() - started })
    })
    child.on('exit', code => {
      resolvePromise({ code: code ?? 1, output: out, ms: Date.now() - started })
    })
  })
}

function runBuffered(cmd, args, cwd = ROOT, env = process.env) {
  return new Promise(resolvePromise => {
    const started = Date.now()
    const child = spawnSpec(cmd, args, cwd, env)
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', chunk => {
      stdout += chunk.toString()
    })
    child.stderr.on('data', chunk => {
      stderr += chunk.toString()
    })
    child.on('error', err => {
      resolvePromise({ code: 1, stdout, stderr: stderr + '\n' + err.message, ms: Date.now() - started })
    })
    child.on('exit', code => {
      resolvePromise({ code: code ?? 1, stdout, stderr, ms: Date.now() - started })
    })
  })
}

function collectSurefireStats() {
  if (!existsSync(SUREFIRE_DIR)) return null
  const files = readdirSync(SUREFIRE_DIR).filter(f => f.startsWith('TEST-') && f.endsWith('.xml'))
  if (files.length === 0) return null
  let tests = 0
  let errors = 0
  let failures = 0
  let skipped = 0
  for (const file of files) {
    const xml = readFileSync(join(SUREFIRE_DIR, file), 'utf8')
    const match = xml.match(/<testsuite\b[^>]*>/)
    if (!match) continue
    const tag = match[0]
    const attr = name => {
      const m = tag.match(new RegExp(`\\b${name}="(\\d+)"`))
      return m ? Number(m[1]) : 0
    }
    tests += attr('tests')
    errors += attr('errors')
    failures += attr('failures')
    skipped += attr('skipped')
  }
  const failed = errors + failures
  const passed = Math.max(0, tests - failed - skipped)
  return { suites: files.length, tests, passed, failed, skipped }
}

function parseNodeTestStats(output) {
  const num = label => {
    const m = output.match(new RegExp(`(?:ℹ|#)\\s+${label}\\s+(\\d+)`, 'g'))
    if (!m) return 0
    const last = m[m.length - 1].match(/(\d+)/)
    return last ? Number(last[1]) : 0
  }
  const tests = num('tests')
  const pass = num('pass')
  const fail = num('fail')
  const skipped = num('skipped') + num('cancelled') + num('todo')
  return { tests, passed: pass, failed: fail, skipped }
}

function parsePlaywrightJson(stdout) {
  const startIdx = stdout.indexOf('{')
  const endIdx = stdout.lastIndexOf('}')
  if (startIdx < 0 || endIdx <= startIdx) return null
  try {
    const parsed = JSON.parse(stdout.slice(startIdx, endIdx + 1))
    const s = parsed.stats
    if (!s) return null
    return {
      passed: Number(s.expected || 0),
      failed: Number(s.unexpected || 0),
      flaky: Number(s.flaky || 0),
      skipped: Number(s.skipped || 0),
      errors: Array.isArray(parsed.errors) ? parsed.errors.length : 0,
    }
  } catch {
    return null
  }
}

function killTree(pid) {
  if (!pid) return
  if (windows) {
    try {
      execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' })
    } catch {
      /* Process already exited. */
    }
  } else {
    try {
      process.kill(-pid, 'SIGTERM')
    } catch {
      /* Process already exited. */
    }
  }
}

async function runProviderBridge() {
  const started = Date.now()
  const bridge = spawn(process.execPath, [join(ROOT, 'tools', 'maven.mjs'), 'bridge'], {
    cwd: ROOT,
    detached: !windows,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  })

  let bridgeLogs = ''
  let providerUrl = ''
  let ready = false

  try {
    await new Promise((resolveReady, rejectReady) => {
      const timeout = setTimeout(() => {
        rejectReady(new Error('Hết thời gian chờ Hm1BrowserBridge khởi động (120s).'))
      }, 120_000)

      const onData = chunk => {
        const text = chunk.toString()
        bridgeLogs += text
        const urlMatch = bridgeLogs.match(/HM1_BRIDGE_SUPABASE_URL=(http:\/\/127\.0\.0\.1:\d+)/)
        if (urlMatch) providerUrl = urlMatch[1]
        if (bridgeLogs.includes('HM1_BRIDGE_READY:') && providerUrl) {
          ready = true
          clearTimeout(timeout)
          resolveReady()
        }
      }

      bridge.stdout.on('data', onData)
      bridge.stderr.on('data', onData)
      bridge.on('error', err => {
        clearTimeout(timeout)
        rejectReady(err)
      })
      bridge.on('exit', code => {
        if (!ready) {
          clearTimeout(timeout)
          rejectReady(new Error(`Hm1BrowserBridge dừng sớm với mã ${code ?? 1}.`))
        }
      })
    })

    const pwSpec = resolvePlaywright(['test', '--config', 'playwright.provider.config.ts', '--reporter=json'])
    const pwRes = await runBuffered(
      pwSpec.cmd,
      pwSpec.args,
      FE_DIR,
      { ...process.env, HM1_BRIDGE_SUPABASE_URL: providerUrl },
    )
    const stats = parsePlaywrightJson(pwRes.stdout)
    const ms = Date.now() - started
    if (pwRes.code !== 0 || !stats || stats.failed > 0 || stats.errors > 0 || stats.passed === 0) {
      return {
        name: 'Browser Auth/Quyền (AC05)',
        status: 'THẤT BẠI',
        passed: stats?.passed ?? 0,
        failed: stats ? Math.max(stats.failed + stats.errors, pwRes.code !== 0 ? 1 : 0) : 1,
        skipped: stats?.skipped ?? 0,
        ms,
        note: `exit=${pwRes.code}; ${pwRes.stderr.trim() || 'Playwright provider-bridge thất bại'}`,
      }
    }
    return {
      name: 'Browser Auth/Quyền (AC05)',
      status: 'ĐẠT',
      passed: stats.passed,
      failed: 0,
      skipped: stats.skipped,
      ms,
      note: `Hm1BrowserBridge + Chromium (${providerUrl}; flaky=${stats.flaky})`,
    }
  } catch (err) {
    const tail = bridgeLogs.trim().split(/\r?\n/).slice(-10).join(' | ')
    return {
      name: 'Browser Auth/Quyền (AC05)',
      status: 'THẤT BẠI',
      passed: 0,
      failed: 1,
      skipped: 0,
      ms: Date.now() - started,
      note: `${err.message}${tail ? ' :: ' + tail : ''}`,
    }
  } finally {
    killTree(bridge.pid)
  }
}

async function main() {
  const startedAt = new Date()
  const branch = readCmd('git', ['rev-parse', '--abbrev-ref', 'HEAD'])
  const commit = readCmd('git', ['rev-parse', '--short', 'HEAD'])
  const javaVersion = readCmd('java', ['-version']).split(/\r?\n/)[0]

  console.log('========================================================================')
  console.log('SE358 · Kiểm thử hồi quy tổng hợp')
  console.log(`Thời điểm : ${startedAt.toISOString()}`)
  console.log(`Nhánh/SHA : ${branch} @ ${commit}`)
  console.log(`Môi trường: ${process.platform} (${process.arch}) · Node ${process.version} · ${javaVersion}`)
  console.log(`Tùy chọn  : e2e=${includeE2e ? 'BẬT' : 'TẮT (thêm --e2e)'} · provider=${skipProvider ? 'BỎ QUA' : 'BẬT'}`)
  console.log('========================================================================\n')

  const rows = []

  // 1. Backend PostgreSQL (EmbeddedPostgres + MockMvc + concurrency)
  console.log('>>> [1/4] Chạy Backend PostgreSQL integration & controller tests...')
  rmSync(SUREFIRE_DIR, { recursive: true, force: true })
  const beRes = await runStreaming(process.execPath, [join(ROOT, 'tools', 'maven.mjs'), 'test', ...beExtraArgs], ROOT)
  const beStats = collectSurefireStats()
  if (beRes.code !== 0 || !beStats || beStats.failed > 0 || beStats.tests === 0) {
    rows.push({
      name: 'Backend PostgreSQL',
      status: 'THẤT BẠI',
      passed: beStats?.passed ?? 0,
      failed: beStats ? Math.max(beStats.failed, beRes.code !== 0 ? 1 : 0) : 1,
      skipped: beStats?.skipped ?? 0,
      ms: beRes.ms,
      note: `exit=${beRes.code}` + (beStats ? ` (suites=${beStats.suites})` : ' (không tìm thấy Surefire XML)'),
    })
  } else {
    rows.push({
      name: 'Backend PostgreSQL',
      status: 'ĐẠT',
      passed: beStats.passed,
      failed: 0,
      skipped: beStats.skipped,
      ms: beRes.ms,
      note: `${beStats.suites} suites, EmbeddedPostgres + supabaseSchema`,
    })
  }

  // 2. Frontend typecheck + ESLint + unit tests
  console.log('\n>>> [2/4] Chạy Frontend typecheck, ESLint & unit tests...')
  const feStarted = Date.now()
  const typeSpec = resolveNpm(['--prefix', 'src/fe', 'run', 'test:types'])
  const typeRes = await runStreaming(typeSpec.cmd, typeSpec.args, ROOT)
  const lintSpec = resolveNpm(['--prefix', 'src/fe', 'run', 'lint'])
  const lintRes = typeRes.code === 0 ? await runStreaming(lintSpec.cmd, lintSpec.args, ROOT) : null
  const unitSpec = resolveNpm(['--prefix', 'src/fe', 'test'])
  const unitRes =
    typeRes.code === 0 && lintRes.code === 0
      ? await runStreaming(unitSpec.cmd, unitSpec.args, ROOT)
      : null
  const feMs = Date.now() - feStarted

  if (typeRes.code !== 0 || !lintRes || lintRes.code !== 0 || !unitRes || unitRes.code !== 0) {
    const unitStats = unitRes ? parseNodeTestStats(unitRes.output) : { tests: 0, passed: 0, failed: 1, skipped: 0 }
    const stepFail = typeRes.code !== 0 ? 'test:types lỗi' : lintRes.code !== 0 ? 'lint lỗi' : 'unit test lỗi'
    rows.push({
      name: 'Frontend Unit/Types/Lint',
      status: 'THẤT BẠI',
      passed: unitStats.passed,
      failed: Math.max(unitStats.failed, 1),
      skipped: unitStats.skipped,
      ms: feMs,
      note: stepFail,
    })
  } else {
    const unitStats = parseNodeTestStats(unitRes.output)
    const ok = unitStats.tests > 0 && unitStats.failed === 0
    rows.push({
      name: 'Frontend Unit/Types/Lint',
      status: ok ? 'ĐẠT' : 'THẤT BẠI',
      passed: unitStats.passed,
      failed: unitStats.failed,
      skipped: unitStats.skipped,
      ms: feMs,
      note: 'test:types + eslint + node --test',
    })
  }

  // 3. Browser Auth/Permissions Integration (AC05)
  if (skipProvider) {
    rows.push({
      name: 'Browser Auth/Quyền (AC05)',
      status: 'CHƯA THỰC HIỆN',
      passed: 0,
      failed: 0,
      skipped: 0,
      ms: 0,
      note: 'Đã truyền --skip-provider (không tính là đạt)',
    })
  } else {
    console.log('\n>>> [3/4] Chạy Browser Auth/PKCE & Permissions qua Hm1BrowserBridge (AC05)...')
    rows.push(await runProviderBridge())
  }

  // 4. Full Playwright E2E (optional --e2e)
  if (includeE2e) {
    console.log('\n>>> [4/4] Chạy Playwright E2E toàn bộ viewport (--e2e)...')
    const e2eStarted = Date.now()
    const e2eSpec = resolvePlaywright(['test', '--reporter=json'])
    const e2eRes = await runBuffered(e2eSpec.cmd, e2eSpec.args, FE_DIR)
    const stats = parsePlaywrightJson(e2eRes.stdout)
    const e2eMs = Date.now() - e2eStarted
    if (e2eRes.code !== 0 || !stats || stats.failed > 0 || stats.errors > 0 || stats.passed === 0) {
      rows.push({
        name: 'Playwright E2E (UI)',
        status: 'THẤT BẠI',
        passed: stats?.passed ?? 0,
        failed: stats ? Math.max(stats.failed + stats.errors, e2eRes.code !== 0 ? 1 : 0) : 1,
        skipped: stats?.skipped ?? 0,
        ms: e2eMs,
        note: `exit=${e2eRes.code}; ${e2eRes.stderr.trim() || 'Có ca E2E thất bại'}`,
      })
    } else {
      rows.push({
        name: 'Playwright E2E (UI)',
        status: 'ĐẠT',
        passed: stats.passed,
        failed: 0,
        skipped: stats.skipped,
        ms: e2eMs,
        note: `flaky=${stats.flaky}`,
      })
    }
  } else {
    rows.push({
      name: 'Playwright E2E (UI)',
      status: 'CHƯA THỰC HIỆN',
      passed: 0,
      failed: 0,
      skipped: 0,
      ms: 0,
      note: 'Chạy bằng `npm run test:full` hoặc `--e2e` (không tính là đạt)',
    })
  }

  const totalPassed = rows.reduce((sum, r) => sum + r.passed, 0)
  const totalFailed = rows.reduce((sum, r) => sum + r.failed, 0)
  const totalSkipped = rows.reduce((sum, r) => sum + r.skipped, 0)
  const totalSec = ((Date.now() - startedAt.getTime()) / 1000).toFixed(1)
  const hasFailure = rows.some(r => r.status === 'THẤT BẠI') || totalFailed > 0

  console.log('\n========================================================================')
  console.log(`TỔNG KẾT (${branch} @ ${commit}) — Tổng thời gian: ${totalSec}s`)
  for (const r of rows) {
    const sec = (r.ms / 1000).toFixed(1)
    console.log(
      `- ${r.name}: ${r.status} | đạt=${r.passed}, hỏng=${r.failed}, bỏ qua=${r.skipped} (${sec}s) | ${r.note}`,
    )
  }
  console.log(`CỘNG CÁC BỘ ĐÃ CHẠY: đạt=${totalPassed}, hỏng=${totalFailed}, bỏ qua=${totalSkipped}`)
  console.log(`KẾT LUẬN: ${hasFailure ? 'THẤT BẠI' : 'ĐẠT'}`)
  console.log('========================================================================')

  if (hasFailure) {
    process.exitCode = 1
  }
}

main().catch(err => {
  console.error('Lỗi điều phối kiểm thử:', err)
  process.exitCode = 1
})
