// The guide for the computer: what its screen shows at each step (480 x 300),
// and the words. It knows nothing about who is looking.
"use strict";
{
  const NIGHT = "#0d0f22";
  const TAILSCALE = "https://tailscale.com/download/windows";
  const ADDRESS = "https://jonnysantosc.github.io/monkey-music-guide/pc";
  const windows = /Windows/.test(navigator.userAgent);

  /* ---------- Pieces of the picture ---------- */

  const left = { at: "start" };
  const button_ = (x, y, w, text, { fill = BLUE, color = "#fff", h = 30, r = 6, size = 14, line = "" } = {}) =>
    box(x, y, w, h, r, fill, line && `stroke="${line}"`) + say(x + w / 2, y + h / 2 + size * 0.35, text, { size, weight: 600, fill: color });
  const cross = (x, y, color = "#555") => stroke(`M${x - 4} ${y - 4}l8 8M${x + 4} ${y - 4}l-8 8`, color, 1.6);

  const desktop = () =>
    '<defs><linearGradient id="desk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0c3b8f"/><stop offset=".55" stop-color="#2f7de0"/><stop offset="1" stop-color="#8fd0ff"/></linearGradient></defs>' +
    box(0, 0, 480, 300, 0, "url(#desk)") + box(0, 276, 480, 24, 0, "#eef2f9") +
    [0, 1].flatMap((i) => [0, 1].map((j) => box(204 + i * 6.5, 281.5 + j * 6.5, 5.5, 5.5, 0.8, "#0a6fd6"))).join("") +
    ["#f2b53a", "#3a9bdc", "#52b788"].map((c, i) => box(226 + i * 20, 281, 13, 13, 3, c)).join("") +
    stroke("M414 290l4-4 4 4", "#333", 1.6) + say(464, 292, "9:41", { size: 9.5 });
  /** The corner of the screen with the clock, seen from close by. */
  const corner = () =>
    desktop() + box(0, 226, 480, 74, 0, "#eef2f9") + stroke("M262 267l9-9 9 9", "#333", 3) + tailscale(302, 244, 38) +
    stroke("M362 258a16 16 0 0 1 24 0M367 264a9 9 0 0 1 14 0", "#333", 3) + '<circle cx="374" cy="270" r="2.4" fill="#333"/>' + say(436, 262, "9:41", { size: 17 }) + grey(414, 270, 44, 7);

  /** A window: its frame, its title and the cross. */
  const win = (x, y, w, h, title, { bar = "#f3f4f8", body = "#fff", ink = INK } = {}) =>
    box(x + 3, y + 5, w, h, 9, "#000", 'fill-opacity=".25"') + box(x, y, w, h, 9, body) +
    `<path d="M${x} ${y + 26}V${y + 9}a9 9 0 0 1 9-9H${x + w - 9}a9 9 0 0 1 9 9V${y + 26}Z" fill="${bar}"/>` +
    say(x + 12, y + 17.5, title, { size: 11.5, fill: ink, ...left }) + cross(x + w - 15, y + 13, ink);

  const browser = (address) =>
    box(0, 0, 480, 276, 0, "#fff") + box(0, 0, 480, 38, 0, "#e8ebf3") + stroke("M22 14l-6 6 6 6", "#555", 1.8) + stroke("M40 14l6 6-6 6", "#b3b7c4", 1.8) +
    box(62, 8, 360, 23, 11.5, "#fff") + say(78, 24, address, { size: 12, fill: "#555", ...left }) + cross(462, 19);

  /** Monkey Music's own window, with its menu at the left. */
  const app = (L, inside, library = true) =>
    box(0, 0, 480, 276, 0, NIGHT) + box(6, 6, 112, 264, 12, "#1a1d3a") + monkey(14, 13, 22) + say(41, 27.5, "Monkey Music", { size: 9.8, weight: 700, fill: "#fff", ...left }) +
    [L("Home", "Inicio"), L("Search", "Buscar"), L("Discover", "Descubrir"), L("Liked Music", "Me gusta"), L("Library", "Biblioteca"), L("Settings", "Configuración")].map((name, i) => {
      const y = 46 + i * 33, on = library ? i === 4 : i === 1;
      return box(13, y, 98, 27, 8, on ? "#6a4bd0" : "#272b52") + say(23, y + 18, name, { size: 12, fill: "#fff", weight: on ? 700 : 400, ...left });
    }).join("") + inside;
  const LIBRARY = [13, 178, 98, 27, 8];
  const dark = (x, y, w, h = 7) => box(x, y, w, h, h / 2, "#3a3f70");
  const light = (text, x, y, size = 13, weight = 400) => say(x, y, text, { size, weight, fill: "#fff", ...left });
  const pill = (x, y, w, text, on) => box(x, y, w, 30, 15, on ? "#fff" : "#2f3466", on ? "" : 'stroke="#8f94c9"') + say(x + w / 2, y + 19.5, text, { size: 13, weight: 600, fill: on ? NIGHT : "#fff" });
  /** The card in the Library that lets the iPhone in. */
  const card = (L, inside) => box(128, 14, 340, 248, 14, "#1a1d3a", 'stroke="#2d3160"') + light(L("Backup & phone access", "Acceso desde el teléfono"), 144, 38, 13.5, 700) + inside;
  const theSwitch = (L, on) => light(L("Use with my iPhone", "Usar con mi iPhone"), 144, 72, 14, 700) + dark(144, 82, 178) + dark(144, 94, 130) + pill(356, 62, 98, on ? L("Turn Off", "Desactivar") : L("Turn On", "Activar"));

  /** Looks like a code to scan, and is none. */
  const code = (x, y, size) => {
    const n = 21, one = size / n;
    let seed = 7, dots = "";
    const corner = (i, j) => (i < 8 && j < 8) || (i > 12 && j < 8) || (i < 8 && j > 12);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      seed = (seed * 48271) % 2147483647;
      if (seed % 2 && !corner(i, j)) dots += `M${(x + i * one).toFixed(1)} ${(y + j * one).toFixed(1)}h${one.toFixed(2)}v${one.toFixed(2)}h-${one.toFixed(2)}z`;
    }
    const eye = (i, j) => box(x + i * one, y + j * one, one * 7, one * 7, 1, INK) + box(x + (i + 1) * one, y + (j + 1) * one, one * 5, one * 5, 0, "#fff") + box(x + (i + 2) * one, y + (j + 2) * one, one * 3, one * 3, 0, INK);
    return box(x - 8, y - 8, size + 16, size + 16, 8, "#fff") + `<path d="${dots}" fill="${INK}"/>` + eye(0, 0) + eye(14, 0) + eye(0, 14);
  };

  /* ---------- The steps ---------- */

  function chapters(es) {
    const L = (en, spanish) => (es ? spanish : en);
    const b = (text) => `<b>${esc(text)}</b>`;
    const yes = L("Yes", "Sí");

    const files = (name, big) =>
      desktop() + win(40, 22, 400, 224, L("Downloads", "Descargas")) + box(40, 48, 92, 198, 0, "#f7f8fb") + [66, 90, 114, 138].map((y, i) => box(50, y - 8, 11, 11, 3, ["#5aa9f0", "#f2b53a", "#52b788", "#b48cf2"][i]) + grey(68, y - 5, [44, 52, 38, 48][i], 6)).join("") +
      box(144, 66, 284, 52, 8, "#dbeaff") + (big ? tailscale(154, 74, 36) : monkey(154, 74, 36)) + say(202, 97, name, { size: 15, weight: 600, ...left }) +
      [132, 172].map((y) => box(154, y, 30, 30, 6, "#eceef4") + grey(202, y + 11, 120)).join("");
    const FILE = [144, 66, 284, 52, 8];

    const guard = (more) =>
      desktop() + box(96, 14, 288, 254, 4, "#0067c0") + cross(368, 30, "#fff") + light(L("Windows protected your PC", "Windows protegió su PC"), 114, 50, 17.5, 600) +
      [70, 84, 98].map((y, i) => box(114, y, [240, 218, 132][i], 6, 3, "#fff", 'fill-opacity=".55"')).join("") +
      (more
        ? light("MonkeyMusic-Setup.exe", 114, 142, 12.5) + button_(114, 222, 136, L("Run anyway", "Ejecutar de todas formas"), { fill: "#fff", color: "#0067c0", r: 2, size: es ? 10.5 : 13.5 }) + button_(262, 222, 104, L("Don’t run", "No ejecutar"), { fill: "#fff", color: "#0067c0", r: 2, size: 13 })
        : say(114, 132, L("More info", "Más información"), { size: 15, fill: "#fff", weight: 600, ...left }) + box(114, 136, es ? 120 : 68, 1.4, 0, "#fff") + button_(262, 222, 104, L("Don’t run", "No ejecutar"), { fill: "#fff", color: "#0067c0", r: 2, size: 13 }));

    const setup = (inside, main, other) =>
      desktop() + win(70, 22, 340, 236, L("Monkey Music Setup", "Instalación de Monkey Music")) + box(70, 48, 100, 170, 0, NIGHT) + monkey(88, 98, 64) + inside +
      box(70, 218, 340, 1, 0, "#d9dbe4") + (other ? button_(228, 225, 82, other, { fill: "#f0f1f5", color: INK, line: "#b9bcc8", h: 25, size: 12 }) : "") + button_(318, 225, 82, main, { fill: "#dcebff", color: INK, line: BLUE, h: 25, size: 12.5 });
    const MAIN = [318, 225, 82, 25, 6];

    const monkeyMusic = {
      id: "app",
      name: "Monkey Music",
      scenes: [
        { title: L("Double-click the file you were sent", "Haz doble clic en el archivo que te enviaron"), note: L("It is called <b>MonkeyMusic-Setup.exe</b>. Look in Downloads.", "Se llama <b>MonkeyMusic-Setup.exe</b>. Búscalo en Descargas."), draw: files("MonkeyMusic-Setup.exe"), spot: FILE },
        { title: L(`If you see this, click ${b("More info")}`, `Si ves esto, haz clic en ${b("Más información")}`), note: L("Windows shows it for apps it does not know yet. Go on only if somebody you trust sent you the file.", "Windows lo muestra con apps que aún no conoce. Sigue solo si te envió el archivo alguien de confianza."), draw: guard(false), spot: [110, 117, es ? 128 : 76, 22, 4], enter: "zoom" },
        { title: L(`Then click ${b("Run anyway")}`, `Luego haz clic en ${b("Ejecutar de todas formas")}`), draw: guard(true), spot: [114, 222, 136, 30, 2], enter: "fade" },
        { title: L(`Click ${b("Install")}`, `Haz clic en ${b("Instalar")}`), note: L("It takes less than a minute.", "Tarda menos de un minuto."), draw: setup((es ? ["Bienvenido al Asistente", "de Instalación de", "Monkey Music"] : ["Welcome to", "Monkey Music Setup"]).map((line, i) => say(184, 78 + i * 20, line, { size: 15, weight: 700, ...left })).join("") + [146, 160, 174].map((y, i) => grey(184, y, [200, 184, 110][i], 7)).join(""), L("Install", "Instalar"), L("Cancel", "Cancelar")), spot: MAIN, enter: "zoom" },
        { title: L(`Leave the box ticked and click ${b("Finish")}`, `Deja la casilla marcada y haz clic en ${b("Terminar")}`), draw: setup([70, 84].map((y, i) => grey(184, y, [190, 130][i], 7)).join("") + box(184, 116, 16, 16, 3, BLUE) + stroke("M188 124l3 3.5 6-7", "#fff", 2) + say(208, 129, L("Open Monkey Music", "Abrir Monkey Music"), { size: 13.5, ...left }), L("Finish", "Terminar")), spot: MAIN, enter: "left" },
        {
          title: L("It opens. Search for a song and play it 🎵", "Se abre. Busca una canción y escúchala 🎵"),
          note: L("From now on, open it with its icon on the desktop. To have it on your iPhone too, go on.", "Desde ahora ábrela con su ícono en el escritorio. Para tenerla también en tu iPhone, sigue."),
          draw: desktop() + app(L, box(130, 14, 336, 34, 17, "#1a1d3a", 'stroke="#8f94c9"') + stroke("M150 35l5 5", "#fff", 2) + '<circle cx="146" cy="30" r="5.5" fill="none" stroke="#fff" stroke-width="2"/>' + light(L("Search any song", "Busca una canción"), 166, 36, 13) + [60, 104, 148].map((y, i) => box(130, y, 336, 38, 10, "#1a1d3a") + box(136, y + 5, 28, 28, 6, ["#ff9f59", "#e2557c", "#6a4bd0"][i]) + dark(176, y + 10, [130, 104, 146][i]) + dark(176, y + 23, [70, 86, 60][i], 5) + `<circle cx="446" cy="${y + 19}" r="12" fill="#fff"/><path d="M442.5 ${y + 13}v12l10-6z" fill="${NIGHT}"/>`).join("") + box(130, 198, 336, 66, 12, "#272b52") + monkey(140, 208, 46) + dark(200, 216, 110) + dark(200, 232, 70, 5), false),
          spot: [434, 67, 24, 24, 12], finger: [0.6, 0.6], enter: "zoom",
        },
      ],
    };

    const tail = {
      id: "tailscale",
      name: "Tailscale",
      act: L("Get Tailscale", "Obtener Tailscale"),
      scenes: [
        { title: L(`Click ${b("Download Tailscale for Windows")}`, `Haz clic en ${b("Download Tailscale for Windows")}`), note: L("Tailscale is free. It is the private road between this computer and your iPhone.", "Tailscale es gratis. Es el camino privado entre esta computadora y tu iPhone."), draw: desktop() + browser("tailscale.com/download/windows") + tailscale(216, 62, 48) + say(240, 140, "Download Tailscale", { size: 20, weight: 700 }) + button_(112, 164, 256, "Download Tailscale for Windows", { fill: "#1f1e1e", h: 38, r: 9, size: 14.5 }) + grey(160, 220, 160), spot: [112, 164, 256, 38, 9] },
        { title: L("Double-click the file it downloads", "Haz doble clic en el archivo que se descarga"), note: L("Its name starts with <b>tailscale-setup</b>.", "Su nombre empieza con <b>tailscale-setup</b>."), draw: files("tailscale-setup.exe", true), spot: FILE, enter: "zoom" },
        { title: L(`Click ${b("Install")}`, `Haz clic en ${b("Install")}`), note: L("If there is a box to agree to the terms, tick it first.", "Significa «Instalar». Si hay una casilla para aceptar los términos, márcala antes."), draw: desktop() + win(110, 40, 260, 196, "Tailscale Setup") + tailscale(212, 82, 56) + say(240, 162, "Tailscale", { size: 18, weight: 700 }) + button_(250, 192, 104, "Install", { fill: "#1f1e1e" }), spot: [250, 192, 104, 30, 6], enter: "zoom" },
        { title: L(`When Windows asks, click ${b("Yes")}`, `Cuando Windows pregunte, haz clic en ${b("Sí")}`), note: L("It should say <b>Tailscale</b>.", "Debe decir <b>Tailscale</b>."), draw: desktop() + box(0, 0, 480, 300, 0, "#000", 'fill-opacity=".45"') + box(116, 26, 248, 226, 9, "#fff") + box(116, 26, 248, 64, 9, "#cfe4ff") + (es ? ["¿Quieres permitir que esta aplicación", "haga cambios en el dispositivo?"] : ["Do you want to allow this app to", "make changes to your device?"]).map((line, i) => say(130, 54 + i * 18, line, { size: 12.5, weight: 600, ...left })).join("") + tailscale(130, 106, 36) + say(178, 122, "Tailscale", { size: 15, weight: 700, ...left }) + grey(178, 130, 110, 7) + grey(130, 166, 170, 7) + button_(130, 206, 104, yes, { fill: "#0067c0" }) + button_(246, 206, 104, "No", { fill: "#f0f1f5", color: INK, line: "#b9bcc8" }), spot: [130, 206, 104, 30, 6], enter: "fade" },
        { title: L("Click the Tailscale icon, near the clock", "Haz clic en el ícono de Tailscale, junto al reloj"), note: L("Not there? Click the little arrow <b>^</b> beside it. If Tailscale opened a window by itself, go on in that one.", "¿No aparece? Haz clic en la flechita <b>^</b> de al lado. Si Tailscale abrió una ventana, sigue en ella."), draw: corner(), spot: [297, 239, 48, 48, 10], enter: "fade" },
        { title: L(`Click ${b("Log in")}`, `Haz clic en ${b("Log in")}`), note: L("", "Significa «Iniciar sesión»."), draw: corner() + box(216, 84, 210, 134, 10, "#fff", 'stroke="#d3d5de"') + box(224, 92, 194, 40, 7, "#e3efff") + say(240, 118, "Log in…", { size: 18, weight: 600, ...left }) + grey(240, 152, 130, 10) + grey(240, 184, 90, 10), spot: [224, 92, 194, 40, 7], enter: "fade" },
        { title: L("Pick the account you will use", "Elige la cuenta que vas a usar"), note: L("Remember which one: your iPhone needs <b>the same</b>.", "Recuerda cuál es: tu iPhone necesita <b>la misma</b>."), draw: desktop() + browser("login.tailscale.com") + tailscale(222, 50, 36) + say(240, 108, "Log in", { size: 18, weight: 700 }) + ["Google", "Microsoft", "Apple"].map((name, i) => button_(130, 122 + i * 42, 220, `Sign in with ${name}`, { fill: i === 2 ? INK : GREY, color: i === 2 ? "#fff" : INK, h: 34, r: 9 })).join(""), spot: [130, 122, 220, 118, 9], enter: "zoom" },
        { title: L(`If it asks, click ${b("Connect")}`, `Si te lo pide, haz clic en ${b("Connect")}`), note: L("After that you can close that page.", "Significa «Conectar». Después puedes cerrar esa página."), draw: desktop() + browser("login.tailscale.com") + tailscale(218, 62, 44) + say(240, 136, "Connect device", { size: 18, weight: 700 }) + grey(170, 150, 140) + button_(160, 184, 160, "Connect", { fill: "#4a5fd0", h: 36, r: 9, size: 15 }), spot: [160, 184, 160, 36, 9], enter: "left" },
      ],
    };

    const awake = {
      id: "awake",
      name: L("Always on", "Siempre lista"),
      act: L("Open Windows Settings", "Abrir Configuración"),
      scenes: [
        {
          title: L(`Where it says sleep, choose ${b("Never")}`, `Donde dice suspender, elige ${b("Nunca")}`),
          note: L("In Settings, open System, then Power. The screen may still turn itself off.", "En Configuración, abre Sistema y luego Energía. La pantalla sí puede apagarse sola."),
          draw: desktop() + win(30, 14, 420, 248, L("Settings", "Configuración")) + box(30, 40, 104, 222, 0, "#f3f4f8") + box(38, 50, 88, 24, 6, "#dbeaff") + say(48, 66, L("System", "Sistema"), { size: 12, weight: 600, ...left }) + [88, 112, 136, 160].map((y, i) => grey(48, y, [60, 48, 66, 40][i], 7)).join("") +
            say(150, 68, L("Power", "Energía"), { size: 18, weight: 700, ...left }) + say(150, 94, L("When plugged in", "Con el cargador conectado"), { size: 12, fill: "#666", ...left }) +
            box(150, 104, 284, 50, 8, "#f6f7fa") + say(162, 134, L("Turn off my screen", "Apagar la pantalla"), { size: 13, ...left }) + box(340, 114, 84, 30, 6, "#fff", 'stroke="#c9ccd6"') + say(352, 134, L("5 minutes", "5 minutos"), { size: 12, ...left }) +
            box(150, 164, 284, 50, 8, "#f6f7fa") + say(162, 194, L("Put it to sleep", "Suspender el equipo"), { size: 13, weight: 600, ...left }) + box(340, 174, 84, 30, 6, "#fff", `stroke="${BLUE}" stroke-width="1.6"`) + say(352, 194, L("Never", "Nunca"), { size: 13.5, weight: 700, ...left }) + stroke("M408 187l4 4 4-4", "#555", 1.6),
          spot: [340, 174, 84, 30, 6], enter: "zoom",
        },
        { title: L("A laptop? Keep it open and plugged in", "¿Es portátil? Déjala abierta y conectada"), note: L("Closed, it goes to sleep and your iPhone cannot reach it.", "Cerrada, se suspende y tu iPhone no puede llegar a ella."), draw: box(0, 0, 480, 300, 0, "#232a55") + box(0, 214, 480, 86, 0, "#8a5a3c") + box(140, 66, 200, 134, 10, "#c9ccd8") + box(148, 74, 184, 116, 5, NIGHT) + monkey(212, 94, 56) + dark(190, 164, 100) + '<path d="M118 200h244l14 18a5 5 0 0 1-4 8H108a5 5 0 0 1-4-8z" fill="#dfe1ea"/>' + box(212, 206, 56, 7, 3.5, "#b7bac8") + stroke("M374 219c30 0 26-32 52-32v-40", "#111", 4) + box(410, 98, 34, 46, 7, "#f3f4f8") + box(419, 128, 16, 18, 3, "#111") + '<circle cx="421" cy="112" r="2.6" fill="#777"/><circle cx="433" cy="112" r="2.6" fill="#777"/>', spot: [410, 98, 34, 50, 7], enter: "left" },
      ],
    };

    const iPhone = {
      id: "iphone",
      name: "iPhone",
      scenes: [
        { title: L(`In Monkey Music, click ${b("Library")}`, `En Monkey Music, haz clic en ${b("Biblioteca")}`), note: L("Have your iPhone with you.", "Ten tu iPhone a la mano."), draw: desktop() + app(L, [0, 1, 2, 3].map((i) => box(130 + (i % 2) * 172, 16 + Math.floor(i / 2) * 128, 164, 120, 12, "#1a1d3a") + box(140 + (i % 2) * 172, 26 + Math.floor(i / 2) * 128, 144, 68, 8, ["#ff9f59", "#e2557c", "#6a4bd0", "#2f7de0"][i]) + dark(140 + (i % 2) * 172, 106 + Math.floor(i / 2) * 128, 90)).join(""), false), spot: LIBRARY, enter: "zoom" },
        { title: L(`Beside “Use with my iPhone”, click ${b("Turn On")}`, `Junto a «Usar con mi iPhone», haz clic en ${b("Activar")}`), note: L("Scroll down a little to find it.", "Baja un poco para encontrarlo."), draw: desktop() + app(L, card(L, theSwitch(L, false) + dark(144, 128, 150) + dark(144, 144, 210))), spot: [356, 62, 98, 30, 15], enter: "fade" },
        { title: L(`If this shows up, click ${b("Open Tailscale's Page")}`, `Si aparece esto, haz clic en ${b("Abrir la página de Tailscale")}`), note: L("Only the first time. If it says Ready, skip this one and the next.", "Solo la primera vez. Si dice Listo, salta este paso y el siguiente."), draw: desktop() + app(L, card(L, theSwitch(L, true) + light(L("Last step, only once:", "Último paso, una sola vez:"), 144, 134, 13) + pill(144, 150, es ? 214 : 176, L("Open Tailscale's Page", "Abrir la página de Tailscale"), true))), spot: [144, 150, es ? 214 : 176, 30, 15], enter: "fade" },
        { title: L(`Click ${b("Enable")}, then come back`, `Haz clic en ${b("Enable")} y vuelve`), note: L("It gives this computer a private address. Only the computer’s name becomes public, nothing in it.", "Significa «Activar». Le da a esta computadora una dirección privada. Solo su nombre se hace público, nada de lo que tiene."), draw: desktop() + browser("login.tailscale.com") + tailscale(218, 58, 44) + say(240, 132, "Enable HTTPS", { size: 18, weight: 700 }) + grey(150, 146, 180) + grey(180, 160, 120) + button_(160, 188, 160, "Enable", { fill: "#4a5fd0", h: 36, r: 9, size: 15 }), spot: [160, 188, 160, 36, 9], enter: "zoom" },
        { title: L(`Now click ${b("Set Up My iPhone")}`, `Ahora haz clic en ${b("Preparar mi iPhone")}`), draw: desktop() + app(L, card(L, theSwitch(L, true) + light(L("Ready.", "Listo."), 144, 128, 13.5, 700) + stroke("M208 124l4 4 8-9", "#5fe0a0", 2.6) + light(L("My own iPhone", "Mi propio iPhone"), 144, 172, 14, 700) + pill(296, 186, 158, L("Set Up My iPhone", "Preparar mi iPhone")))), spot: [296, 186, 158, 30, 15], enter: "zoom" },
        {
          title: L("Point your iPhone’s camera at the code", "Apunta la cámara de tu iPhone al código"),
          note: L("The one on your screen, not this drawing. Tap the link that appears: your iPhone shows the rest.", "Al de tu pantalla, no a este dibujo. Toca el enlace que aparece: tu iPhone te muestra el resto."),
          draw: desktop() + app(L, card(L, "") + box(136, 24, 324, 230, 10, "#1a1d3a") + code(160, 62, 146)) + box(346, 66, 112, 214, 19, "#05060f") + box(352, 72, 100, 202, 14, "#39406f") + code(377, 116, 50) + stroke("M366 122v-16h16M422 106h16v16M438 160v16h-16M382 176h-16v-16", "#ffd60a", 2.6) + box(362, 194, 80, 20, 10, "#ffd60a") + say(402, 208, "Monkey Music", { size: 10, weight: 700 }) + '<circle cx="402" cy="246" r="15" fill="#fff"/><circle cx="402" cy="246" r="12" fill="#fff" stroke="#39406f" stroke-width="2"/>',
          spot: [152, 54, 162, 162, 8], enter: "zoom",
        },
        { title: L("Done! Music here and on your iPhone 🎵", "¡Listo! Música aquí y en tu iPhone 🎵"), note: L("Leave the computer on and it works away from home too.", "Deja la computadora encendida y funciona también fuera de casa."), draw: box(0, 0, 480, 300, 0, NIGHT) + box(48, 58, 250, 156, 10, "#4a4e78") + box(55, 65, 236, 142, 5, "#1a1d3a") + monkey(135, 82, 76) + dark(113, 172, 120) + box(113, 172, 50, 7, 3.5, "#ffb03a") + box(154, 214, 38, 22, 0, "#4a4e78") + box(124, 234, 98, 7, 3.5, "#4a4e78") + box(334, 62, 100, 180, 20, "#4a4e78") + box(340, 68, 88, 168, 15, "#1a1d3a") + monkey(356, 90, 56) + dark(354, 162, 60) + box(354, 162, 25, 7, 3.5, "#ffb03a") + '<circle cx="384" cy="200" r="14" fill="#fff"/><path d="M380 193v14l11-7z" fill="#0d0f22"/>', enter: "zoom", end: true },
      ],
    };
    return [monkeyMusic, tail, awake, iPhone];
  }

  startGuide({
    name: "pc-",
    size: [480, 300],
    title: (L) => L("Monkey Music on your computer", "Monkey Music en tu computadora"),
    chapters,
    // Windows itself opens its settings, on the right page.
    link: (id) => (id === "tailscale" ? TAILSCALE : id === "awake" && windows ? "ms-settings:powersleep" : ""),
    notice(L) {
      if (windows) return null;
      const send = button(L("Send the link", "Enviar el enlace"), () => {
        if (navigator.share) return void navigator.share({ url: ADDRESS }).catch(() => {});
        navigator.clipboard?.writeText(ADDRESS).then(() => (send.textContent = L("Copied ✓", "Copiado ✓")), () => {});
      });
      return [L("Do this on a Windows computer.", "Esto se hace en una computadora con Windows."), send];
    },
    help: (L) => [
      [L("The browser does not want to keep the file", "El navegador no quiere guardar el archivo"), L("In the list of downloads, click the three dots beside the file, then Keep. If it asks again: Show more, then Keep anyway.", "En la lista de descargas, haz clic en los tres puntos junto al archivo y luego en Conservar. Si vuelve a preguntar: Mostrar más y Conservar de todos modos.")],
      [L("There is no Run anyway", "No aparece Ejecutar de todas formas"), L("Some new computers have Smart App Control on, which refuses every app it does not know. It can be turned off in Windows Security, but that lowers the protection for all apps. Another computer may be the better choice.", "Algunas computadoras nuevas tienen activado el Control inteligente de aplicaciones, que rechaza toda app que no conoce. Se puede desactivar en Seguridad de Windows, pero eso baja la protección con todas las apps. Quizá convenga usar otra computadora.")],
      [L("It keeps asking me to install Tailscale or sign in", "Sigue pidiendo instalar Tailscale o iniciar sesión"), L("Click the Tailscale icon near the clock: it must say Connected. Then, in Monkey Music, click Try Again.", "Haz clic en el ícono de Tailscale junto al reloj: debe decir Connected. Luego, en Monkey Music, haz clic en Reintentar.")],
      [L("The iPhone does not find the computer", "El iPhone no encuentra la computadora"), L("The computer must be on and awake, with Tailscale connected on both, using the same account.", "La computadora debe estar encendida y sin suspender, con Tailscale conectado en ambos y con la misma cuenta.")],
      [L("Do I have to open it every day?", "¿Tengo que abrirla todos los días?"), L("Not for the iPhone: once that is turned on, Monkey Music starts by itself when you sign in to Windows.", "Para el iPhone no: una vez activado, Monkey Music se inicia sola cuando entras a Windows.")],
      [L("How do I update it?", "¿Cómo se actualiza?"), L("Monkey Music shows a button at the top when there is a newer version: click it, then Update Now. Your music and playlists stay. If yours never shows it, open a newer MonkeyMusic-Setup.exe once.", "Monkey Music muestra un botón arriba cuando hay una versión nueva: haz clic en él y luego en Actualizar ahora. Tu música y tus playlists se quedan. Si la tuya nunca lo muestra, abre una vez un MonkeyMusic-Setup.exe más nuevo.")],
      [L("Is it private?", "¿Es privado?"), L("Yes. The music and playlists on this computer are yours alone, and only devices signed in to your own Tailscale account can reach it. This page keeps nothing about you.", "Sí. La música y las playlists de esta computadora son solo tuyas, y solo llegan a ella los dispositivos con tu propia cuenta de Tailscale. Esta página no guarda nada sobre ti.")],
    ],
  });
}
