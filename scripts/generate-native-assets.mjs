import sharp from 'sharp';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const RES = path.join(ROOT, 'android', 'app', 'src', 'main', 'res');

// Brand colors
const CYAN   = '#06B6D4';
const BLUE   = '#3B82F6';
const SLATE  = '#0F172A';
const WHITE  = '#FFFFFF';

/**
 * Build SVG string for native assets.
 * @param {number} size - Output canvas dimension (px)
 * @param {'icon'|'foreground'|'background'|'monochrome'|'splash'} variant
 */
function buildVasoSVG(size, variant) {
  const isMonochrome = variant === 'monochrome';
  const isIcon       = variant === 'icon';
  const isSplash     = variant === 'splash';
  const isForeground = variant === 'foreground';
  const isBackground = variant === 'background';

  const uid = `v${size}_${variant}`;

  if (isBackground) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <defs>
        <radialGradient id="bg${uid}" cx="50%" cy="30%" r="75%">
          <stop offset="0%" stop-color="#1E4D7A"/>
          <stop offset="50%" stop-color="#0B2545"/>
          <stop offset="100%" stop-color="${SLATE}"/>
        </radialGradient>
        <radialGradient id="bgGlow${uid}" cx="50%" cy="15%" r="50%">
          <stop offset="0%" stop-color="${CYAN}" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="${CYAN}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#bg${uid})"/>
      <rect width="${size}" height="${size}" fill="url(#bgGlow${uid})"/>
    </svg>`;
  }

  let vasoScale, vasoOffset;
  if (isForeground) {
    // 66% safe zone in Android adaptive icons
    vasoScale  = (size * 0.55) / 100;
    vasoOffset = (size - 100 * vasoScale) / 2;
  } else if (isMonochrome) {
    vasoScale  = (size * 0.76) / 100;
    vasoOffset = (size - 100 * vasoScale) / 2;
  } else {
    // icon & splash
    vasoScale  = (size * 0.72) / 100;
    vasoOffset = (size - 100 * vasoScale) / 2;
  }

  const s = (v) => (v * vasoScale + vasoOffset).toFixed(3);

  const bodyPath =
    `M ${s(50)} ${s(12)} C ${s(50)} ${s(12)}, ${s(16)} ${s(52)}, ${s(16)} ${s(66)} ` +
    `C ${s(16)} ${s(82)}, ${s(31)} ${s(92)}, ${s(50)} ${s(92)} ` +
    `C ${s(69)} ${s(92)}, ${s(84)} ${s(82)}, ${s(84)} ${s(66)} ` +
    `C ${s(84)} ${s(52)}, ${s(50)} ${s(12)}, ${s(50)} ${s(12)} Z`;

  const wavePath =
    `M ${s(21)} ${s(72)} Q ${s(35)} ${s(68)} ${s(50)} ${s(72)} ` +
    `T ${s(79)} ${s(72)} C ${s(82)} ${s(69)} ${s(84)} ${s(66)} ${s(84)} ${s(66)} ` +
    `C ${s(84)} ${s(82)} ${s(69)} ${s(92)} ${s(50)} ${s(92)} ` +
    `C ${s(31)} ${s(92)} ${s(16)} ${s(82)} ${s(16)} ${s(66)} ` +
    `C ${s(16)} ${s(66)} ${s(18)} ${s(69)} ${s(21)} ${s(72)} Z`;

  const rimPath =
    `M ${s(45)} ${s(18)} C ${s(38)} ${s(28)}, ${s(22)} ${s(52)}, ${s(22)} ${s(64)} ` +
    `C ${s(22)} ${s(72)}, ${s(26)} ${s(78)}, ${s(32)} ${s(82)}`;

  const leftEyePath  = `M ${s(33)} ${s(51)} Q ${s(40)} ${s(45)} ${s(47)} ${s(51)}`;
  const rightEyePath = `M ${s(53)} ${s(51)} Q ${s(60)} ${s(45)} ${s(67)} ${s(51)}`;

  const eyeStrokeW  = (2.4 * vasoScale).toFixed(2);
  const bodyStrokeW = (2.4 * vasoScale).toFixed(2);
  const rimStrokeW  = (1.8 * vasoScale).toFixed(2);

  if (isMonochrome) {
    // SOLID white silhouette + white eye arcs (NO cutout holes)
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <path d="${bodyPath}" fill="${WHITE}"/>
  <path d="${leftEyePath}" fill="none" stroke="${WHITE}" stroke-width="${(eyeStrokeW * 1.3).toFixed(2)}" stroke-linecap="round"/>
  <path d="${rightEyePath}" fill="none" stroke="${WHITE}" stroke-width="${(eyeStrokeW * 1.3).toFixed(2)}" stroke-linecap="round"/>
</svg>`;
  }

  const bgOpaque = isIcon;

  const defs = `
  <defs>
    ${bgOpaque ? `
    <radialGradient id="bg${uid}" cx="40%" cy="35%" r="75%">
      <stop offset="0%" stop-color="#1E4D7A"/>
      <stop offset="45%" stop-color="#0B2545"/>
      <stop offset="100%" stop-color="${SLATE}"/>
    </radialGradient>
    <radialGradient id="bgGlow${uid}" cx="50%" cy="15%" r="45%">
      <stop offset="0%" stop-color="${CYAN}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${CYAN}" stop-opacity="0"/>
    </radialGradient>
    ` : ''}

    <linearGradient id="bodyGrad${uid}" x1="35%" y1="0%" x2="65%" y2="100%">
      <stop offset="0%" stop-color="#38BDF8"/>
      <stop offset="40%" stop-color="${CYAN}"/>
      <stop offset="100%" stop-color="${BLUE}"/>
    </linearGradient>

    <linearGradient id="waveGrad${uid}" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="#0E7490" stop-opacity="0.90"/>
      <stop offset="100%" stop-color="${CYAN}" stop-opacity="0.50"/>
    </linearGradient>

    <filter id="glow${uid}" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="${(size * 0.025).toFixed(1)}" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>`;

  const bg = bgOpaque ? `
  <rect width="${size}" height="${size}" fill="url(#bg${uid})" rx="${(size * 0.22).toFixed(0)}" ry="${(size * 0.22).toFixed(0)}"/>
  <rect width="${size}" height="${size}" fill="url(#bgGlow${uid})" rx="${(size * 0.22).toFixed(0)}" ry="${(size * 0.22).toFixed(0)}"/>
  ` : '';

  const halo = !bgOpaque ? `
  <path d="${bodyPath}" fill="none" stroke="${CYAN}" stroke-width="${(bodyStrokeW * 5).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.15"/>
  ` : '';

  const body = `
  <path d="${bodyPath}" fill="url(#bodyGrad${uid})" filter="url(#glow${uid})"/>
  <path d="${wavePath}" fill="url(#waveGrad${uid})" opacity="0.75"/>
  <path d="${bodyPath}" fill="none" stroke="${CYAN}" stroke-width="${bodyStrokeW}" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
  <path d="${rimPath}" fill="none" stroke="${WHITE}" stroke-width="${rimStrokeW}" stroke-linecap="round" opacity="0.55"/>
  <path d="${leftEyePath}" fill="none" stroke="${SLATE}" stroke-width="${(eyeStrokeW * 1.15).toFixed(2)}" stroke-linecap="round" opacity="0.85"/>
  <path d="${rightEyePath}" fill="none" stroke="${SLATE}" stroke-width="${(eyeStrokeW * 1.15).toFixed(2)}" stroke-linecap="round" opacity="0.85"/>
  `;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
