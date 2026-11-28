import { spawnSync } from 'node:child_process'
import { text } from 'node:stream/consumers'

// O filtro "if" do settings.json também dispara em comando longo que o Claude Code não consegue analisar.
// Por isso o próprio script confere o comando, e uma entrada ilegível conta como "não é commit".
const entrada = await text(process.stdin).then(JSON.parse).catch(() => ({}))
if (!/\bgit\b[^;&|\n]*\bcommit\b/.test(entrada.tool_input?.command ?? '')) process.exit(0)

// shell: no Windows, o npm é um .cmd, e o Node só executa .cmd por um shell.
// stdio 2 e saída 2: o Claude só bloqueia o comando com a saída 2, e o motivo que ele lê vem do stderr.
const opcoes = { cwd: process.env.CLAUDE_PROJECT_DIR, shell: true, stdio: ['ignore', 2, 2] }

console.error('pre-commit: typecheck...')
if (spawnSync('npm run typecheck', opcoes).status !== 0) process.exit(2)

console.error('pre-commit: tests...')
if (spawnSync('npm run test', opcoes).status !== 0) process.exit(2)
