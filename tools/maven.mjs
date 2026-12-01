import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync, spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const windows = process.platform === 'win32'
const binary = windows ? 'mvn.cmd' : 'mvn'
const wrapper = fileURLToPath(new URL(`../src/be/${windows ? 'mvnw.cmd' : 'mvnw'}`, import.meta.url))
const candidates = [wrapper, process.env.MAVEN_HOME, process.env.M2_HOME]
  .filter(Boolean)
  .map(entry => (entry === wrapper ? wrapper : join(entry, 'bin', binary)))
try {
  candidates.push(
    ...execFileSync(windows ? 'where.exe' : 'which', [binary], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      .trim()
      .split(/\r?\n/),
  )
} catch {
  /* Try IntelliJ's bundled Maven next. */
}
if (windows) {
  const jetbrains = join(process.env.ProgramFiles || 'C:/Program Files', 'JetBrains')
  if (existsSync(jetbrains)) {
    for (const name of readdirSync(jetbrains)) {
      candidates.push(join(jetbrains, name, 'plugins/maven/lib/maven3/bin/mvn.cmd'))
    }
  }
}
const maven = candidates.find(path => existsSync(path))
if (!maven) {
  console.error('Không tìm thấy Maven hoặc src/be/mvnw. Cài JDK 21+ cùng Maven 3.9+ hoặc dùng wrapper trong kho.')
  process.exit(1)
}

const mode = process.argv[2] || 'test'
const tasks = {
  test: ['-B', '-Dtest.supabaseSchema=true', '-Dcommons-lang3.version=3.18.0', '-Dnet.bytebuddy.experimental=true', 'test'],
  package: ['-B', 'package', '-DskipTests'],
  run: ['-B', 'spring-boot:run'],
  bridge: [
    '-B',
    '-Dtest.supabaseSchema=true',
    '-Dcommons-lang3.version=3.18.0',
    '-Dnet.bytebuddy.experimental=true',
    'test-compile',
    'exec:java',
    '-Dexec.mainClass=vn.edu.uit.se358.summercampaign.Hm1BrowserBridge',
    '-Dexec.classpathScope=test',
  ],
}
if (!Object.hasOwn(tasks, mode)) {
  console.error('Chế độ hợp lệ: test, package, run, bridge')
  process.exit(1)
}
const extraArgs = process.argv.slice(3).filter(arg => /^[A-Za-z0-9_.,:=/-]+$/.test(arg))
const finalArgs = [...tasks[mode], ...extraArgs]

const command = windows ? process.env.ComSpec || 'cmd.exe' : maven
const args = windows ? ['/d', '/s', '/c', `""${maven}" ${finalArgs.join(' ')}"`] : finalArgs
const child = spawn(command, args, {
  cwd: fileURLToPath(new URL('../src/be/', import.meta.url)),
  stdio: 'inherit',
  windowsVerbatimArguments: windows,
  windowsHide: true,
})
child.on('error', error => {
  console.error(error.message)
  process.exitCode = 1
})
child.on('exit', code => {
  process.exitCode = code ?? 1
})
