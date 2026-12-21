import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { parseCollection } from './src/lib/parse'

// Checks poems/*.txt before building, and explains any mistake in plain words.
function poemCheck(): Plugin {
  const dir = resolve(__dirname, 'poems')
  const check = () => {
    const problems: string[] = []
    const seen = new Set<number>()
    let count = 0
    let drafts = 0
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.txt'))) {
      const r = parseCollection(f, readFileSync(resolve(dir, f), 'utf8'))
      problems.push(...r.errors)
      for (const p of r.poems) {
        if (seen.has(p.number)) problems.push(`${f}: ${p.number} гэсэн дугаар өөр файлд аль хэдийн байна.`)
        seen.add(p.number)
      }
      count += r.poems.length
      drafts += r.drafts
    }
    if (!count) problems.push('poems/ хавтаст нэг ч шүлэг олдсонгүй.')
    const report = problems.length ? `\nШүлгийн файлд алдаа байна — засаад дахин хадгална уу:\n\n${problems.map((e) => `  – ${e}`).join('\n')}\n` : ''
    return { count, drafts, report }
  }
  let isBuild = false
  return {
    name: 'poem-check',
    configResolved(c) {
      isBuild = c.command === 'build'
    },
    buildStart() {
      const { count, drafts, report } = check()
      if (report && isBuild) this.error(report)
      if (report) this.warn(report)
      else console.log(`\n  ✓ ${count} шүлэг шалгагдлаа${drafts ? ` (${drafts} ноорог нуугдсан)` : ''}\n`)
    },
    configureServer(server) {
      server.watcher.on('all', (_e, file) => {
        if (file.startsWith(dir) && file.endsWith('.txt')) {
          const { report } = check()
          if (report) server.config.logger.warn(report)
        }
      })
    },
  }
}

// `npm run build` produces one self-contained dist/index.html.
export default defineConfig({
  base: './',
  plugins: [poemCheck(), react(), viteSingleFile()],
})
