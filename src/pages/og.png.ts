import path from "node:path";
import sharp from "sharp";

import { profile } from "../data/profile";
export const prerender = true;

// The share image is the home page header as a still: wallpaper, fireflies, portrait and name.
const W = 1200;
const H = 630;
const PAD = 72;
const CELL = 5;
const WALL = "public/img/wall/165.webp";

// Prerendered at build time from the project root, so these resolve from there.
// sharp/pango cannot load .woff, hence the TTF copies of the site's fonts.
const PIXEL = { name: "Jersey 15", file: path.resolve("src/assets/fonts/Jersey15-Regular.ttf") };
const PLAIN = { name: "Poppins Medium", file: path.resolve("src/assets/fonts/Poppins-Medium.ttf") };

const text = (value: string, font: typeof PIXEL, size: number, color: string) =>
  // The trailing comma ends the family list, or pango reads part of the name as a style.
  sharp({ text: { text: `<span foreground="${color}">${value}</span>`, font: `${font.name}, ${size}`, fontfile: font.file, rgba: true } })
    .png()
    .toBuffer({ resolveWithObject: true });

// [x, y, brightness] in cells
const fireflies = [[14, 22, 1], [47, 11, 0.6], [68, 34, 1], [92, 17, 0.8], [118, 40, 0.5], [186, 52, 1], [203, 24, 0.7], [221, 60, 0.8], [229, 13, 1], [166, 74, 0.6], [30, 48, 0.5]];

const shade = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <linearGradient id="g" x2="0" y2="1"><stop offset=".3" stop-color="#0b0b0d" stop-opacity="0"/><stop offset=".75" stop-color="#0b0b0d" stop-opacity=".8"/><stop offset="1" stop-color="#0b0b0d"/></linearGradient>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <g transform="scale(${CELL})" shape-rendering="crispEdges">
    ${fireflies.map(([x, y, lit]) => `<g opacity="${lit}"><path fill="#ffd66e" fill-opacity=".4" d="M${x - 1} ${y}h3v1h-3zM${x} ${y - 1}h1v3h-1z"/><path fill="#ffeeaa" d="M${x} ${y}h1v1h-1z"/></g>`).join("")}
  </g>
</svg>`;

export async function GET() {
  const wall = await sharp(WALL).resize(W, H).png().toBuffer();

  const face = 168;
  const portrait = await sharp(path.join("public", profile.avatar))
    .resize(face, face)
    .composite([{ input: Buffer.from(`<svg width="${face}" height="${face}"><rect width="${face}" height="${face}" rx="20"/></svg>`), blend: "dest-in" }])
    .png()
    .toBuffer();
  const name = await text(profile.name, PIXEL, 150, "#f1f1f3");
  const intro = await text(`I build small tools ${profile.purpose}`, PLAIN, 31, "#f1f1f3");

  const png = await sharp({ create: { width: W, height: H, channels: 3, background: "#0b0b0d" } })
    .composite([
      { input: wall, left: 0, top: 0 },
      { input: Buffer.from(shade), left: 0, top: 0 },
      { input: portrait, left: PAD, top: 206 },
      { input: name.data, left: PAD, top: 408 },
      { input: intro.data, left: PAD, top: H - PAD - intro.info.height },
    ])
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
}
