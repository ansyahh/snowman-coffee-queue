// Entry for the make.fun bounty "One Image: A Snowman Waiting in Line
// for Hot Coffee" (u-gemsen-one-image-a-snowman-waiting-in-line-for-hot-f65a6588).
//
// The picture is drawn, not loaded: a tiny software rasteriser paints a
// flat cafe scene into a 1024x1024 pixel buffer and a hand-rolled PNG
// encoder (zlib from the standard library) writes it to entry.png.
//
// The joke has to read in one glance, so the composition is kept to
// three beats, left to right: a big patient snowman holding queue
// ticket 42 with a small melt puddle growing under him, one ordinary
// customer ahead of him in the roped queue, and the coffee counter
// with a steaming cup waiting on it under a HOT COFFEE sign. His
// half-closed eyes and hopeful smile say he knows exactly what hot
// coffee does to snow, and he is queuing anyway.
//
// Deterministic, offline, standard library only; the grader runs it
// twice and both runs write identical bytes.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const W = 1024;
const H = 1024;
const px = new Uint8Array(W * H * 3);

type Colour = [number, number, number];
const C = {
  wallTop: [250, 231, 205] as Colour,
  wallBot: [243, 205, 164] as Colour,
  floor: [146, 96, 62] as Colour,
  floorDark: [120, 76, 48] as Colour,
  wood: [110, 68, 40] as Colour,
  woodLight: [166, 110, 66] as Colour,
  cream: [255, 248, 235] as Colour,
  ink: [52, 38, 30] as Colour,
  red: [196, 52, 48] as Colour,
  redDark: [150, 36, 36] as Colour,
  teal: [38, 116, 118] as Colour,
  mustard: [222, 164, 52] as Colour,
  snow: [252, 254, 255] as Colour,
  snowShade: [205, 228, 245] as Colour,
  carrot: [238, 118, 34] as Colour,
  skin: [240, 190, 150] as Colour,
  skin2: [176, 120, 82] as Colour,
  coat: [70, 92, 140] as Colour,
  coat2: [96, 64, 110] as Colour,
  puddle: [150, 205, 235] as Colour,
  steam: [255, 255, 255] as Colour,
  brass: [198, 154, 62] as Colour,
};

function set(x: number, y: number, c: Colour) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function blend(x: number, y: number, c: Colour, a: number) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = Math.round(px[i] * (1 - a) + c[0] * a);
  px[i + 1] = Math.round(px[i + 1] * (1 - a) + c[1] * a);
  px[i + 2] = Math.round(px[i + 2] * (1 - a) + c[2] * a);
}
function rect(x0: number, y0: number, x1: number, y1: number, c: Colour) {
  for (let y = Math.round(y0); y < y1; y++)
    for (let x = Math.round(x0); x < x1; x++) set(x, y, c);
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: Colour) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) set(x, y, c);
    }
}
function circle(cx: number, cy: number, r: number, c: Colour) {
  ellipse(cx, cy, r, r, c);
}
function ring(cx: number, cy: number, r: number, thick: number, c: Colour) {
  for (let y = Math.floor(cy - r - thick); y <= cy + r + thick; y++)
    for (let x = Math.floor(cx - r - thick); x <= cx + r + thick; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (Math.abs(d - r) <= thick / 2) set(x, y, c);
    }
}
function line(x0: number, y0: number, x1: number, y1: number, thick: number, c: Colour) {
  const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) * 2;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    circle(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, thick / 2, c);
  }
}
function arc(cx: number, cy: number, r: number, a0: number, a1: number, thick: number, c: Colour) {
  for (let a = a0; a <= a1; a += 0.01)
    circle(cx + r * Math.cos(a), cy + r * Math.sin(a), thick / 2, c);
}
function triangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: Colour) {
  const minX = Math.floor(Math.min(x0, x1, x2)), maxX = Math.ceil(Math.max(x0, x1, x2));
  const minY = Math.floor(Math.min(y0, y1, y2)), maxY = Math.ceil(Math.max(y0, y1, y2));
  const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
  for (let y = minY; y <= maxY; y++)
    for (let x = minX; x <= maxX; x++) {
      const w0 = ((x1 - x) * (y2 - y) - (x2 - x) * (y1 - y)) / area;
      const w1 = ((x2 - x) * (y0 - y) - (x0 - x) * (y2 - y)) / area;
      const w2 = 1 - w0 - w1;
      if (w0 >= 0 && w1 >= 0 && w2 >= 0) set(x, y, c);
    }
}

// A small 5x7 pixel font, only the glyphs this picture needs.
const FONT: Record<string, string[]> = {
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
};
function text(s: string, x: number, y: number, scale: number, c: Colour) {
  let cx = x;
  for (const ch of s) {
    const glyph = FONT[ch] ?? FONT[' '];
    for (let r = 0; r < 7; r++)
      for (let col = 0; col < 5; col++)
        if (glyph[r][col] === '1')
          rect(cx + col * scale, y + r * scale, cx + (col + 1) * scale, y + (r + 1) * scale, c);
    cx += 6 * scale;
  }
  return cx - x;
}

