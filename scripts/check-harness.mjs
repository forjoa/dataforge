// Prints the Python harness embedded in public/workers/python-runner.js exactly as the worker
// will run it (template literal evaluated), so CI can syntax-check it:
//   node scripts/check-harness.mjs | python3 -c "import ast, sys; ast.parse(sys.stdin.read())"
// Escapes are easy to get wrong there: "\n" in the JS source becomes a real newline in Python.
import { readFileSync } from 'node:fs'

const source = readFileSync(new URL('../public/workers/python-runner.js', import.meta.url), 'utf8')
const match = source.match(/const HARNESS = `([\s\S]*?)`\n/)
if (!match) throw new Error('HARNESS template not found')
process.stdout.write(new Function(`return \`${match[1]}\``)())
