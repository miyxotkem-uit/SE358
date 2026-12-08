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
const pwCli = join(FE_DIR, 'node_modules', '@playwright', 'test', 'cli.js')

const SAFE_ARG = /^[A-Za-z0-9_.,:=\\/+@~ ()-]+$/
const rawArgs = process.argv.slice(2)
const skipProvider = rawArgs.includes('--skip-provider')
const beExtraArgs = []
for (const arg of rawArgs) {
  if (arg === '--skip-provider') continue
  if (arg.startsWith('-D') && SAFE_ARG.test(arg) && !arg.endsWith('\\')) beExtraArgs.push(arg)
  else {
    console.error(`[test-all.mjs] Tham số không hợp lệ hoặc không hỗ trợ: ${arg}`)
    process.exit(1)
  }
}

function readCmd(cmd, args, cwd = ROOT) {
  const res = spawnSync(cmd, args, { cwd, encoding: 'utf8', windowsHide: true })
  return [res.stdout, res.stderr].filter(Boolean).join('\n').trim() || '(không xác định)'
}

function quoteWin(arg) {
  return /[\s()]/.test(arg) ? `"${arg}"` : arg
}

function run(cmd, args, { cwd = ROOT, env = process.env, echo = false } = {}) {
  return new Promise(resolvePromise => {
    const started = Date.now()
    const useShell = windows && /\.(cmd|bat)$/i.test(cmd)
    const child = useShell
      ? spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', `""${cmd}" ${args.map(quoteWin).join(' ')}"`], {
          cwd,
          env,
          stdio: ['ignore', 'pipe', 'pipe'],
          windowsVerbatimArguments: true,
          windowsHide: true,
        })
      : spawn(cmd, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', chunk => {
      const s = chunk.toString()
      stdout += s
      if (echo) process.stdout.write(s)
    })
    child.stderr.on('data', chunk => {
      const s = chunk.toString()
      stderr += s
      if (echo) process.stderr.write(s)
    })
    child.on('error', err => resolvePromise({ code: 1, stdout, stderr: stderr + '\n' + err.message, ms: Date.now() - started }))
    child.on('exit', code => resolvePromise({ code: code ?? 1, stdout, stderr, ms: Date.now() - started }))
  })
}

const runNpm = args => (npmCli ? run(process.execPath, [npmCli, ...args], { echo: true }) : run(windows ? 'npm.cmd' : 'npm', args, { echo: true }))

function collectSurefireStats() {
  if (!existsSync(SUREFIRE_DIR)) return null
  const files = readdirSync(SUREFIRE_DIR).filter(f => f.startsWith('TEST-') && f.endsWith('.xml'))
  if (files.length === 0) return null
  let tests = 0, errors = 0, failures = 0, skipped = 0
  for (const file of files) {
    const tag = readFileSync(join(SUREFIRE_DIR, file), 'utf8').match(/<testsuite\b[^>]*>/)?.[0]
    if (!tag) continue
    const attr = name => Number(tag.match(new RegExp(`\\b${name}="(\\d+)"`))?.[1] ?? 0)
    tests += attr('tests')
    errors += attr('errors')
    failures += attr('failures')
    skipped += attr('skipped')
  }
  const failed = errors + failures
  return { suites: files.length, tests, passed: Math.max(0, tests - failed - skipped), failed, skipped }
}

function parseNodeTestStats(output) {
  const num = label => {
    const matches = output.match(new RegExp(`(?:ℹ|#)\\s+${label}\\s+(\\d+)`, 'g'))
    return matches ? Number(matches[matches.length - 1].match(/(\d+)/)[1]) : 0
  }
  return { tests: num('tests'), passed: num('pass'), failed: num('fail'), skipped: num('skipped') + num('cancelled') + num('todo') }
}

function playwrightRow(name, res, ms, okNote) {
  const start = res.stdout.indexOf('{')
  const end = res.stdout.lastIndexOf('}')
  let stats = null
  if (start >= 0 && end > start) {
    try {
      const parsed = JSON.parse(res.stdout.slice(start, end + 1))
      if (parsed.stats) {
        stats = {
          passed: Number(parsed.stats.expected || 0),
          failed: Number(parsed.stats.unexpected || 0),
          flaky: Number(parsed.stats.flaky || 0),
          skipped: Number(parsed.stats.skipped || 0),
          errors: Array.isArray(parsed.errors) ? parsed.errors.length : 0,
        }
      }
    } catch { /* Handled below as missing/invalid JSON report. */ }
  }
  if (res.code !== 0 || !stats || stats.failed > 0 || stats.errors > 0 || stats.passed === 0) {
    return {
      name,
      status: 'THẤT BẠI',
      passed: stats?.passed ?? 0,
      failed: stats ? Math.max(stats.failed + stats.errors, res.code !== 0 ? 1 : 0) : 1,
      skipped: stats?.skipped ?? 0,
      ms,
      note: `exit=${res.code}; ${res.stderr.trim() || 'Playwright thất bại'}`,
    }
  }
  return { name, status: 'ĐẠT', passed: stats.passed, failed: 0, skipped: stats.skipped, ms, note: `${okNote}; flaky=${stats.flaky}` }
}

