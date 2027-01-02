// What both guides draw with.
"use strict";

const INK = "#111114";
const BLUE = "#0a7aff";
const GREY = "#e6e7ed";

const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const box = (x, y, w, h, r, fill, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
/** `fit`: squeezed to this width, for a word that would not fit in every font. */
const say = (x, y, text, { size = 14, fill = INK, weight = 400, at = "middle", fit = 0 } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="${at}"${fit ? ` textLength="${fit}" lengthAdjust="spacingAndGlyphs"` : ""}>${esc(text)}</text>`;
const stroke = (d, color = INK, width = 1.9) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

const monkey = (x, y, size) => `<image href="icon.png" x="${x}" y="${y}" width="${size}" height="${size}" clip-path="inset(0 round ${size / 4.5}px)"/>`;
const tailscale = (x, y, size) =>
  box(x, y, size, size, size / 4.5, "#1f1e1e") +
  [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => `<circle cx="${x + size * (0.27 + i * 0.23)}" cy="${y + size * (0.27 + j * 0.23)}" r="${size * 0.075}" fill="${j === 1 || (i === 1 && j === 2) ? "#fff" : "#777"}"/>`)).join("");
const grey = (x, y, w, h = 9) => box(x, y, w, h, h / 2, "#d3d5de");
