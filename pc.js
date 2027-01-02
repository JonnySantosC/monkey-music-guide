// The guide for the computer: what its screen shows at each step (480 x 300),
// and the words. It knows nothing about who is looking.
"use strict";
{
  const NIGHT = "#0d0f22", PANEL = "#1a1d3a", EDGE = 'stroke="#2d3160"';
  const TAILSCALE = "https://tailscale.com/download/windows";
  const ADDRESS = "https://jonnysantosc.github.io/monkey-music-guide/pc";
  const windows = /Windows/.test(navigator.userAgent);

  /* ---------- Pieces of the picture ---------- */

  const left = { at: "start" };
  const button_ = (x, y, w, text, { fill = BLUE, color = "#fff", h = 30, r = 6, size = 14, line = "", fit = 0 } = {}) =>
    box(x, y, w, h, r, fill, line && `stroke="${line}"`) + say(x + w / 2, y + h / 2 + size * 0.35, text, { size, weight: 600, fill: color, fit });
  const cross = (x, y, color = "#555") => stroke(`M${x - 4} ${y - 4}l8 8M${x + 4} ${y - 4}l-8 8`, color, 1.6);

  const desktop = () =>
    '<defs><linearGradient id="desk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0c3b8f"/><stop offset=".55" stop-color="#2f7de0"/><stop offset="1" stop-color="#8fd0ff"/></linearGradient></defs>' +
    box(0, 0, 480, 300, 0, "url(#desk)") + box(0, 276, 480, 24, 0, "#eef2f9") +
    [0, 1].flatMap((i) => [0, 1].map((j) => box(204 + i * 6.5, 281.5 + j * 6.5, 5.5, 5.5, 0.8, "#0a6fd6"))).join("") +
    ["#f2b53a", "#3a9bdc", "#52b788"].map((c, i) => box(226 + i * 20, 281, 13, 13, 3, c)).join("") +
    stroke("M414 290l4-4 4 4", "#333", 1.6) + say(464, 292, "9:41", { size: 9.5 });

  /** A window: its frame, its title and the cross. */
  const win = (x, y, w, h, title, { bar = "#f3f4f8", body = "#fff", ink = INK } = {}) =>
    box(x + 3, y + 5, w, h, 9, "#000", 'fill-opacity=".25"') + box(x, y, w, h, 9, body) +
    `<path d="M${x} ${y + 26}V${y + 9}a9 9 0 0 1 9-9H${x + w - 9}a9 9 0 0 1 9 9V${y + 26}Z" fill="${bar}"/>` +
    say(x + 12, y + 17.5, title, { size: 11.5, fill: ink, ...left }) + cross(x + w - 15, y + 13, ink);

  const browser = (address) =>
    box(0, 0, 480, 276, 0, "#fff") + box(0, 0, 480, 38, 0, "#e8ebf3") + stroke("M22 14l-6 6 6 6", "#555", 1.8) + stroke("M40 14l6 6-6 6", "#b3b7c4", 1.8) +
    box(62, 8, 360, 23, 11.5, "#fff") + say(78, 24, address, { size: 12, fill: "#555", ...left }) + cross(462, 19);

  /** The menu of Monkey Music, as it is: the same names and signs, in the same order. */
  const MENU = [
    ["M-5 0L0-5 5 0M-3.5-1V5H3.5V-1", "Home", "Inicio"],
    ["M-5-1a4 4 0 1 0 8 0 4 4 0 1 0-8 0M2 2l3 3", "Search", "Buscar"],
    ["M-5 0a5 5 0 1 0 10 0 5 5 0 1 0-10 0M2.3-2.3L-1-1-2.3 2.3 1 1Z", "Discover", "Descubrir"],
    ["M0 4.8C-7 .2-5-5-2.3-4.6-.8-4.4 0-3 0-3S.8-4.4 2.3-4.6C5-5 7 .2 0 4.8Z", "Liked Music", "Tus me gusta"],
    ["M0-5V2M-3-1L0 2 3-1M-5 3V5H5V3", "Downloaded", "Descargas"],
    ["M-4.6-5V5M-1.4-5V5M1.6-4.8L5 4.8", "Library", "Biblioteca"],
    ["M-5 5L2-2M3.6-5.4v3.2M2-3.8h3.2M-3-4.8v2.4M-4.2-3.6h2.4", "Smart Playlists", "Playlists inteligentes"],
    ["M-5 3L-1.6-.4.8 2 5-2.6M1.8-2.8H5V.4", "Your Sound", "Tu sonido"],
    ["M-1.7 0a1.7 1.7 0 1 0 3.4 0 1.7 1.7 0 1 0-3.4 0M0-5v2M0 3v2M-5 0h2M3 0h2M-3.5-3.5l1.4 1.4M2.1 2.1l1.4 1.4M-3.5 3.5l1.4-1.4M2.1-2.1l1.4-1.4", "Settings", "Configuración"],
  ];
  const SEARCH = 1, LIBRARY = 5;
  const row = (i) => 37 + i * 25.5;
  const app = (L, inside, open) =>
    box(0, 0, 480, 276, 0, NIGHT) + box(6, 6, 122, 264, 12, PANEL) + say(18, 26, "Monkey Music", { size: 11, weight: 700, fill: "#fff", ...left }) + box(105, 14, 17, 17, 4.5, "#272b52") + stroke("M109.5 18.5h8v8h-8zM112.3 18.5v8", "#b9bde6", 1.1) +
    MENU.map(([sign, en, spanish], i) => {
      const y = row(i), name = L(en, spanish);
      return box(12, y, 110, 22.5, 11, i === open ? "#6a4bd0" : "#272b52") + `<g transform="translate(25 ${y + 11.2})">${stroke(sign, "#fff", 1.3)}</g>` +
        say(37, y + 15, name, { size: 10.8, fill: "#fff", weight: i === open ? 700 : 400, fit: name.length > 18 ? 80 : 0, ...left });
    }).join("") + inside;

  const dark = (x, y, w, h = 7) => box(x, y, w, h, h / 2, "#3a3f70");
  const light = (text, x, y, size = 13, weight = 400) => say(x, y, text, { size, weight, fill: "#fff", ...left });
  const pill = (x, y, w, text, { on = false } = {}) => box(x, y, w, 30, 15, on ? "#fff" : "#2f3466", on ? "" : 'stroke="#8f94c9"') + say(x + w / 2, y + 19.5, text, { size: 13, weight: 600, fill: on ? NIGHT : "#fff" });
  const small = (x, y, w) => box(x, y, w, 17, 8.5, "#2f3466", 'stroke="#565b96"') + dark(x + 12, y + 6, w - 24, 5);

  /** The card in the Library that lets the iPhone in, from `y` down. */
  const card = (L, y, inside) => box(136, y, 336, 268 - y, 13, PANEL, EDGE) + light(L("Backup & phone access", "Copia de seguridad y acceso desde el teléfono"), 150, y + 21, L(13, 12), 700) + inside;
  const theSwitch = (L, y, on) => stroke(`M150 ${y - 10}h7v12h-7z`, "#fff", 1.5) + light(L("Use with my iPhone", "Usar con mi iPhone"), 164, y, 13.5, 700) + dark(150, y + 10, 186, 6) + dark(150, y + 21, 134, 6) + pill(368, y - 6, 92, on ? L("Turn Off", "Desactivar") : L("Turn On", "Activar"));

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
        ? light("MonkeyMusic-Setup.exe", 114, 142, 12.5) + button_(114, 222, 136, L("Run anyway", "Ejecutar de todas formas"), { fill: "#fff", color: "#0067c0", r: 2, size: es ? 10.5 : 13.5, fit: es ? 124 : 0 }) + button_(262, 222, 104, L("Don’t run", "No ejecutar"), { fill: "#fff", color: "#0067c0", r: 2, size: 13 })
        : say(114, 132, L("More info", "Más información"), { size: 15, fill: "#fff", weight: 600, ...left }) + box(114, 136, es ? 120 : 68, 1.4, 0, "#fff") + button_(262, 222, 104, L("Don’t run", "No ejecutar"), { fill: "#fff", color: "#0067c0", r: 2, size: 13 }));

    /** Setup's own window. The button to press is the second from the right. */
    const faint = { fill: "#f6f7fa", color: "#b3b7c4", line: "#dcdee8", h: 25, size: 12 };
    const setup = (title, inside, main, last) =>
      desktop() + win(70, 22, 340, 236, L("Monkey Music Setup", "Instalación de Monkey Music")) +
      '<defs><linearGradient id="side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0f22"/><stop offset="1" stop-color="#2a1f5e"/></linearGradient><linearGradient id="bars" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb03a"/><stop offset="1" stop-color="#e2557c"/></linearGradient></defs>' +
      box(70, 48, 100, 170, 0, "url(#side)") + monkey(89, 70, 62) + say(120, 152, "Monkey Music", { size: 11, weight: 700, fill: "#fff" }) +
      [9, 16, 25, 14, 31, 20, 36, 18, 27, 12].map((h, i) => box(93 + i * 5.6, 204 - h, 3.6, h, 1.8, "url(#bars)")).join("") +
      title.map((line, i) => say(184, 76 + i * 20, line, { size: 15, weight: 700, ...left })).join("") + inside + box(70, 218, 340, 1, 0, "#d9dbe4") +
      (last ? button_(146, 225, 80, L("< Back", "< Atrás"), faint) : "") + button_(228, 225, 82, main, { fill: "#dcebff", color: INK, line: BLUE, h: 25, size: 12.5 }) +
      button_(318, 225, 82, L("Cancel", "Cancelar"), last ? faint : { ...faint, fill: "#fff", color: INK, line: "#b9bcc8" });
    const MAIN = [228, 225, 82, 25, 6];

    const monkeyMusic = {
      id: "app",
      name: "Monkey Music",
      scenes: [
        { title: L("Double-click the file you were sent", "Haz doble clic en el archivo que te enviaron"), note: L("It is called <b>MonkeyMusic-Setup.exe</b>. Look in Downloads.", "Se llama <b>MonkeyMusic-Setup.exe</b>. Búscalo en Descargas."), draw: files("MonkeyMusic-Setup.exe"), spot: FILE },
        { title: L(`If you see this, click ${b("More info")}`, `Si ves esto, haz clic en ${b("Más información")}`), note: L("Windows shows it for apps it does not know yet. Go on only if somebody you trust sent you the file.", "Windows lo muestra con apps que aún no conoce. Sigue solo si te envió el archivo alguien de confianza."), draw: guard(false), spot: [110, 117, es ? 128 : 76, 22, 4], enter: "zoom" },
        { title: L(`Then click ${b("Run anyway")}`, `Luego haz clic en ${b("Ejecutar de todas formas")}`), draw: guard(true), spot: [114, 222, 136, 30, 2], enter: "fade" },
        { title: L(`Click ${b("Install")}`, `Haz clic en ${b("Instalar")}`), note: L("It takes less than a minute.", "Tarda menos de un minuto."), draw: setup(es ? ["Bienvenido al Asistente", "de Instalación de", "Monkey Music"] : ["Welcome to", "Monkey Music Setup"], [146, 160, 174].map((y, i) => grey(184, y, [200, 184, 110][i], 7)).join(""), L("Install", "Instalar")), spot: MAIN, enter: "zoom" },
        { title: L(`Leave the box ticked and click ${b("Finish")}`, `Deja la casilla marcada y haz clic en ${b("Terminar")}`), draw: setup(es ? ["Completando el", "Asistente de Instalación"] : ["Completing", "Monkey Music Setup"], grey(184, 116, 190, 7) + box(184, 146, 16, 16, 3, BLUE) + stroke("M188 154l3 3.5 6-7", "#fff", 2) + say(208, 159, L("Open Monkey Music", "Abrir Monkey Music"), { size: 13.5, ...left }), L("Finish", "Terminar"), true), spot: MAIN, enter: "left" },
        {
          title: L("It opens. Search for a song and play it 🎵", "Se abre. Busca una canción y escúchala 🎵"),
          note: L("From now on, open it with its icon on the desktop. To have it on your iPhone too, go on.", "Desde ahora ábrela con su ícono en el escritorio. Para tenerla también en tu iPhone, sigue."),
          draw: desktop() + app(L, box(136, 14, 336, 34, 17, PANEL, 'stroke="#8f94c9"') + stroke("M156 35l5 5", "#fff", 2) + '<circle cx="152" cy="30" r="5.5" fill="none" stroke="#fff" stroke-width="2"/>' + light(L("Search any song", "Busca una canción"), 172, 36, 13) + [60, 104, 148].map((y, i) => box(136, y, 336, 38, 10, PANEL) + box(142, y + 5, 28, 28, 6, ["#ff9f59", "#e2557c", "#6a4bd0"][i]) + dark(182, y + 10, [130, 104, 146][i]) + dark(182, y + 23, [70, 86, 60][i], 5) + `<circle cx="450" cy="${y + 19}" r="12" fill="#fff"/><path d="M446.5 ${y + 13}v12l10-6z" fill="${NIGHT}"/>`).join("") + box(136, 200, 336, 66, 12, "#272b52") + monkey(146, 210, 46) + dark(206, 218, 110) + dark(206, 234, 70, 5), SEARCH),
          spot: [438, 67, 24, 24, 12], finger: [0.6, 0.6], enter: "zoom",
        },
      ],
    };

    const tail = {
      id: "tailscale",
      name: "Tailscale",
      act: L("Get Tailscale", "Obtener Tailscale"),
      scenes: [
        { title: L(`Click the big ${b("Download")} button`, `Haz clic en el botón grande ${b("Download")}`), note: L("Tailscale is free. It is the private road between this computer and your iPhone.", "Tailscale es gratis. Es el camino privado entre esta computadora y tu iPhone."), draw: desktop() + browser("tailscale.com/download/windows") + tailscale(216, 62, 48) + say(240, 140, "Download Tailscale", { size: 20, weight: 700 }) + button_(112, 164, 256, "Download Tailscale for Windows", { fill: "#1f1e1e", h: 38, r: 9, size: 14.5 }) + grey(160, 220, 160), spot: [112, 164, 256, 38, 9] },
        { title: L("Double-click the file it downloads", "Haz doble clic en el archivo que se descarga"), note: L("Its name starts with <b>tailscale-setup</b>.", "Su nombre empieza con <b>tailscale-setup</b>."), draw: files("tailscale-setup.exe", true), spot: FILE, enter: "zoom" },
        { title: L(`Click ${b("Install")}`, `Haz clic en ${b("Install")}`), note: L("If there is a box to agree to the terms, tick it first.", "Significa «Instalar». Si hay una casilla para aceptar los términos, márcala antes."), draw: desktop() + win(110, 40, 260, 196, "Tailscale Setup") + tailscale(212, 82, 56) + say(240, 162, "Tailscale", { size: 18, weight: 700 }) + button_(250, 192, 104, "Install", { fill: "#1f1e1e" }), spot: [250, 192, 104, 30, 6], enter: "zoom" },
        { title: L(`When Windows asks, click ${b("Yes")}`, `Cuando Windows pregunte, haz clic en ${b("Sí")}`), note: L("It should say <b>Tailscale</b>.", "Debe decir <b>Tailscale</b>."), draw: desktop() + box(0, 0, 480, 300, 0, "#000", 'fill-opacity=".45"') + box(116, 26, 248, 226, 9, "#fff") + box(116, 26, 248, 64, 9, "#cfe4ff") + (es ? ["¿Quieres permitir que esta aplicación", "haga cambios en el dispositivo?"] : ["Do you want to allow this app to", "make changes to your device?"]).map((line, i) => say(130, 54 + i * 18, line, { size: 12.5, weight: 600, ...left })).join("") + tailscale(130, 106, 36) + say(178, 122, "Tailscale", { size: 15, weight: 700, ...left }) + grey(178, 130, 110, 7) + grey(130, 166, 170, 7) + button_(130, 206, 104, yes, { fill: "#0067c0" }) + button_(246, 206, 104, "No", { fill: "#f0f1f5", color: INK, line: "#b9bcc8" }), spot: [130, 206, 104, 30, 6], enter: "fade" },
        {
          title: L(`Tailscale opens: click ${b("Log in")}`, `Se abre Tailscale: haz clic en ${b("Log in")}`),
          note: L("Or Sign in, or Get started. No window? Click its icon near the clock, perhaps behind the little arrow <b>^</b>.", "O en Sign in, o en Get started. ¿No hay ventana? Su ícono está junto al reloj, quizá tras la flechita <b>^</b>."),
          draw: desktop() + win(110, 20, 260, 184, "Tailscale") + tailscale(212, 60, 56) + say(240, 140, "Tailscale", { size: 18, weight: 700 }) + button_(170, 158, 140, "Log in", { fill: "#1f1e1e" }) +
            box(302, 229, 170, 31, 9, "#fff") + '<path d="M431 259h16l-8 11z" fill="#fff"/>' + say(387, 249, L("No window? Click here", "¿No hay ventana? Aquí"), { size: 12.5, weight: 600 }) + tailscale(431, 280, 16),
          spot: [170, 158, 140, 30, 6], enter: "zoom",
        },
        { title: L("Pick the account you will use", "Elige la cuenta que vas a usar"), note: L("Remember which one: your iPhone needs <b>the same</b>.", "Recuerda cuál es: tu iPhone necesita <b>la misma</b>."), draw: desktop() + browser("login.tailscale.com") + tailscale(222, 50, 36) + say(240, 108, "Log in", { size: 18, weight: 700 }) + ["Google", "Microsoft", "Apple"].map((name, i) => button_(130, 122 + i * 42, 220, `Sign in with ${name}`, { fill: i === 2 ? INK : GREY, color: i === 2 ? "#fff" : INK, h: 34, r: 9 })).join(""), spot: [130, 122, 220, 118, 9], enter: "zoom" },
        { title: L(`If it asks, click ${b("Connect")}`, `Si te lo pide, haz clic en ${b("Connect")}`), note: L("If it first asks what you will use it for, choose personal use. Then you can close that page.", "Significa «Conectar». Si antes pregunta para qué lo usarás, elige uso personal. Luego puedes cerrar esa página."), draw: desktop() + browser("login.tailscale.com") + tailscale(218, 62, 44) + say(240, 136, "Connect device", { size: 18, weight: 700 }) + grey(170, 150, 140) + button_(160, 184, 160, "Connect", { fill: "#4a5fd0", h: 36, r: 9, size: 15 }), spot: [160, 184, 160, 36, 9], enter: "left" },
      ],
    };

    const page = L("Open Tailscale's Page", "Abrir la página de Tailscale"), wide = es ? 206 : 178;
    const iPhone = {
      id: "iphone",
      name: "iPhone",
      scenes: [
        { title: L(`In Monkey Music, click ${b("Library")}`, `En Monkey Music, haz clic en ${b("Biblioteca")}`), note: L("Have your iPhone with you.", "Ten tu iPhone a la mano."), draw: desktop() + app(L, [0, 1, 2, 3].map((i) => box(136 + (i % 2) * 171, 14 + Math.floor(i / 2) * 128, 165, 120, 12, PANEL) + box(146 + (i % 2) * 171, 24 + Math.floor(i / 2) * 128, 145, 68, 8, ["#ff9f59", "#e2557c", "#6a4bd0", "#2f7de0"][i]) + dark(146 + (i % 2) * 171, 104 + Math.floor(i / 2) * 128, 90)).join(""), 0), spot: [12, row(LIBRARY), 110, 22.5, 11], enter: "zoom" },
        {
          title: L(`Beside “Use with my iPhone”, click ${b("Turn On")}`, `Junto a «Usar con mi iPhone», haz clic en ${b("Activar")}`),
          note: L("It is in the third box. Scroll down a little if you do not see it.", "Está en el tercer cuadro. Baja un poco si no lo ves."),
          draw: desktop() + app(L, light(L("Your Library", "Tu biblioteca"), 138, 25, 15.5, 700) + [[L("Import a playlist", "Importar una playlist"), 34], [L("My Mix", "Mi mix"), 66]].map(([name, y]) => box(136, y, 336, 26, 10, PANEL, EDGE) + light(name, 150, y + 17.5, 11.5, 600) + small(400, y + 4.5, 60)).join("") + card(L, 98, small(150, 130, 84) + small(242, 130, 84) + theSwitch(L, 178, false)), LIBRARY),
          spot: [368, 172, 92, 30, 15], enter: "fade",
        },
        {
          title: L(`If this shows up, click ${b(page)}`, `Si aparece esto, haz clic en ${b(page)}`),
          note: L("Only the first time. If you already see a code, skip this step and the next.", "Solo la primera vez. Si ya ves un código, salta este paso y el siguiente."),
          draw: desktop() + app(L, card(L, 12, theSwitch(L, 66, true) + (es ? ["Último paso, una sola vez: activa la dirección", "privada en la página de Tailscale."] : ["Last step, only once: turn on the private", "address on Tailscale's page."]).map((line, i) => light(line, 150, 126 + i * 17, 12.5)).join("") + pill(362 - wide, 158, wide, page, { on: true }) + pill(370, 158, 90, L("Try Again", "Reintentar"))), LIBRARY),
          spot: [362 - wide, 158, wide, 30, 15], enter: "fade",
        },
        { title: L(`Click ${b("Enable")}, then come back`, `Haz clic en ${b("Enable")} y vuelve`), note: L("It gives this computer a private address: only its name becomes public. If it also offers Funnel, leave that off.", "Significa «Activar»: le da una dirección privada, y solo su nombre se hace público. Si también ofrece Funnel, déjalo apagado."), draw: desktop() + browser("login.tailscale.com") + tailscale(218, 54, 44) + say(240, 126, "HTTPS", { size: 19, weight: 700 }) + grey(150, 138, 180) + grey(180, 152, 120) + button_(160, 174, 160, "Enable", { fill: "#4a5fd0", h: 36, r: 9, size: 15 }) + box(196, 230, 14, 14, 3, "#fff", 'stroke="#b9bcc8" stroke-width="1.6"') + say(218, 241.5, "Funnel", { size: 12.5, fill: "#9a9ca6", ...left }), spot: [160, 174, 160, 36, 9], enter: "zoom" },
        {
          title: L("Point your iPhone’s camera at the code", "Apunta la cámara de tu iPhone al código"),
          note: L(`The one on your screen, not this drawing. Your iPhone shows the rest. No code? Click ${b("Set Up My iPhone")}.`, `Al de tu pantalla, no a este dibujo. Tu iPhone te muestra el resto. ¿No hay código? Haz clic en ${b("Preparar mi iPhone")}.`),
          draw: desktop() + app(L, box(136, 12, 336, 256, 13, PANEL, EDGE) + code(166, 50, 146) + dark(166, 222, 146, 6), LIBRARY) + box(346, 66, 112, 214, 19, "#05060f") + box(352, 72, 100, 202, 14, "#39406f") + code(377, 116, 50) + stroke("M366 122v-16h16M422 106h16v16M438 160v16h-16M382 176h-16v-16", "#ffd60a", 2.6) + box(362, 194, 80, 20, 10, "#ffd60a") + say(402, 208, "Monkey Music", { size: 10, weight: 700 }) + '<circle cx="402" cy="246" r="15" fill="#fff"/><circle cx="402" cy="246" r="12" fill="#fff" stroke="#39406f" stroke-width="2"/>',
          spot: [158, 42, 162, 162, 8], enter: "zoom",
        },
        {
          title: L("Done! Music here and on your iPhone 🎵", "¡Listo! Música aquí y en tu iPhone 🎵"),
          note: L("Leave this computer on, and it works away from home too. A laptop: open and plugged in.", "Deja esta computadora encendida y funciona también fuera de casa. Si es portátil: abierta y enchufada."),
          draw: box(0, 0, 480, 300, 0, NIGHT) + box(70, 54, 218, 142, 10, "#4a4e78") + box(77, 61, 204, 128, 5, PANEL) + monkey(145, 74, 68) + dark(119, 158, 120) + box(119, 158, 50, 7, 3.5, "#ffb03a") +
            '<path d="M50 196h258l13 16a5 5 0 0 1-4 8H41a5 5 0 0 1-4-8z" fill="#5d628f"/>' + box(151, 202, 56, 6, 3, "#4a4e78") + stroke("M40 214c-22 0-14 24-14 34", "#8f94c9", 3.4) + box(11, 246, 30, 38, 6, "#e9ebf3") + box(19, 244, 14, 14, 3, "#8f94c9") + '<circle cx="21" cy="270" r="2.4" fill="#777"/><circle cx="31" cy="270" r="2.4" fill="#777"/>' +
            box(346, 58, 100, 180, 20, "#4a4e78") + box(352, 64, 88, 168, 15, PANEL) + monkey(368, 86, 56) + dark(366, 158, 60) + box(366, 158, 25, 7, 3.5, "#ffb03a") + '<circle cx="396" cy="196" r="14" fill="#fff"/><path d="M392 189v14l11-7z" fill="#0d0f22"/>',
          enter: "zoom", end: true,
        },
      ],
    };
    return [monkeyMusic, tail, iPhone];
  }

  startGuide({
    name: "pc-",
    size: [480, 300],
    title: (L) => L("Monkey Music on your computer", "Monkey Music en tu computadora"),
    chapters,
    link: (id) => (id === "tailscale" ? TAILSCALE : ""),
    notice(L) {
      if (windows) return null;
      const send = button(L("Send the link", "Enviar el enlace"), () => {
        if (navigator.share) return void navigator.share({ url: ADDRESS }).catch(() => {});
        navigator.clipboard?.writeText(ADDRESS).then(() => (send.textContent = L("Copied ✓", "Copiado ✓")), () => {});
      });
      return [L("Do this on a Windows computer.", "Esto se hace en una computadora con Windows."), send];
    },
    help: (L) => [
      [L("The browser does not want to keep the file", "El navegador no quiere guardar el archivo"), L("In the list of downloads, click the three dots or the arrow beside the file, then Keep. If it asks again: Show more, then Keep anyway.", "En la lista de descargas, haz clic en los tres puntos o la flecha junto al archivo y luego en Conservar. Si vuelve a preguntar: Mostrar más y Conservar de todas formas.")],
      [L("There is no Run anyway", "No aparece Ejecutar de todas formas"), L("Some new computers have Smart App Control on, which refuses every app it does not know. It can be turned off in Windows Security, but that lowers the protection for all apps. Another computer may be the better choice.", "Algunas computadoras nuevas tienen activado el Control inteligente de aplicaciones, que rechaza toda app que no conoce. Se puede desactivar en Seguridad de Windows, pero eso baja la protección con todas las apps. Quizá convenga usar otra computadora.")],
      [L("It keeps asking me to install Tailscale or sign in", "Sigue pidiendo instalar Tailscale o iniciar sesión"), L("Open Tailscale: its icon is near the clock. It must say Connected. Then, in Monkey Music, click Try Again.", "Abre Tailscale: su ícono está junto al reloj. Debe decir Connected. Luego, en Monkey Music, haz clic en Reintentar.")],
      [L("No code shows up", "No aparece el código"), L("Under Use with my iPhone, click Set Up My iPhone. Each code works for one day, so you can make a new one whenever you need it.", "Debajo de Usar con mi iPhone, haz clic en Preparar mi iPhone. Cada código sirve un día, y puedes crear otro cuando lo necesites.")],
      [L("The iPhone does not find the computer", "El iPhone no encuentra la computadora"), L("The computer must be on, with Tailscale connected on both, using the same account. A laptop must be open and plugged in. If it worked for months and then stopped, open Tailscale on both: it may want you to sign in again.", "La computadora debe estar encendida, con Tailscale conectado en ambos y con la misma cuenta. Si es portátil, abierta y enchufada. Si funcionó durante meses y luego dejó de hacerlo, abre Tailscale en ambos: quizá pida iniciar sesión otra vez.")],
      [L("Can the laptop stay closed?", "¿Puede quedarse cerrada la portátil?"), L("Only if Windows is told so. Click Start, type lid, open “Change what closing the lid does” and, for when it is plugged in, choose Do nothing.", "Solo si se lo dices a Windows. Haz clic en Inicio, escribe «cerrar la tapa», abre esa opción y elige No hacer nada para cuando está enchufada.")],
      [L("Do I have to open it every day?", "¿Tengo que abrirla todos los días?"), L("Not for the iPhone. Once that is turned on, Monkey Music starts by itself when you sign in to Windows, and keeps the computer awake while it is plugged in.", "Para el iPhone no. Una vez activado, Monkey Music se inicia sola cuando entras a Windows y evita que la computadora se suspenda mientras esté enchufada.")],
      [L("How do I update it?", "¿Cómo se actualiza?"), L("Monkey Music shows a button at the top when there is a newer version: click it, then Update Now. Your music and playlists stay. If yours never shows it, open a newer MonkeyMusic-Setup.exe once.", "Monkey Music muestra un botón arriba cuando hay una versión nueva: haz clic en él y luego en Actualizar ahora. Tu música y tus playlists se quedan. Si la tuya nunca lo muestra, abre una vez un MonkeyMusic-Setup.exe más nuevo.")],
      [L("Is it private?", "¿Es privado?"), L("Yes. The music and playlists on this computer are yours alone, and only devices signed in to your own Tailscale account can reach it. This page keeps nothing about you.", "Sí. La música y las playlists de esta computadora son solo tuyas, y solo llegan a ella los dispositivos con tu propia cuenta de Tailscale. Esta página no guarda nada sobre ti.")],
    ],
  });
}
