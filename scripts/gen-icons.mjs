// Generate PWA PNG icons (heart rose) tanpa dep. Jalankan: node scripts/gen-icons.mjs
import { deflateSync } from "node:zlib"
import { writeFileSync } from "node:fs"
import { join } from "node:path"

function crc32(buf) {
  let table = crc32.table || (crc32.table = [])
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[i] = c
  }
  crc32.table = table
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const t = Buffer.from(type, "ascii")
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])))
  return Buffer.concat([len, t, data, crc])
}

function makePng(size, bg, fg) {
  const raw = Buffer.alloc(size * (size * 4 + 1))
  let p = 0
  const R = size * 0.14
  const cx1 = size * 0.34, cx2 = size * 0.66, cy = size * 0.32
  const tipY = size * 0.56, tipW = size * 0.3, nutY = size * 0.32
  for (let y = 0; y < size; y++) {
    raw[p++] = 0
    for (let x = 0; x < size; x++) {
      const d1 = (x - cx1) * (x - cx1) + (y - cy) * (y - cy)
      const d2 = (x - cx2) * (x - cx2) + (y - cy) * (y - cy)
      let heart = d1 < R * R || d2 < R * R
      if (y > nutY && y < tipY) {
        const halfW = tipW * ((y - nutY) / (tipY - nutY))
        if (Math.abs(x - size * 0.5) < halfW) heart = true
      }
      const c = heart ? fg : bg
      raw[p++] = c[0]; raw[p++] = c[1]; raw[p++] = c[2]; raw[p++] = 255
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 6
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ])
}

const out = join(process.cwd(), "public")
const bg = [255, 241, 242], fg = [244, 63, 94]
writeFileSync(join(out, "pwa-192.png"), makePng(192, bg, fg))
writeFileSync(join(out, "pwa-512.png"), makePng(512, bg, fg))
console.log("icons written")