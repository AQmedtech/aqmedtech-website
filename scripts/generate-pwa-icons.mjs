import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const publicDir = path.resolve(process.cwd(), 'public');
const srcLogo = path.join(publicDir, 'logo.jpg');

if (!fs.existsSync(srcLogo)) {
  console.warn('[PWA Icons] public/logo.jpg not found, skipping icon generation.');
  process.exit(0);
}

const white = { r: 255, g: 255, b: 255, alpha: 1 };

const targets = [
  { file: 'apple-touch-icon.png', inner: 154, pad: 13 }, // 180x180
  { file: 'icon-192.png', inner: 164, pad: 14 },         // 192x192
  { file: 'icon-512.png', inner: 440, pad: 36 },         // 512x512
];

for (const t of targets) {
  const outPath = path.join(publicDir, t.file);
  await sharp(srcLogo)
    .resize(t.inner, t.inner, { fit: 'contain', background: white })
    .extend({ top: t.pad, bottom: t.pad, left: t.pad, right: t.pad, background: white })
    .png()
    .toFile(outPath);
  console.log(`[PWA Icons] Generated ${t.file} (${t.inner + t.pad * 2}x${t.inner + t.pad * 2})`);
}
