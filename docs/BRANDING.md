# Miko — CatFamily

Original mascot created with the built-in image generation tool on 2026-11-27, then resized and encoded with Sharp for mobile delivery. No owner or pet data was used.

- Source: `assets/branding/miko-original.png` (transparent PNG, retained for future assets).
- App asset: `assets/branding/miko-welcome.webp` (480 × 509, transparent, 28,082 bytes).
- Existing vector app icon: `assets/branding/miko.svg`.

Final generation prompt:

> Create a single original mascot illustration for CatFamily, a warm premium mobile app for caring for domestic cats. Miko is a small adorable rounded ginger and cream kitten with rosy pink inner ears, gentle dark eyes, subtle tabby forehead stripes, soft cream muzzle and belly, short rounded paws, curled tail. Sitting upright, one front paw raised in a friendly welcoming wave. A tiny forest-green bandana with a simple cream heart. Sophisticated soft 3D clay illustration, matte tactile finish, smooth sculpted shapes, warm diffuse studio lighting, charming but calm, not a toy advertisement. Full body centered, generous transparent margin, silhouette fully visible, no ground plane, no background, no text, no letters, no watermark. Palette cream #FAF7F2, warm ginger #E9BC70, blush #E8A6A6, forest green #24594B. Must work at 120px tall in a mobile welcome card. Transparent background.

## 0.2.1 visual language

Vanilla surfaces, blush and peach hero, sage controls, rounded cards and dashed stitching. Miko is reused as a sticker with local SVG heart, sparkle and paw decorations; no new raster asset or external request. Decorative SVGs are hidden from assistive technology. Floating navigation retains generous touch targets and safe-area spacing; the dark palette uses muted warm tones with readable light text.

## 0.5.0 illustration set

Three new transparent original Miko assets were created with the built-in image generation tool, using the original character as a style/identity reference, then optimized with Sharp:

- `assets/branding/miko-reports.webp` — 415 × 440, 22,002 bytes.
- `assets/branding/miko-care.webp` — 415 × 440, 21,738 bytes.
- `assets/branding/miko-food.webp` — 420 × 384, 19,548 bytes.

Sources are sibling `*-original.png` files. Exact final prompts and generation mode are in [IMAGE-PROMPTS.md](IMAGE-PROMPTS.md). The app uses these illustrations in the report hub, statistics, Home entry point and Care banner; they contain no baked-in text, so all six locales share the assets.

Mobile report UI capture: `docs/reports-mobile-dark.png` uses synthetic records and is not a personal user report.
