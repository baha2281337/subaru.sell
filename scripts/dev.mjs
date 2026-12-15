import { spawn } from 'node:child_process'

const processes = [
  spawn(process.execPath, ['server/index.mjs'], { stdio: 'inherit', env: process.env }),
  spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1'], { stdio: 'inherit', env: process.env }),
]

let shuttingDown = false
function stop(code = 0) {
  if (shuttingDown) return
  shuttingDown = true
  for (const child of processes) {
    if (!child.killed) child.kill('SIGTERM')
  }
  setTimeout(() => process.exit(code), 300)
}

for (const child of processes) {
  child.on('error', (error) => {
    console.error('Не удалось запустить процесс разработки:', error.message)
    stop(1)
  })
  child.on('exit', (code) => {
    if (!shuttingDown && code !== 0) stop(code ?? 1)
  })
}

process.on('SIGINT', () => stop(0))
process.on('SIGTERM', () => stop(0))