function killTree(pid) {
  if (!pid) return
  try {
    if (windows) execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' })
    else process.kill(-pid, 'SIGTERM')
  } catch { /* Process already exited. */ }
}

async function runProviderBridge() {
  const started = Date.now()
  const bridge = spawn(process.execPath, [join(ROOT, 'tools', 'maven.mjs'), 'bridge'], {
    cwd: ROOT,
    detached: !windows,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  })
  let bridgeStopped = false
  const stopBridge = () => {
    if (bridgeStopped) return
    bridgeStopped = true
    killTree(bridge.pid)
  }
  const onSigInt = () => { stopBridge(); process.exit(130) }
  const onSigTerm = () => { stopBridge(); process.exit(143) }
  process.once('SIGINT', onSigInt)
  process.once('SIGTERM', onSigTerm)
  process.once('exit', stopBridge)

  let bridgeLogs = '', providerUrl = '', ready = false
  try {
    await new Promise((resolveReady, rejectReady) => {
      const timeout = setTimeout(() => rejectReady(new Error('Hết thời gian chờ Hm1BrowserBridge khởi động (120s).')), 120_000)
      const onData = chunk => {
        bridgeLogs += chunk.toString()
        providerUrl = bridgeLogs.match(/HM1_BRIDGE_SUPABASE_URL=(http:\/\/127\.0\.0\.1:\d+)/)?.[1] ?? providerUrl
        if (bridgeLogs.includes('HM1_BRIDGE_READY:') && providerUrl) {
          ready = true
          clearTimeout(timeout)
          resolveReady()
        }
      }
      bridge.stdout.on('data', onData)
      bridge.stderr.on('data', onData)
      bridge.on('error', err => { clearTimeout(timeout); rejectReady(err) })
      bridge.on('exit', code => {
        if (!ready) { clearTimeout(timeout); rejectReady(new Error(`Hm1BrowserBridge dừng sớm với mã ${code ?? 1}.`)) }
      })
    })
    const pwArgs = ['test', '--config', 'playwright.provider.config.ts', '--reporter=json']
    const res = existsSync(pwCli)
      ? await run(process.execPath, [pwCli, ...pwArgs], { cwd: FE_DIR, env: { ...process.env, HM1_BRIDGE_SUPABASE_URL: providerUrl } })
      : await run(windows ? 'npx.cmd' : 'npx', ['playwright', ...pwArgs], { cwd: FE_DIR, env: { ...process.env, HM1_BRIDGE_SUPABASE_URL: providerUrl } })
    return playwrightRow('Browser Auth/Quyền (AC05)', res, Date.now() - started, `Hm1BrowserBridge + Chromium (${providerUrl})`)
  } catch (err) {
    const tail = bridgeLogs.trim().split(/\r?\n/).slice(-8).join(' | ')
    return { name: 'Browser Auth/Quyền (AC05)', status: 'THẤT BẠI', passed: 0, failed: 1, skipped: 0, ms: Date.now() - started, note: `${err.message}${tail ? ' :: ' + tail : ''}` }
  } finally {
    process.off('SIGINT', onSigInt)
    process.off('SIGTERM', onSigTerm)
    process.off('exit', stopBridge)
    stopBridge()
  }
}

