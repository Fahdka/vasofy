/**
 * generate-assets.mjs
 * Generates all Vasofy app icon assets from VasoMascot SVG geometry.
 *
 * Assets generated:
 *  - assets/icon.png                    (1024×1024)  — App icon with gradient bg
 *  - assets/android-icon-foreground.png (512×512)    — Adaptive icon foreground (transparent)
 *  - assets/android-icon-monochrome.png (432×432)    — Themed monochrome (white silhouette)
 *  - assets/notification-icon.png       (432×432)    — Notification status bar (white silhouette)
 *  - assets/splash-icon.png             (1024×1024)  — Launch screen hero (transparent)
 *
 * Geometry faithfully derived from src/components/mascot/VasoMascot.tsx
 */
import sharp from 'sharp';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const ASSETS = path.join(ROOT, 'assets');

// ── Brand Colors ──────────────────────────────────────────────────────────────
const CYAN   = '#06B6D4';
const BLUE   = '#3B82F6';
const SLATE  = '#0F172A';
const SLATE2 = '#1E3A5F';  // mid-depth for richer gradient
const WHITE  = '#FFFFFF';

// ── Vaso Droplet Geometry (viewBox 0 0 100 100 from VasoMascot.tsx) ───────────
// Scale factor is applied per asset size.

/**
 * Build a complete SVG string for an asset.
 * @param {number} size        - Output canvas size in px
 * @param {'icon'|'foreground'|'monochrome'|'splash'} variant
 */
