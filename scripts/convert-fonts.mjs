// Convert TTF fonts in public/fonts to WOFF2 to cut ~70% of font bandwidth.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { dirname } from 'node:path'
import ttf2woff2 from 'ttf2woff2'

const FONTS = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'fonts')
const files = readdirSync(FONTS).filter((f) => f.endsWith('.ttf'))
for (const f of files) {
  const ttf = readFileSync(join(FONTS, f))
  const woff2 = ttf2woff2(ttf)
  const out = f.replace(/\.ttf$/, '.woff2')
  writeFileSync(join(FONTS, out), woff2)
  console.log(`${f}: ${(ttf.length / 1024).toFixed(0)}KB -> ${out}: ${(woff2.length / 1024).toFixed(0)}KB`)
}
console.log('Done. Update fonts.css to use woff2.')