async function main() {
  const startedAt = new Date()
  const branch = readCmd('git', ['rev-parse', '--abbrev-ref', 'HEAD'])
  const commit = readCmd('git', ['rev-parse', '--short', 'HEAD'])
  const javaVersion = readCmd('java', ['-version']).split(/\r?\n/)[0]

  console.log('========================================================================')
  console.log(`SE358 · Kiểm thử hồi quy tổng hợp (${startedAt.toISOString()})`)
  console.log(`Nhánh/SHA : ${branch} @ ${commit}`)
  console.log(`Môi trường: ${process.platform} (${process.arch}) · Node ${process.version} · ${javaVersion}`)
  console.log(`Tùy chọn  : provider=${skipProvider ? 'BỎ QUA' : 'BẬT'}`)
  console.log('========================================================================\n')

  const rows = []

  console.log('>>> [1/3] Chạy Backend PostgreSQL integration & controller tests...')
  rmSync(SUREFIRE_DIR, { recursive: true, force: true })
  const beRes = await run(process.execPath, [join(ROOT, 'tools', 'maven.mjs'), 'test', ...beExtraArgs], { echo: true })
  const beStats = collectSurefireStats()
  const beOk = beRes.code === 0 && beStats && beStats.failed === 0 && beStats.tests > 0
  rows.push({
    name: 'Backend PostgreSQL',
    status: beOk ? 'ĐẠT' : 'THẤT BẠI',
    passed: beStats?.passed ?? 0,
    failed: beStats ? Math.max(beStats.failed, beRes.code !== 0 ? 1 : 0) : 1,
    skipped: beStats?.skipped ?? 0,
    ms: beRes.ms,
    note: beOk ? `${beStats.suites} suites, EmbeddedPostgres + supabaseSchema` : `exit=${beRes.code}${beStats ? ` (suites=${beStats.suites})` : ' (không tìm thấy Surefire XML)'}`,
  })

  console.log('\n>>> [2/3] Chạy Frontend typecheck, ESLint & unit tests...')
  const feStarted = Date.now()
  const typeRes = await runNpm(['--prefix', 'src/fe', 'run', 'test:types'])
  const lintRes = typeRes.code === 0 ? await runNpm(['--prefix', 'src/fe', 'run', 'lint']) : null
  const unitRes = typeRes.code === 0 && lintRes.code === 0 ? await runNpm(['--prefix', 'src/fe', 'test']) : null
  const feMs = Date.now() - feStarted
  const unitStats = unitRes ? parseNodeTestStats(unitRes.stdout + unitRes.stderr) : { tests: 0, passed: 0, failed: 1, skipped: 0 }
  const feOk = typeRes.code === 0 && lintRes?.code === 0 && unitRes?.code === 0 && unitStats.tests > 0 && unitStats.failed === 0
  rows.push({
    name: 'Frontend Unit/Types/Lint',
    status: feOk ? 'ĐẠT' : 'THẤT BẠI',
    passed: unitStats.passed,
    failed: feOk ? 0 : Math.max(unitStats.failed, 1),
    skipped: unitStats.skipped,
    ms: feMs,
    note: feOk ? 'test:types + eslint + node --test' : typeRes.code !== 0 ? 'test:types lỗi' : lintRes?.code !== 0 ? 'lint lỗi' : 'unit test lỗi',
  })

  if (skipProvider) {
    rows.push({ name: 'Browser Auth/Quyền (AC05)', status: 'CHƯA THỰC HIỆN', passed: 0, failed: 0, skipped: 0, ms: 0, note: 'Đã truyền --skip-provider (không tính là đạt)' })
  } else {
    console.log('\n>>> [3/3] Chạy Browser Auth/PKCE & Permissions qua Hm1BrowserBridge (AC05)...')
    rows.push(await runProviderBridge())
  }

  const totalPassed = rows.reduce((sum, r) => sum + r.passed, 0)
  const totalFailed = rows.reduce((sum, r) => sum + r.failed, 0)
  const totalSkipped = rows.reduce((sum, r) => sum + r.skipped, 0)
  const hasFailure = rows.some(r => r.status === 'THẤT BẠI') || totalFailed > 0

  console.log('\n========================================================================')
  console.log(`TỔNG KẾT (${branch} @ ${commit}) — Tổng thời gian: ${((Date.now() - startedAt.getTime()) / 1000).toFixed(1)}s`)
  for (const r of rows) console.log(`- ${r.name}: ${r.status} | đạt=${r.passed}, hỏng=${r.failed}, bỏ qua=${r.skipped} (${(r.ms / 1000).toFixed(1)}s) | ${r.note}`)
  console.log(`CỘNG CÁC BỘ ĐÃ CHẠY: đạt=${totalPassed}, hỏng=${totalFailed}, bỏ qua=${totalSkipped}`)
  console.log(`KẾT LUẬN: ${hasFailure ? 'THẤT BẠI' : 'ĐẠT'}`)
  console.log('========================================================================')
  if (hasFailure) process.exitCode = 1
}

main().catch(err => {
  console.error('Lỗi điều phối kiểm thử:', err)
  process.exitCode = 1
})