function buildVasoSVG(size, variant) {
  // All paths are authored in a 100×100 coordinate system.
  // We scale uniformly to 'size', with optional padding.

  // For icon & splash: Vaso is large and centered.
  // For foreground adaptive: safe zone = 66% of 512 → ~338px, Vaso in center.
  // For monochrome: pure white silhouette, no gradients.

  const isMonochrome = variant === 'monochrome';
  const isIcon       = variant === 'icon';
  const isSplash     = variant === 'splash';
  const isForeground = variant === 'foreground';

  // Vaso mascot occupies ~76% of the 100×100 coordinate space (x: 12–88, y: 10–92).
  // We want:
  //   • icon/splash:      Vaso = 72% of canvas → scale = size * 0.72 / 100
  //   • foreground:       Vaso must sit within 66% safe zone → scale = size * 0.55 / 100
  //   • monochrome:       Vaso = 80% of canvas → scale = size * 0.80 / 100
  let vasoScale, vasoOffset;

  if (isForeground) {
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

  // Scale a coordinate value
  const s = (v) => (v * vasoScale + vasoOffset).toFixed(3);
  // Scale a distance (no offset)
  const d = (v) => (v * vasoScale).toFixed(3);

  // ── Droplet paths ────────────────────────────────────────────────────────────
  // Body outline & fill (exact from VasoMascot.tsx)
  const bodyPath =
    `M ${s(50)} ${s(12)} C ${s(50)} ${s(12)}, ${s(16)} ${s(52)}, ${s(16)} ${s(66)} ` +
    `C ${s(16)} ${s(82)}, ${s(31)} ${s(92)}, ${s(50)} ${s(92)} ` +
    `C ${s(69)} ${s(92)}, ${s(84)} ${s(82)}, ${s(84)} ${s(66)} ` +
    `C ${s(84)} ${s(52)}, ${s(50)} ${s(12)}, ${s(50)} ${s(12)} Z`;

  // Wave level (inner liquid fill)
  const wavePath =
    `M ${s(21)} ${s(72)} Q ${s(35)} ${s(68)} ${s(50)} ${s(72)} ` +
    `T ${s(79)} ${s(72)} C ${s(82)} ${s(69)} ${s(84)} ${s(66)} ${s(84)} ${s(66)} ` +
    `C ${s(84)} ${s(82)} ${s(69)} ${s(92)} ${s(50)} ${s(92)} ` +
    `C ${s(31)} ${s(92)} ${s(16)} ${s(82)} ${s(16)} ${s(66)} ` +
    `C ${s(16)} ${s(66)} ${s(18)} ${s(69)} ${s(21)} ${s(72)} Z`;

  // Rim highlight (top-left organic curve)
  const rimPath =
    `M ${s(45)} ${s(18)} C ${s(38)} ${s(28)}, ${s(22)} ${s(52)}, ${s(22)} ${s(64)} ` +
    `C ${s(22)} ${s(72)}, ${s(26)} ${s(78)}, ${s(32)} ${s(82)}`;

  // Eyes - neutral state: gentle upward arcs
  const leftEyePath  = `M ${s(33)} ${s(51)} Q ${s(40)} ${s(45)} ${s(47)} ${s(51)}`;
  const rightEyePath = `M ${s(53)} ${s(51)} Q ${s(60)} ${s(45)} ${s(67)} ${s(51)}`;

  // Eye stroke width scales with size
  const eyeStrokeW  = (2.4 * vasoScale).toFixed(2);
  const bodyStrokeW = (2.4 * vasoScale).toFixed(2);
  const rimStrokeW  = (1.8 * vasoScale).toFixed(2);

  // ── Build SVG layers per variant ─────────────────────────────────────────────

  if (isMonochrome) {
    // Android monochrome spec: pure WHITE pixels on TRANSPARENT background only.
    // Android system applies its own tinting color; we must NOT include any non-white.
    // Eyes are "punched out" as transparent holes via SVG mask so that the eye
    // arc shapes appear as cutouts through the white silhouette body.
    const eyeStrokeWide = (eyeStrokeW * 2.5).toFixed(2); // wider for visibility at small sizes
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <!-- Mask: white = show body, black = punch through (transparent holes for eyes) -->
    <mask id="eyeMask">
      <!-- Show everything white by default -->
      <rect width="${size}" height="${size}" fill="white"/>
      <!-- Punch eye holes (black = transparent) -->
      <path d="${leftEyePath}"  fill="none" stroke="black" stroke-width="${eyeStrokeWide}" stroke-linecap="round"/>
      <path d="${rightEyePath}" fill="none" stroke="black" stroke-width="${eyeStrokeWide}" stroke-linecap="round"/>
    </mask>
  </defs>
  <!-- White droplet silhouette with punched-out eyes -->
  <path d="${bodyPath}" fill="${WHITE}" mask="url(#eyeMask)"/>
</svg>`;
  }

  // OPAQUE background variants (icon) or TRANSPARENT variants (foreground, splash)
  const bgOpaque = isIcon;

  // For icon/splash/foreground: Vaso body has a rich cyan gradient fill
  // + a strong glowing outline so Vaso is clearly distinct from the background

  // Unique IDs per size to avoid conflicts if multiple SVGs are embedded
  const uid = `v${size}`;

  const defs = `
  <defs>
    <!-- Background gradient (squircle-ish) for icon only -->
    ${bgOpaque ? `
    <radialGradient id="bg${uid}" cx="40%" cy="35%" r="75%">
      <stop offset="0%"   stop-color="#1E4D7A"/>
      <stop offset="45%"  stop-color="#0B2545"/>
      <stop offset="100%" stop-color="${SLATE}"/>
    </radialGradient>
    <!-- Ambient glow spot top-center -->
    <radialGradient id="bgGlow${uid}" cx="50%" cy="15%" r="45%">
      <stop offset="0%"   stop-color="#06B6D4" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#06B6D4" stop-opacity="0"/>
    </radialGradient>
    ` : ''}

    <!-- Vaso body gradient — cyan top to blue bottom (vertical) -->
    <linearGradient id="bodyGrad${uid}" x1="35%" y1="0%" x2="65%" y2="100%">
      <stop offset="0%"   stop-color="#38BDF8"/>
      <stop offset="40%"  stop-color="${CYAN}"/>
      <stop offset="100%" stop-color="${BLUE}"/>
    </linearGradient>

    <!-- Inner liquid wave gradient -->
    <linearGradient id="waveGrad${uid}" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%"   stop-color="#0E7490" stop-opacity="0.90"/>
      <stop offset="100%" stop-color="${CYAN}"  stop-opacity="0.50"/>
    </linearGradient>

    <!-- Vaso body shadow / depth glow behind it -->
    <filter id="glow${uid}" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="${(size * 0.025).toFixed(1)}" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>`;

  const bg = bgOpaque ? `
  <!-- Opaque dark background -->
  <rect width="${size}" height="${size}" fill="url(#bg${uid})" rx="${(size * 0.22).toFixed(0)}" ry="${(size * 0.22).toFixed(0)}"/>
  <!-- Top ambient glow -->
  <rect width="${size}" height="${size}" fill="url(#bgGlow${uid})" rx="${(size * 0.22).toFixed(0)}" ry="${(size * 0.22).toFixed(0)}"/>
  ` : '';

  // Subtle shadow/glow halo behind Vaso body (makes it pop on transparent bg)
  const halo = !bgOpaque ? `
  <!-- Diffuse cyan halo for contrast on transparent bg -->
  <path d="${bodyPath}" fill="none" stroke="${CYAN}" stroke-width="${(bodyStrokeW * 6).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.12"/>
  <path d="${bodyPath}" fill="none" stroke="${CYAN}" stroke-width="${(bodyStrokeW * 3).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.18"/>
  ` : '';

  const body = `
  <!-- Vaso body fill — bright cyan-blue gradient -->
  <path d="${bodyPath}" fill="url(#bodyGrad${uid})" filter="url(#glow${uid})"/>

  <!-- Inner liquid wave -->
  <path d="${wavePath}" fill="url(#waveGrad${uid})" opacity="0.75"/>

  <!-- Body outline stroke — bold for icon readability at small sizes -->
  <path d="${bodyPath}"
    fill="none"
    stroke="${CYAN}"
    stroke-width="${bodyStrokeW}"
    stroke-linecap="round"
    stroke-linejoin="round"
    opacity="0.9"/>

  <!-- Rim highlight -->
  <path d="${rimPath}"
    fill="none"
    stroke="${WHITE}"
    stroke-width="${rimStrokeW}"
    stroke-linecap="round"
    opacity="0.55"/>

  <!-- Eyes — dark slate for contrast against bright cyan body -->
  <path d="${leftEyePath}"
    fill="none"
    stroke="${SLATE}"
    stroke-width="${(eyeStrokeW * 1.15).toFixed(2)}"
    stroke-linecap="round"
    opacity="0.85"/>
  <path d="${rightEyePath}"
    fill="none"
    stroke="${SLATE}"
    stroke-width="${(eyeStrokeW * 1.15).toFixed(2)}"
    stroke-linecap="round"
    opacity="0.85"/>
  `;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
${defs}
${bg}
${halo}
${body}
</svg>`;
}

// ── Asset Definitions ─────────────────────────────────────────────────────────
const ASSETS_TO_GENERATE = [
  {
    filename: 'icon.png',
    size: 1024,
    variant: 'icon',
    description: 'App icon — gradient bg + Vaso mascot',
  },
  {
    filename: 'android-icon-foreground.png',
    size: 512,
    variant: 'foreground',
    description: 'Android adaptive icon foreground (transparent)',
  },
  {
    filename: 'android-icon-monochrome.png',
    size: 432,
    variant: 'monochrome',
    description: 'Android themed icon monochrome (white silhouette)',
  },
  {
    filename: 'notification-icon.png',
    size: 432,
    variant: 'monochrome',
    description: 'Notification status bar icon (white silhouette)',
  },
  {
    filename: 'splash-icon.png',
    size: 1024,
    variant: 'splash',
    description: 'Splash screen hero mascot (transparent)',
  },
];

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log('🎨 Vasofy Asset Generator');
  console.log('━'.repeat(50));

  const results = [];

  for (const asset of ASSETS_TO_GENERATE) {
    const outputPath = path.join(ASSETS, asset.filename);
    const svgString  = buildVasoSVG(asset.size, asset.variant);

    try {
      const sharpInstance = sharp(Buffer.from(svgString))
        .png({ compressionLevel: 9, adaptiveFiltering: true });

      // Force correct output dimensions (sharp SVG rendering is already sized)
      await sharpInstance
        .resize(asset.size, asset.size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .toFile(outputPath);

      const stat = await fs.stat(outputPath);
      const kb   = (stat.size / 1024).toFixed(1);

      console.log(`✅ ${asset.filename}`);
      console.log(`   ${asset.size}×${asset.size}px  |  ${kb} KB  |  ${asset.description}`);
      results.push({ filename: asset.filename, size: asset.size, kb: parseFloat(kb), ok: true });
    } catch (err) {
      console.error(`❌ FAILED: ${asset.filename} — ${err.message}`);
      results.push({ filename: asset.filename, ok: false, error: err.message });
    }
  }

  console.log('\n━'.repeat(50));
  const ok  = results.filter(r => r.ok).length;
  const bad = results.filter(r => !r.ok).length;
  console.log(`Done: ${ok} succeeded, ${bad} failed.`);

  if (bad > 0) process.exit(1);
}

main();
