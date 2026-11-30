const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function generateIcons() {
  const logoPath = path.join(__dirname, '../public/logo.png');
  const iconsDir = path.join(__dirname, '../public/icons');

  if (!fs.existsSync(logoPath)) {
    throw new Error('Logo not found at ' + logoPath);
  }

  // 1. Trim transparent padding from official logo
  const trimmedLogoBuffer = await sharp(logoPath).trim().toBuffer();

  // --- A. Generar icono transparente (purpose: any) ---
  // Este icono se usa para el Splash Screen de Chrome/Android sin ningún borde, squircle ni caja
  const targetWidthTransparent = 400;
  const resizedLogoTransparent = await sharp(trimmedLogoBuffer)
    .resize({ width: targetWidthTransparent })
    .toBuffer();
  
  const metaTrans = await sharp(resizedLogoTransparent).metadata();
  const topTrans = Math.floor((512 - metaTrans.height) / 2);
  const leftTrans = Math.floor((512 - metaTrans.width) / 2);

  const transparent512 = await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 } // 100% transparente
    }
  })
  .composite([{ input: resizedLogoTransparent, top: topTrans, left: leftTrans }])
  .png()
  .toBuffer();

  // Guardar iconos transparentes para Splash Screen y uso general
  fs.writeFileSync(path.join(iconsDir, 'icon-512.png'), transparent512);
  fs.writeFileSync(path.join(iconsDir, 'favicon-512.png'), transparent512);
  console.log('Generated transparent icon-512.png & favicon-512.png');

  // Redimensionar versiones transparentes
  const transparentSizes = [
    { name: 'icon-192.png', size: 192 },
    { name: 'icon-144.png', size: 144 },
    { name: 'icon-96.png', size: 96 },
    { name: 'icon-64.png', size: 64 },
    { name: 'icon-48.png', size: 48 },
  ];

  for (const { name, size } of transparentSizes) {
    const resized = await sharp(transparent512)
      .resize(size, size, { fit: 'contain' })
      .png()
      .toBuffer();
    fs.writeFileSync(path.join(iconsDir, name), resized);
    console.log(`Generated transparent ${name} (${size}x${size})`);
  }

  // --- B. Generar icono maskable para el lanzador de Android (purpose: maskable) ---
  const logoWidthMaskable = 370; // Zona segura 72%
  const resizedLogoMaskable = await sharp(trimmedLogoBuffer)
    .resize({ width: logoWidthMaskable })
    .toBuffer();
  
  const metaMask = await sharp(resizedLogoMaskable).metadata();
  const topMask = Math.floor((512 - metaMask.height) / 2);
  const leftMask = Math.floor((512 - metaMask.width) / 2);

  const maskable512 = await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: { r: 22, g: 101, b: 52, alpha: 1 } // #166534
    }
  })
  .composite([{ input: resizedLogoMaskable, top: topMask, left: leftMask }])
  .png()
  .toBuffer();

  fs.writeFileSync(path.join(iconsDir, 'icon-maskable-512.png'), maskable512);
  console.log('Generated icon-maskable-512.png');

  // Apple touch icon (180x180 con fondo #166534)
  const appleTouch = await sharp(maskable512)
    .resize(180, 180, { fit: 'contain' })
    .png()
    .toBuffer();
  fs.writeFileSync(path.join(iconsDir, 'apple-touch-icon.png'), appleTouch);
  console.log('Generated apple-touch-icon.png (180x180)');

  // Favicon 48x48
  const fav48 = await sharp(maskable512).resize(48, 48).png().toBuffer();
  fs.writeFileSync(path.join(__dirname, '../public/favicon.png'), fav48);
  console.log('Generated public/favicon.png');

  // SVG con icono transparente
  const b64 = transparent512.toString('base64');
  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <image width="512" height="512" href="data:image/png;base64,${b64}"/>
</svg>\n`;
  fs.writeFileSync(path.join(iconsDir, 'icon.svg'), svgContent);
  console.log('Generated public/icons/icon.svg');

  console.log('All icons generated successfully with clean transparency!');
}

generateIcons().catch(err => {
  console.error(err);
  process.exit(1);
});