// --- room -----------------------------------------------------------------
for (let y = 0; y < 790; y++) {
  const t = y / 790;
  const c: Colour = [
    Math.round(C.wallTop[0] + (C.wallBot[0] - C.wallTop[0]) * t),
    Math.round(C.wallTop[1] + (C.wallBot[1] - C.wallTop[1]) * t),
    Math.round(C.wallTop[2] + (C.wallBot[2] - C.wallTop[2]) * t),
  ];
  rect(0, y, W, y + 1, c);
}
rect(0, 790, W, H, C.floor);
for (let i = 0; i < 7; i++) rect(0, 806 + i * 34, W, 810 + i * 34, C.floorDark);
rect(0, 778, W, 792, C.wood);

// window on the left: snow falling outside, the world he came from
rect(56, 120, 300, 430, C.wood);
rect(72, 136, 284, 414, [176, 214, 238]);
rect(172, 136, 184, 414, C.wood);
rect(72, 266, 284, 278, C.wood);
ellipse(140, 420, 62, 18, C.snow);
ellipse(238, 420, 44, 14, C.snow);
rect(56, 414, 72, 430, C.wood);
rect(284, 414, 300, 430, C.wood);
const flakes: Array<[number, number, number]> = [
  [100, 180, 7], [150, 230, 5], [230, 170, 6], [255, 320, 7],
  [110, 340, 5], [205, 300, 5], [140, 150, 4], [250, 240, 4],
];
for (const [x, y, r] of flakes) circle(x, y, r, C.snow);

// hanging sign over the counter
line(760, 0, 760, 96, 6, C.ink);
line(950, 0, 950, 96, 6, C.ink);
rect(688, 96, 1024, 248, C.teal);
rect(688, 96, 1024, 108, C.ink);
const signW = 3 * 6 * 8 - 8;
text('HOT', 856 - signW / 2, 118, 8, C.cream);
const coffeeW = 6 * 6 * 7 - 7;
text('COFFEE', 856 - coffeeW / 2, 186, 7, C.mustard);

// wall clock: he has been waiting a while
circle(520, 196, 62, C.cream);
ring(520, 196, 62, 10, C.wood);
line(520, 196, 520, 152, 8, C.ink);
line(520, 196, 552, 214, 8, C.ink);
circle(520, 196, 8, C.red);

// --- counter and barista ---------------------------------------------------
rect(716, 566, 1024, 900, C.wood);
rect(700, 540, 1024, 574, C.woodLight);
for (let i = 0; i < 4; i++) rect(748 + i * 72, 610, 792 + i * 72, 852, C.floorDark);
// barista behind the counter
circle(918, 392, 46, C.skin2);
arc(918, 384, 46, Math.PI, 2 * Math.PI, 26, C.ink); // hair
rect(866, 438, 970, 548, C.redDark);
rect(892, 438, 944, 548, C.cream); // apron
circle(902, 394, 5, C.ink);
circle(934, 394, 5, C.ink);
arc(918, 404, 18, 0.25, Math.PI - 0.25, 6, C.ink);
line(880, 470, 806, 522, 26, C.redDark); // arm toward the cup
circle(800, 526, 15, C.skin2);
// the steaming cup on the counter, the whole point of the queue
rect(742, 486, 812, 544, C.cream);
rect(742, 486, 812, 500, [92, 54, 32]);
arc(822, 514, 17, -Math.PI / 2, Math.PI / 2, 10, C.cream);
ellipse(777, 552, 52, 9, C.cream);
for (const sx of [756, 780, 800]) {
  for (let y = 470; y > 392; y -= 4)
    circle(sx + Math.sin((470 - y) / 16) * 9, y, 5, C.steam);
}

// --- the customer ahead of him ---------------------------------------------
function customer(cx: number, coat: Colour, skin: Colour, hat: Colour) {
  ellipse(cx, 884, 62, 14, C.floorDark); // shadow
  rect(cx - 34, 700, cx - 6, 880, C.ink); // legs
  rect(cx + 8, 700, cx + 36, 880, C.ink);
  ellipse(cx - 22, 886, 26, 10, C.ink);
  ellipse(cx + 24, 886, 26, 10, C.ink);
  rect(cx - 52, 520, cx + 52, 716, coat); // coat
  ellipse(cx, 716, 52, 18, coat);
  line(cx + 44, 556, cx + 78, 664, 30, coat); // arm
  circle(cx + 80, 672, 15, skin);
  circle(cx, 462, 48, skin); // head
  rect(cx - 52, 400, cx + 52, 436, hat); // hat
  rect(cx - 64, 428, cx + 64, 444, hat);
  circle(cx + 18, 466, 5, C.ink); // eye, glancing back at the snowman
  arc(cx + 16, 478, 14, 0.3, Math.PI - 0.6, 5, C.ink);
}
customer(636, C.coat, C.skin, C.mustard);

