// The pictures: what the iPhone shows at each step, drawn here (no screenshots).
// A scene has the words, the drawing (300 x 390) and the spot to tap.
"use strict";

const INK = "#111114";
const BLUE = "#0a7aff";
const GREY = "#e6e7ed";

const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const box = (x, y, w, h, r, fill, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const say = (x, y, text, { size = 14, fill = INK, weight = 400, at = "middle" } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="${at}">${esc(text)}</text>`;
const stroke = (d, color = INK, width = 1.9) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

const clock = (color) => say(44, 27, "9:41", { size: 14, weight: 600, fill: color }) + box(112, 12, 76, 22, 11, "#000") + box(238, 16, 22, 11, 3, "none", `stroke="${color}" stroke-opacity=".5"`) + box(240, 18, 15, 7, 1.5, color) + stroke("M215 24a8 8 0 0 1 12 0M218.5 27a4 4 0 0 1 5 0", color, 1.8);
const handle = (color = INK) => box(100, 378, 100, 4, 2, color);

const shareIcon = (x, y, color = BLUE) => `<g transform="translate(${x} ${y})">${stroke("M-3.5 -3H-7V9H7V-3H3.5M0 3V-10.5M-4 -6.5L0 -10.5L4 -6.5", color)}</g>`;
const plusIcon = (x, y) => box(x - 8, y - 8, 16, 16, 4, "none", `stroke="${INK}" stroke-width="1.7"`) + stroke(`M${x - 4} ${y}h8M${x} ${y - 4}v8`, INK, 1.7);
const plain = (x, y) => box(x - 7, y - 7, 14, 14, 3.5, "none", 'stroke="#9a9ca6" stroke-width="1.6"');
const threeDots = (x, y) => [-6, 0, 6].map((d) => `<circle cx="${x + d}" cy="${y}" r="2.1" fill="${INK}"/>`).join("");
const threeLines = (x, y) => stroke(`M${x - 7} ${y - 4.5}h14M${x - 7} ${y}h14M${x - 7} ${y + 4.5}h14`, INK, 2);
const monkey = (x, y, size) => `<image href="icon.png" x="${x}" y="${y}" width="${size}" height="${size}" clip-path="inset(0 round ${size / 4.5}px)"/>`;
const tailscale = (x, y, size) =>
  box(x, y, size, size, size / 4.5, "#1f1e1e") +
  [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => `<circle cx="${x + size * (0.27 + i * 0.23)}" cy="${y + size * (0.27 + j * 0.23)}" r="${size * 0.075}" fill="${j === 1 || (i === 1 && j === 2) ? "#fff" : "#777"}"/>`)).join("");
const grey = (x, y, w, h = 9) => box(x, y, w, h, h / 2, "#d3d5de");
const wide = (y, text, fill = "#1f1e1e", color = "#fff") => box(30, y, 240, 46, 13, fill) + say(150, y + 29, text, { size: 16, weight: 600, fill: color });

const white = () => box(0, 0, 300, 390, 0, "#fff") + clock(INK) + handle();
const dim = () => box(0, 0, 300, 390, 0, "#000", 'fill-opacity=".34"');
const wallpaper = () => '<defs><linearGradient id="wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9f59"/><stop offset=".5" stop-color="#e2557c"/><stop offset="1" stop-color="#4b3fa8"/></linearGradient></defs>' + box(0, 0, 300, 390, 0, "url(#wall)");

/* ---------- The words on an iPhone in each language ---------- */

const PHONE = {
  en: { get: "Get", open: "Open", share: "Share", add: "Add to Home Screen", addButton: "Add", cancel: "Cancel", more: "View More", copy: "Copy", bookmark: "Add Bookmark", allow: "Allow", deny: "Don’t Allow", vpn: ["“Tailscale” Would Like to", "Add VPN Configurations"], notify: ["“Tailscale” Would Like to", "Send You Notifications"], web: "Open as Web App", icons: ["Mail", "Photos", "Maps", "Clock", "Notes", "Camera", "News"] },
  es: { get: "Obtener", open: "Abrir", share: "Compartir", add: "Agregar a Inicio", addButton: "Agregar", cancel: "Cancelar", more: "Ver más", copy: "Copiar", bookmark: "Agregar marcador", allow: "Permitir", deny: "No permitir", vpn: ["“Tailscale” quiere agregar", "configuraciones VPN"], notify: ["“Tailscale” quiere enviarte", "notificaciones"], web: "Abrir como app web", icons: ["Mail", "Fotos", "Mapas", "Reloj", "Notas", "Cámara", "News"] },
};

const dialog = (w, [one, two]) =>
  box(26, 128, 248, 168, 28, "#fff") + say(150, 168, one, { size: 15.5, weight: 700 }) + say(150, 189, two, { size: 15.5, weight: 700 }) + grey(66, 204, 168, 7) + grey(92, 216, 116, 7) +
  box(40, 240, 106, 42, 21, GREY) + say(93, 266, w.deny, { size: 13.5 }) + box(154, 240, 106, 42, 21, GREY) + say(207, 266, w.allow, { size: 14.5, weight: 700 });

const welcome = () => white() + tailscale(114, 92, 72) + say(150, 200, "Tailscale", { size: 24, weight: 700 }) + grey(70, 218, 160) + grey(95, 234, 110);

const store = (button) =>
  white() + stroke("M22 58l-6 7 6 7", BLUE, 2.4) + tailscale(20, 92, 92) + say(126, 114, "Tailscale", { size: 21, weight: 700, at: "start" }) + grey(126, 126, 96) +
  box(126, 150, 88, 34, 17, BLUE) + say(170, 172, button, { size: 15, weight: 700, fill: "#fff" }) +
  [0, 1, 2].map((i) => box(20 + i * 94, 214, 84, 140, 14, i === 1 ? "#dfe5ff" : "#eceef4") + tailscale(48 + i * 94, 262, 28)).join("");

/** Safari with the invitation's page in it, and its bar for this iPhone. */
function safari(kind, es) {
  const page = box(0, 0, 300, 390, 0, "#0d0f22") + monkey(116, 74, 68) + say(150, 176, "Monkey Music", { size: 20, weight: 700, fill: "#fff" }) + say(150, 200, es ? "Último paso" : "Last step", { size: 14, fill: "#c9ceff" }) + box(40, 224, 220, 9, 4.5, "#2a2e55") + box(70, 242, 160, 9, 4.5, "#2a2e55");
  if (kind === "ipad") return page + box(0, 0, 300, 60, 0, "#f2f3f7") + box(20, 14, 214, 32, 16, "#fff") + say(127, 35, "monkey-music", { size: 13, fill: "#666" }) + `<circle cx="264" cy="30" r="18" fill="#fff"/>` + shareIcon(264, 31);
  if (kind === "share") return page + clock("#fff") + box(0, 286, 300, 104, 0, "#f6f6fa") + box(16, 294, 268, 34, 11, "#fff") + say(150, 316, "monkey-music", { size: 13, fill: "#666" }) + ["‹", "›"].map((c, i) => say(32 + i * 56, 361, c, { size: 28, fill: BLUE })).join("") + shareIcon(150, 352) + [206, 262].map((x) => box(x - 8, 343, 16, 16, 4, "none", `stroke="${BLUE}" stroke-width="1.8"`)).join("") + handle();
  const bar = `<circle cx="34" cy="348" r="21" fill="#fff"/>` + say(32, 357, "‹", { size: 26 }) + box(62, 327, 176, 42, 21, "#fff") + `<circle cx="266" cy="348" r="21" fill="#fff"/>` + say(156, 353, "monkey-music", { size: 12.5, fill: "#666" });
  if (kind === "dots") return page + clock("#fff") + bar + threeLines(84, 348) + threeDots(266, 348);
  return page + clock("#fff") + bar + threeLines(84, 348) + box(258, 340, 16, 16, 4, "none", `stroke="${INK}" stroke-width="1.7"`);
}
const SHARE_SPOT = { menu: [64, 329, 40, 38], dots: [245, 327, 42, 42], share: [130, 332, 40, 38], ipad: [245, 11, 38, 38] };

const sheetRow = (y, text, icon) => box(16, y, 268, 44, 13, "#fff") + say(32, y + 27, text, { size: 15.5, at: "start" }) + icon(260, y + 22);

function home(w, withApp) {
  const names = [...w.icons.slice(0, 5), withApp ? "Monkey Music" : "", ...w.icons.slice(5)];
  return wallpaper() + clock("#fff") + names.map((name, i) => {
    const x = 20 + (i % 4) * 68, y = 62 + Math.floor(i / 4) * 86;
    if (!name) return "";
    const label = say(x + 28, y + 71, name, { size: 10.5, fill: "#fff" });
    return (i === 5 ? monkey(x, y, 56) : box(x, y, 56, 56, 13, ["#fff", "#ffe08a", "#8fe3b0", "#1c1c22", "#fff3c4", "", "#c9ccd6", "#ff8b8b"][i], 'fill-opacity=".85"')) + label;
  }).join("") + box(14, 292, 272, 76, 26, "#fff", 'fill-opacity=".28"') + ["#7ee08a", "#7db4ff", "#fff", "#ff9fc0"].map((c, i) => box(27 + i * 65, 304, 52, 52, 13, c, 'fill-opacity=".9"')).join("") + handle("#fff");
}

/* ---------- The steps ---------- */

/** The chapters for this visitor. `kind`: where their Safari has its Share button. */
function chaptersFor({ es, kind, mine, shared }) {
  const w = PHONE[es ? "es" : "en"];
  const L = (en, spanish) => (es ? spanish : en);
  const b = (text) => `<b>${esc(text)}</b>`;

  const tail = {
    id: "tailscale",
    name: L("Install Tailscale", "Instala Tailscale"),
    act: L("Open the App Store", "Abrir App Store"),
    scenes: [
      { title: L(`Tap ${b(w.get)}`, `Toca ${b(w.get)}`), note: L("Tailscale is free. It is the private road between your phone and the music.", "Tailscale es gratis. Es el camino privado entre tu teléfono y la música."), draw: store(w.get), spot: [126, 150, 88, 34, 17] },
      { title: L(`When it is ready, tap ${b(w.open)}`, `Cuando esté lista, toca ${b(w.open)}`), draw: store(w.open), spot: [126, 150, 88, 34, 17], enter: "fade" },
      { title: L(`Tap ${b("Get Started")}`, `Toca ${b("Get Started")}`), note: L("", "Tailscale está en inglés. Significa «Empezar»."), draw: welcome() + wide(300, "Get Started"), spot: [30, 300, 240, 46, 13], enter: "zoom" },
      { title: L(`Tap ${b(w.allow)}`, `Toca ${b(w.allow)}`), note: L("Your iPhone may ask for its passcode. That is normal.", "Tu iPhone puede pedirte su código. Es normal."), draw: welcome() + dim() + dialog(w, w.vpn), spot: [154, 240, 106, 42, 21], enter: "fade" },
      { title: L(`If it asks about notifications, tap ${b(w.allow)}`, `Si pregunta por notificaciones, toca ${b(w.allow)}`), note: L("They only tell you when you need to sign in again.", "Solo te avisan cuando hay que volver a iniciar sesión."), draw: welcome() + dim() + dialog(w, w.notify), spot: [154, 240, 106, 42, 21], enter: "fade" },
      {
        title: L(`Tap ${b("Log in")} and pick your account`, `Toca ${b("Log in")} y elige tu cuenta`),
        note: mine ? L("Use <b>the same account as your computer</b>.", "Usa <b>la misma cuenta que tu computadora</b>.") : L("Use your own Apple or Google account.", "Usa tu propia cuenta de Apple o Google."),
        draw: white() + tailscale(122, 74, 56) + say(150, 164, "Log in", { size: 22, weight: 700 }) + wide(192, "Sign in with Apple", INK) + wide(248, "Sign in with Google", GREY, INK) + grey(90, 314, 120), spot: [30, 192, 240, 102, 13], enter: "left",
      },
      { title: L("The switch at the top must be on", "El interruptor de arriba debe estar encendido"), note: L("Leave it on, so that the music can always reach you.", "Déjalo encendido, para que la música siempre te llegue."), draw: white() + box(16, 56, 268, 62, 18, "#eef0f5") + say(34, 84, "Tailscale", { size: 17, weight: 700, at: "start" }) + say(34, 103, "Connected", { size: 13, at: "start", fill: "#1f9d55" }) + box(214, 71, 56, 32, 16, "#34c759") + '<circle cx="254" cy="87" r="14" fill="#fff"/>' + [142, 200, 258].map((y) => box(16, y, 268, 48, 14, "#f6f7fa") + `<circle cx="38" cy="${y + 24}" r="5" fill="#34c759"/>` + grey(54, y + 19, 120)).join(""), spot: [214, 71, 56, 32, 16], enter: "left" },
    ],
  };

  const accept = {
    id: "accept",
    name: L("Accept the invitation", "Acepta la invitación"),
    act: L("Open the Invitation", "Abrir la invitación"),
    scenes: [
      { title: L("Sign in with <b>the same account</b> as before", "Entra con <b>la misma cuenta</b> de antes"), note: L("The one you picked in Tailscale a moment ago.", "La que elegiste en Tailscale hace un momento."), draw: white() + tailscale(122, 74, 56) + say(150, 164, "Log in", { size: 22, weight: 700 }) + wide(192, "Sign in with Apple", INK) + wide(248, "Sign in with Google", GREY, INK), spot: [30, 192, 240, 102, 13], enter: "zoom" },
      { title: L(`Tap ${b("Accept")}`, `Toca ${b("Accept")}`), note: L("Then come back to this page.", "Significa «Aceptar». Después vuelve a esta página."), draw: white() + tailscale(122, 84, 56) + grey(56, 172, 188, 12) + grey(80, 194, 140) + wide(240, "Accept", "#4a5fd0"), spot: [30, 240, 240, 46, 13], enter: "left" },
    ],
  };

  const where = {
    menu: L("Tap <b>≡</b>, at the left of the address", "Toca <b>≡</b>, a la izquierda de la dirección"),
    dots: L("Tap <b>⋯</b>, at the right of the address", "Toca <b>⋯</b>, a la derecha de la dirección"),
    share: L(`Tap ${b(w.share)}, in the middle at the bottom`, `Toca ${b(w.share)}, abajo en el centro`),
    ipad: L(`Tap ${b(w.share)}, at the top right`, `Toca ${b(w.share)}, arriba a la derecha`),
  }[kind];
  const sheet = safari(kind, es) + dim();
  const add = {
    id: "add",
    name: L("Add Monkey Music", "Agrega Monkey Music"),
    act: L("Continue", "Continuar"),
    scenes: [
      { title: where, note: `<button type="button" id="other-safari">${L("My Safari looks different", "Mi Safari se ve distinto")}</button>`, draw: safari(kind, es), spot: [...SHARE_SPOT[kind], 20], enter: "zoom" },
      ...(kind === "menu" || kind === "dots"
        ? [{ title: L(`Tap ${b(w.share)}`, `Toca ${b(w.share)}`), draw: sheet + box(12, 120, 276, 262, 28, "#fff") + shareIcon(46, 157, INK) + say(72, 162, w.share, { size: 16.5, at: "start" }) + [204, 250, 296, 338].map((y, i) => box(38, y - 9, 17, 17, 5, "#d3d5de") + grey(72, y - 6, [120, 90, 150, 110][i], 11)).join(""), spot: [24, 134, 252, 44, 14], enter: "up" }]
        : []),
      { title: L(`Tap ${b(w.add)}`, `Toca ${b(w.add)}`), note: L(`Not there? Scroll down a little, or tap ${b(w.more)}.`, `¿No aparece? Baja un poco, o toca ${b(w.more)}.`), draw: sheet + box(0, 96, 300, 294, 28, "#eceef3") + monkey(18, 114, 42) + say(72, 140, "Monkey Music", { size: 16, weight: 600, at: "start" }) + sheetRow(178, w.copy, plain) + sheetRow(228, w.bookmark, plain) + sheetRow(278, w.add, plusIcon) + sheetRow(328, w.more, plain), spot: [16, 278, 268, 44, 13], enter: "up" },
      { title: L(`Tap ${b(w.addButton)}, at the top right`, `Toca ${b(w.addButton)}, arriba a la derecha`), note: L(`If you see ${b(w.web)}, leave it on.`, `Si ves ${b(w.web)}, déjalo encendido.`), draw: sheet + box(0, 60, 300, 330, 28, "#eceef3") + say(22, 98, w.cancel, { size: 15.5, at: "start", fill: BLUE }) + box(206, 76, 78, 34, 17, BLUE) + say(245, 98, w.addButton, { size: 15, weight: 700, fill: "#fff" }) + box(16, 134, 268, 78, 18, "#fff") + monkey(30, 147, 52) + say(98, 179, "Monkey Music", { size: 17, at: "start" }) + box(16, 228, 268, 50, 16, "#fff") + say(32, 258, w.web, { size: 15, at: "start" }) + box(224, 239, 48, 28, 14, "#34c759") + '<circle cx="258" cy="253" r="12" fill="#fff"/>', spot: [206, 76, 78, 34, 17], enter: "left" },
      { title: L("Open <b>Monkey Music</b> from its icon", "Abre <b>Monkey Music</b> desde su ícono"), note: L("Always from the icon, not from Safari. No codes, no passwords.", "Siempre desde el ícono, no desde Safari. Sin códigos ni contraseñas."), draw: home(w, true), spot: [88, 148, 56, 56, 13], finger: [0.86, 0.3], enter: "zoom" },
      { title: L("Done! Press play 🎵", "¡Listo! A escuchar 🎵"), note: L("It works away from home too, as long as Tailscale is on.", "También funciona fuera de casa, si Tailscale está encendido."), draw: box(0, 0, 300, 390, 0, "#0d0f22") + clock("#fff") + monkey(65, 66, 170) + say(150, 272, "Monkey Music", { size: 22, weight: 700, fill: "#fff" }) + box(40, 292, 220, 5, 2.5, "#3a3f70") + box(40, 292, 90, 5, 2.5, "#ffb03a") + '<circle cx="150" cy="336" r="26" fill="#fff"/><path d="M143 325v22l18-11z" fill="#0d0f22"/>' + stroke("M88 327v18M106 327l-14 9 14 9z", "#fff", 2.4) + stroke("M212 327v18M194 327l14 9-14 9z", "#fff", 2.4), enter: "zoom", end: true },
    ],
  };
  return shared && !mine ? [tail, accept, add] : [tail, add];
}

if (typeof module !== "undefined") module.exports = { chaptersFor };
