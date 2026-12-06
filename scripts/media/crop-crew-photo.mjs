#!/usr/bin/env node
/**
 * Turns a team member's raw photo into a site portrait: applies EXIF rotation, crops the given box
 * (choose a 4:5 box with the face in the upper third), caps the height at 1250 px, strips ALL metadata
 * (phone photos can carry GPS), and writes public/media/leap2-crew-<slug>.jpg as mozjpeg.
 *
 *   node scripts/media/crop-crew-photo.mjs "<source.jpg>" <slug> <left> <top> <width> <height>
 *
 * The box is in pixels of the EXIF-rotated image. HEIC is not supported by sharp's prebuilt build;
 * convert it to JPEG first (see CLAUDE.md, "Crew photos"). Afterwards reference
 * '/media/leap2-crew-<slug>.jpg' literally in src/lib/crews.ts and run `npm run media:responsive`.
 */
import sharp from 'sharp'

const [source, slug, ...box] = process.argv.slice(2)
const [left, top, width, height] = box.map(Number)

if (!source || !slug || [left, top, width, height].some((value) => !Number.isInteger(value) || value < 0)) {
  console.error('Usage: node scripts/media/crop-crew-photo.mjs "<source>" <slug> <left> <top> <width> <height>')
  process.exit(1)
}
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  console.error(`Slug must be lowercase words joined by hyphens (got "${slug}"); the Pi's filesystem is case-sensitive.`)
  process.exit(1)
}

const output = `public/media/leap2-crew-${slug}.jpg`
const meta = await sharp(source).rotate().metadata()
console.log(`source ${meta.width}x${meta.height} (before EXIF rotation)`)

const info = await sharp(source)
  .rotate()
  .extract({ left, top, width, height })
  .resize({ height: Math.min(height, 1250) })
  .jpeg({ mozjpeg: true, quality: 82 })
  .toFile(output)

console.log(`${output} ${info.width}x${info.height} ${Math.round(info.size / 1024)} KB, metadata stripped`)
