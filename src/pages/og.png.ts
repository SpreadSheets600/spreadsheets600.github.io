import path from "node:path";
import sharp from "sharp";

import { profile } from "../data/profile";
export const prerender = true;

const W = 1200;
const H = 630;
const PAD = 80;

// Share images are prerendered at build time from the project root, so these resolve from there.
// sharp/pango cannot load .woff, hence the TTF copies of the site's Poppins.
const BOLD = path.resolve("src/assets/fonts/Poppins-Bold.ttf");
const MEDIUM = path.resolve("src/assets/fonts/Poppins-Medium.ttf");
const escapeMarkup = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const text = (value: string, fontfile: string, size: number, alpha: number, width: number) =>
  sharp({
    text: {
      text: `<span foreground="#ffffff" fgalpha="${alpha}%">${escapeMarkup(value)}</span>`,
      // The Medium file registers as its own family, so it is named as one (trailing comma ends the family list).
      font: fontfile === BOLD ? `Poppins Bold ${size}` : `Poppins Medium, ${size}`,
      fontfile,
      width,
      wrap: "word",
      rgba: true,
      spacing: Math.round(size * 0.15),
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });

// Portfolio mark: a selected spreadsheet cell with its fill handle, over a faint grid.
const background = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#0a0a0a"/>
  <g stroke="#fff" stroke-opacity=".045" stroke-width="1.5">
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${(i + 1) * 120} 0v${H}"/>`).join("")}
    ${Array.from({ length: 4 }, (_, i) => `<path d="M0 ${(i + 1) * 126}h${W}"/>`).join("")}
  </g>
  <rect x="24" y="24" width="${W - 48}" height="${H - 48}" rx="28" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="2"/>
  <g transform="translate(${PAD} ${PAD}) scale(0.75)">
    <rect width="64" height="64" rx="14" fill="#0a0a0a" stroke="#fff" stroke-opacity=".15" stroke-width="2"/>
    <rect x="12.5" y="20.5" width="39" height="23" fill="#fff" fill-opacity=".08" stroke="#fff" stroke-width="4"/>
    <rect x="46" y="38" width="11" height="11" rx="1.5" fill="#fff" stroke="#0a0a0a" stroke-width="2.5"/>
  </g>
</svg>`;

export async function GET() {
  const label = await text(profile.handle, MEDIUM, 22, 60, 720);
  const name = await text(profile.name, BOLD, 84, 100, 700);
  const intro = await text(`I build ${profile.work[0]} ${profile.purpose}`, MEDIUM, 30, 65, 660);
  const domain = await text(new URL(profile.site).hostname, MEDIUM, 22, 45, 700);
  const portrait = await sharp(path.join("public", profile.avatar))
    .resize(300, 300, { kernel: "nearest" })
    .composite([{input: Buffer.from('<svg width="300" height="300"><rect width="300" height="300" rx="36"/></svg>'), blend: "dest-in"}])
    .png().toBuffer();
  const png = await sharp(Buffer.from(background)).composite([
    {input: label.data, left: PAD + 68, top: 93},
    {input: name.data, left: PAD, top: 230},
    {input: intro.data, left: PAD, top: 340},
    {input: domain.data, left: PAD, top: 534},
    {input: portrait, left: 820, top: 165},
  ]).png().toBuffer();
  return new Response(new Uint8Array(png), {headers: {"Content-Type": "image/png"}});
}