// --- the snowman -------------------------------------------------------------
const sx = 330;
ellipse(sx, 902, 190, 34, C.puddle); // the melt puddle, growing
ellipse(sx - 120, 890, 60, 16, C.puddle);
ellipse(sx + 150, 916, 52, 13, C.puddle);
ellipse(sx, 780, 158, 128, C.snow); // base
ellipse(sx, 780, 158, 128, C.snow);
arc(sx, 780, 150, 0.15, Math.PI - 0.15, 14, C.snowShade);
ellipse(sx, 580, 112, 104, C.snow); // belly
arc(sx, 580, 106, 0.2, Math.PI - 0.2, 12, C.snowShade);
circle(sx, 392, 92, C.snow); // head
arc(sx, 392, 86, 0.25, Math.PI - 0.25, 10, C.snowShade);
// buttons
circle(sx, 548, 11, C.ink);
circle(sx, 600, 11, C.ink);
circle(sx, 652, 11, C.ink);
// scarf, knitted red, one end hanging
rect(sx - 88, 452, sx + 88, 500, C.red);
for (let i = 0; i < 6; i++) rect(sx - 88 + i * 30, 452, sx - 76 + i * 30, 500, C.redDark);
rect(sx + 38, 492, sx + 86, 624, C.red);
for (let i = 0; i < 4; i++) rect(sx + 38, 520 + i * 28, sx + 86, 532 + i * 28, C.redDark);
for (let i = 0; i < 4; i++) line(sx + 44 + i * 12, 624, sx + 44 + i * 12, 648, 6, C.red);
// stick arms: one holding his queue ticket up, one politely down
line(sx + 96, 560, sx + 196, 452, 13, C.wood);
line(sx + 196, 452, sx + 232, 420, 9, C.wood);
line(sx + 196, 452, sx + 238, 462, 9, C.wood);
line(sx - 96, 566, sx - 190, 650, 13, C.wood);
line(sx - 190, 650, sx - 228, 632, 9, C.wood);
line(sx - 190, 650, sx - 222, 678, 9, C.wood);
// the ticket, number 42
rect(sx + 196, 372, sx + 282, 436, C.cream);
rect(sx + 196, 372, sx + 282, 384, C.red);
text('42', sx + 210, 388, 6, C.ink);
// face: patient, hopeful, half-melted already
arc(sx - 34, 372, 17, Math.PI * 1.08, Math.PI * 1.92, 8, C.ink); // closed-ish eye
arc(sx + 38, 372, 17, Math.PI * 1.08, Math.PI * 1.92, 8, C.ink);
circle(sx - 34, 380, 6, C.ink);
circle(sx + 38, 380, 6, C.ink);
triangle(sx + 2, 388, sx + 2, 410, sx + 84, 402, C.carrot); // nose, pointing at the coffee
arc(sx + 6, 414, 30, 0.35, Math.PI - 0.9, 8, C.ink); // small hopeful smile
ellipse(sx - 62, 414, 20, 12, [248, 178, 168]); // rosy cheeks
ellipse(sx + 66, 414, 18, 11, [248, 178, 168]);
// a drip, because the cafe is warm
ellipse(sx - 70, 478, 9, 16, C.puddle);
ellipse(sx + 96, 640, 8, 14, C.puddle);

// --- queue rope in the foreground -------------------------------------------
function post(x: number) {
  ellipse(x, 962, 44, 12, C.floorDark);
  rect(x - 9, 824, x + 9, 962, C.brass);
  circle(x, 812, 20, C.brass);
}
post(96);
post(520);
post(884);
for (let x = 96; x <= 520; x += 4) {
  const t = (x - 96) / 424;
  const y = 826 + Math.sin(t * Math.PI) * 52;
  circle(x, y, 11, C.red);
}
for (let x = 520; x <= 884; x += 4) {
  const t = (x - 520) / 364;
  const y = 826 + Math.sin(t * Math.PI) * 52;
  circle(x, y, 11, C.red);
}

// soft vignette so the hero pops
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const d = Math.hypot(x - 470, y - 520) / 760;
    if (d > 0.72) blend(x, y, [70, 40, 24], Math.min(0.22, (d - 0.72) * 0.55));
  }

// --- PNG encoder --------------------------------------------------------------
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++)
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 2; // truecolour RGB
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0; // filter: none
  Buffer.from(px.buffer, y * W * 3, W * 3).copy(raw, y * (1 + W * 3) + 1);
}
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);
if (png.length > 1048576) {
  console.error(`entry.png is ${png.length} bytes, over the 1 MiB gate`);
  process.exit(1);
}
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'entry.png'), png);
console.log(`wrote ${W}x${H} snowman picture (${png.length} bytes) to entry.png`);
