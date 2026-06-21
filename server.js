import express from 'express'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PORT = process.env.PORT || 3500
const HOST = process.env.HOST || '0.0.0.0'
const ROOT = join(__dirname, 'dist')

const app = express()

app.use(express.static(ROOT, { index: 'index.html', maxAge: '1d' }))
app.get('*', (_, res) => res.sendFile(join(ROOT, 'index.html')))

createServer(app).listen(PORT, HOST, () => {
  console.log(`\n  PixAUTO  ${'\x1b[1m\x1b[36m'}v${process.env.npm_package_version || '0.5.0'}${'\x1b[0m'}`)
  console.log(`  ${'\x1b[2m'}Serve:${'\x1b[0m'}  ${'\x1b[1m'}http://localhost:${PORT}${'\x1b[0m'}`)
  console.log(`  ${'\x1b[2m'}Quit:${'\x1b[0m'}   Ctrl+C\n`)
})
