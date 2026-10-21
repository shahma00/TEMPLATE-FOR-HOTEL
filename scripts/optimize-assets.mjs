// One-off asset optimizer: shrinks the heavy public/ assets to cut Netlify bandwidth.
// - Video: re-encode to H.264 + AAC, capped resolution, CRF ~28
// - Images: resize to sane max dimension, re-encode as webp/jpeg with quality
import { execFileSync } from 'node:child_process'
import { existsSync, statSync, renameSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import ffmpegPath from 'ffmpeg-static'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const PUB = join(ROOT, 'public')

const kb = (p) => (statSync(p).size / 1024).toFixed(0) + ' KB'
const log = (...a) => console.log(...a)

// ---------- VIDEO ----------
async function optimizeVideo() {
  const src = join(PUB, 'optimized', 'Entrance-CGtyLu26.mp4')
  if (!existsSync(src)) return
  const tmp = src + '.tmp.mp4'
  log(`\n🎬 video: ${kb(src)} -> re-encoding`)
  execFileSync(ffmpegPath, [
    '-y', '-i', src,
    '-vf', 'scale=-2:720',          // cap height at 720p
    '-c:v', 'libx264', '-crf', '30', '-preset', 'veryslow',
    '-movflags', '+faststart',
    '-an',                          // drop audio (background loop, no sound)
    '-tag:v', 'avc1',
    tmp,
  ], { stdio: 'ignore' })
  renameSync(tmp, src)
  log(`   done: ${kb(src)}`)
}

// ---------- IMAGES ----------
// Resize large images down to a max dimension and re-encode.
async function optimizeImage(file, { maxW = 1600, quality = 82, toWebp = false } = {}) {
  const buf = await sharp(file).resize({ width: maxW, withoutEnlargement: true }).toBuffer()
  const out = toWebp
    ? await sharp(buf).webp({ quality }).toBuffer()
    : await sharp(buf).jpeg({ quality, mozjpeg: true }).toBuffer()
  return out
}

async function processImages() {
  const dir = join(PUB, 'optimized')
  const files = readdirSync(dir)
  for (const f of files) {
    const p = join(dir, f)
    if (!/\.(jpe?g|webp|png)$/i.test(f)) continue
    const before = statSync(p).size
    if (before < 60 * 1024) continue // skip already-small files
    try {
      const isPng = /\.png$/i.test(f)
      const toWebp = !isPng // keep png as-is (none here are png)
      const out = await optimizeImage(p, { maxW: 1600, quality: 80, toWebp })
      writeFileSync(p, out)
      const after = statSync(p).size
      if (after < before) log(`🖼  ${f}: ${(before/1024).toFixed(0)}KB -> ${(after/1024).toFixed(0)}KB`)
      else log(`⏭  ${f}: already optimal (${(before/1024).toFixed(0)}KB)`)
    } catch (e) {
      log(`⚠️  ${f}: ${e.message}`)
    }
  }
}

// ---------- ICONS / FAVICON / LOGO ----------
async function processRootPngs() {
  const targets = [
    { file: 'favicon.png', maxW: 256, quality: 90 },
    { file: 'logo.png', maxW: 512, quality: 85 },
    { file: 'icon-192.png', maxW: 192, quality: 90 },
    { file: 'icon-512.png', maxW: 512, quality: 90 },
  ]
  for (const t of targets) {
    const p = join(PUB, t.file)
    if (!existsSync(p)) continue
    const before = statSync(p).size
    const out = await sharp(p).resize({ width: t.maxW, withoutEnlargement: true }).png({ quality: t.quality, compressionLevel: 9 }).toBuffer()
    writeFileSync(p, out)
    log(`🔧 ${t.file}: ${(before/1024).toFixed(0)}KB -> ${(statSync(p).size/1024).toFixed(0)}KB`)
  }
}

async function main() {
  log('=== Asset optimization ===')
  await processRootPngs()
  await processImages()
  await optimizeVideo()
  log('\n✅ Done. Rebuild with: npm run build')
}

main().catch((e) => { console.error(e); process.exit(1) })
