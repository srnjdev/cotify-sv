import sharp from "sharp";
import * as fontkit from "fontkit";
import { fileURLToPath } from "node:url";
import { writeFileSync } from "node:fs";
const font = fontkit.openSync(
  fileURLToPath(
    new URL("../pdf-service/assets/Inter_700Bold.ttf", import.meta.url),
  ),
);
const glyph = font.glyphForCodePoint("C".codePointAt(0));
const box = glyph.bbox;
const letter = (size, color) => {
  const scale = size / (box.maxY - box.minY);
  const tx = 512 - ((box.minX + box.maxX) * scale) / 2;
  const ty = 512 + ((box.minY + box.maxY) * scale) / 2;
  return `<path fill="${color}" transform="translate(${tx} ${ty}) scale(${scale} ${-scale})" d="${glyph.path.toSVG()}"/>`;
};
const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${body}</svg>`;
const definitions = {
  icon: svg(
    `<path fill="#2667e8" d="M0 0H1024V1024H0Z"/>${letter(500, "white")}`,
  ),
  "android-icon-foreground": svg(letter(370, "white")),
  "android-icon-monochrome": svg(letter(370, "white")),
  "splash-icon": svg(
    `<rect x="112" y="112" width="800" height="800" rx="187" fill="#2667e8"/>${letter(435, "white")}`,
  ),
};
for (const [name, source] of Object.entries(definitions)) {
  writeFileSync(`mobile/assets/${name}.svg`, source);
  await sharp(Buffer.from(source)).png().toFile(`mobile/assets/${name}.png`);
}
await sharp("mobile/assets/icon.png")
  .resize(64, 64)
  .png()
  .toFile("mobile/assets/favicon.png");
console.log(
  "Generated Cotify icon, adaptive foreground, monochrome icon, splash and favicon.",
);