${defs}
${bg}
${halo}
${body}
</svg>`;
}

// Map densities to dimensions
const DENSITIES = [
  { name: 'mdpi',    launcher: 48,  adaptive: 108, notify: 24, splash: 288 },
  { name: 'hdpi',    launcher: 72,  adaptive: 162, notify: 36, splash: 432 },
  { name: 'xhdpi',   launcher: 96,  adaptive: 216, notify: 48, splash: 576 },
  { name: 'xxhdpi',  launcher: 144, adaptive: 324, notify: 72, splash: 864 },
  { name: 'xxxhdpi', launcher: 192, adaptive: 432, notify: 96, splash: 1152 },
];

async function generateNativeAssets() {
  console.log('🚀 Generating Native Android Assets...');
  const auditList = [];

  for (const d of DENSITIES) {
    const mipmapDir = path.join(RES, `mipmap-${d.name}`);
    const drawableDir = path.join(RES, `drawable-${d.name}`);

    // Mipmap WEBP assets
    const mipmapFiles = [
      { name: 'ic_launcher.webp',            size: d.launcher, variant: 'icon',        format: 'webp' },
      { name: 'ic_launcher_round.webp',      size: d.launcher, variant: 'icon',        format: 'webp' },
      { name: 'ic_launcher_foreground.webp', size: d.adaptive, variant: 'foreground',  format: 'webp' },
      { name: 'ic_launcher_background.webp', size: d.adaptive, variant: 'background',  format: 'webp' },
      { name: 'ic_launcher_monochrome.webp', size: d.adaptive, variant: 'monochrome',  format: 'webp' },
    ];

    for (const f of mipmapFiles) {
      const targetPath = path.join(mipmapDir, f.name);
      const svg = buildVasoSVG(f.size, f.variant);
      await sharp(Buffer.from(svg))
        .webp({ quality: 100, lossless: true })
        .toFile(targetPath);

      auditList.push({
        relPath: `android/app/src/main/res/mipmap-${d.name}/${f.name}`,
        dimensions: `${f.size}×${f.size}`,
        format: f.format,
      });
    }

    // Drawable PNG assets
    const drawableFiles = [
      { name: 'notification_icon.png', size: d.notify, variant: 'monochrome', format: 'png' },
      { name: 'splashscreen_logo.png', size: d.splash, variant: 'splash', format: 'png' },
    ];

    for (const f of drawableFiles) {
      const targetPath = path.join(drawableDir, f.name);
      const svg = buildVasoSVG(f.size, f.variant);
      await sharp(Buffer.from(svg))
        .png({ compressionLevel: 9 })
        .toFile(targetPath);

      auditList.push({
        relPath: `android/app/src/main/res/drawable-${d.name}/${f.name}`,
        dimensions: `${f.size}×${f.size}`,
        format: f.format,
      });
    }
  }

  console.log(`\n🎉 Successfully generated ${auditList.length} native asset files:`);
  console.table(auditList);
}

generateNativeAssets().catch(err => {
  console.error('Failed generating native assets:', err);
  process.exit(1);
});
