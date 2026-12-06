import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync, spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const windows = process.platform === 'win32'
const binary = windows ? 'mvn.cmd' : 'mvn'
const candidates = [process.env.MAVEN_HOME, process.env.M2_HOME].filter(Boolean).map(home => join(home, 'bin', binary))
try { candidates.push(...execFileSync(windows ? 'where.exe' : 'which', [binary], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().split(/\r?\n/)) } catch { /* Try IntelliJ's bundled Maven next. */ }
if (windows) {
  const jetbrains = join(process.env.ProgramFiles || 'C:/Program Files', 'JetBrains')
  if (existsSync(jetbrains)) for (const name of readdirSync(jetbrains)) candidates.push(join(jetbrains, name, 'plugins/maven/lib/maven3/bin/mvn.cmd'))
}
candidates.push(fileURLToPath(new URL(`../src/be/${windows ? 'mvnw.cmd' : 'mvnw'}`, import.meta.url)))
const maven = candidates.find(path => existsSync(path))
if (!maven) { console.error('Không tìm thấy Maven hoặc src/be/mvnw. Cài Maven 3.9+ và JDK 21+, hoặc đặt MAVEN_HOME.'); process.exit(1) }
const mode = process.argv[2] || 'test'
const tasks = {
  test: ['-B', 'test'],
  package: ['-B', 'package', '-DskipTests'],
  run: ['-B', 'spring-boot:run'],
  bridge: ['-B', 'test-compile', 'exec:java', '-Dexec.mainClass=vn.edu.uit.se358.summercampaign.Hm1BrowserBridge', '-Dexec.classpathScope=test'],
}
if (!Object.hasOwn(tasks, mode)) { console.error('Chế độ hợp lệ: test, package, run, bridge'); process.exit(1) }
const SAFE_ARG = /^[A-Za-z0-9_.,:=\\/+@~ ()-]+$/
const extraArgs = []
for (const arg of process.argv.slice(3)) {
  if (SAFE_ARG.test(arg) && !arg.endsWith('\\')) extraArgs.push(arg)
  else { console.error(`[maven.mjs] Tham số không hợp lệ: ${arg}`); process.exit(1) }
}
const finalArgs = [...tasks[mode], ...extraArgs]
// cmd files require cmd.exe on Windows; quote executable and args containing spaces/parens.
const quoteWin = arg => /[\s()]/.test(arg) ? `"${arg}"` : arg
const command = windows ? (process.env.ComSpec || 'cmd.exe') : maven
const args = windows ? ['/d', '/s', '/c', `""${maven}" ${finalArgs.map(quoteWin).join(' ')}"`] : finalArgs
const child = spawn(command, args, { cwd: fileURLToPath(new URL('../src/be/', import.meta.url)), stdio: 'inherit', windowsVerbatimArguments: windows, windowsHide: true })
child.on('error', error => { console.error(error.message); process.exitCode = 1 })
child.on('exit', code => { process.exitCode = code ?? 1 })
