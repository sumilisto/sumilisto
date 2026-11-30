const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function generateIcons() {
  const logoPath = path.join(__dirname, '../public/logo.png');
  const iconsDir = path.join(__dirname, '../public/icons');

  if (!fs.existsSync(logoPath)) {
    throw new Error('Logo not found at ' + logoPath);
  }

  // 1. Trim transparent padding from logo
  const trimmedLogoBuffer = await sharp(logoPath).trim().toBuffer();

  // 2. Base 512x512 icon with #166534 background and official logo centered
  const logoWidth = 390; // ~76% of width for safe-zone maskable compliance
  const resizedLogo = await sharp(trimmedLogoBuffer)
    .resize({ width: logoWidth })
    .toBuffer();
  
  const resizedMeta = await sharp(resizedLogo).metadata();
  const top = Math.floor((512 - resizedMeta.height) / 2);
  const left = Math.floor((512 - resizedMeta.width) / 2);

  const base512 = await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: { r: 22, g: 101, b: 52, alpha: 1 } // #166534
    }
  })
  .composite([{ input: resizedLogo, top, left }])
  .png()
  .toBuffer();

  // Save 512x512
  fs.writeFileSync(path.join(iconsDir, 'favicon-512.png'), base512);
  fs.writeFileSync(path.join(iconsDir, 'icon-512.png'), base512);
  console.log('Generated favicon-512.png & icon-512.png');

  // Sizes to generate
  const sizes = [
    { name: 'icon-192.png', size: 192 },
    { name: 'icon-144.png', size: 144 },
    { name: 'icon-96.png', size: 96 },
    { name: 'icon-64.png', size: 64 },
    { name: 'icon-48.png', size: 48 },
    { name: 'apple-touch-icon.png', size: 180 },
  ];

  for (const { name, size } of sizes) {
    const resized = await sharp(base512)
      .resize(size, size, { fit: 'contain' })
      .png()
      .toBuffer();
    fs.writeFileSync(path.join(iconsDir, name), resized);
    console.log(`Generated ${name} (${size}x${size})`);
  }

  // Update public/favicon.png (48x48)
  const fav48 = await sharp(base512).resize(48, 48).png().toBuffer();
  fs.writeFileSync(path.join(__dirname, '../public/favicon.png'), fav48);
  console.log('Generated public/favicon.png');

  // Update public/icons/icon.svg with embedded base64
  const b64 = base512.toString('base64');
  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <image width="512" height="512" href="data:image/png;base64,${b64}"/>
</svg>\n`;
  fs.writeFileSync(path.join(iconsDir, 'icon.svg'), svgContent);
  console.log('Generated public/icons/icon.svg');

  console.log('All icons generated successfully!');
}

generateIcons().catch(err => {
  console.error(err);
  process.exit(1);
});
