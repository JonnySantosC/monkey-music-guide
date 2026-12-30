// Moves through the steps. Who this is for is in the part of the address after
// "#", which a browser never sends anywhere: this page itself knows nobody.
"use strict";
{
  const STORE = "https://apps.apple.com/app/id1470499037";
  const $ = (id) => document.getElementById(id);

  /* ---------- The visitor ---------- */

  const q = new URLSearchParams(location.hash.slice(1));
  const host = q.get("h") || "", token = q.get("t") || "", share = q.get("s") || "";
  // Only a computer inside Tailscale, only a well-formed invitation: a made-up link leads nowhere.
  const personal = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.ts\.net(:\d{2,5})?$/.test(host) && /^[A-Za-z0-9_-]{20,60}$/.test(token);
  const join = personal ? `https://${host}/join/${token}` : "";
  const invitation = personal && /^[A-Za-z0-9/_?=&%.-]{5,200}$/.test(share) ? `https://login.tailscale.com/${share}` : "";

  const agent = navigator.userAgent;
  const version = Number(/Version\/(\d+)/.exec(agent)?.[1] ?? 0);
  const iPad = /iPad/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
  const iPhone = /iPhone|iPod/.test(agent);
  // An app's own little browser has no way to put anything on the Home Screen.
  const inside = iPhone && !version;
  let kind = iPad ? "ipad" : version && version < 26 ? "share" : version === 26 ? "dots" : "menu";
  if (!iPhone && !iPad) kind = "menu";

  const keep = {
    get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* private mode */ } },
  };
  let es = (keep.get("lang") || q.get("l") || navigator.language).startsWith("es");
  const L = (en, spanish) => (es ? spanish : en);

  /* ---------- Where they are ---------- */

  let chapters = [];
  let chapter = 0, scene = 0;
  /** Chapters whose real button has been pressed. */
  const pressed = new Set((keep.get("pressed") || "").split(",").filter(Boolean));
  let watching = 0;
  /** "Continue" was pressed before the computer could be reached. */
  let asked = false;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const now = () => chapters[chapter].scenes[scene];
  const isFirst = () => chapter === 0 && scene === 0;
  const isLast = () => chapter === chapters.length - 1 && scene === chapters[chapter].scenes.length - 1;

  function build() {
    chapters = chaptersFor({ es, kind, mine: Boolean(q.get("m")), shared: Boolean(invitation) || !personal });
    chapter = Math.min(chapter, chapters.length - 1);
    scene = Math.min(scene, chapters[chapter].scenes.length - 1);
  }

  function button(html, onclick, on) {
    const el = document.createElement("button");
    el.type = "button";
    el.innerHTML = html;
    el.onclick = onclick;
    if (on) el.setAttribute("aria-current", "step");
    return el;
  }

  function words() {
    document.documentElement.lang = es ? "es" : "en";
    $("brand").textContent = "Monkey Music";
    document.title = L("Monkey Music on your iPhone", "Monkey Music en tu iPhone");
    $("language").textContent = es ? "English" : "Español";
    $("help-open").textContent = L("Help", "Ayuda");
    $("back").textContent = L("Back", "Atrás");
    const notice = $("notice");
    notice.hidden = !(inside || !personal);
    notice.textContent = inside
      ? L("This window cannot install the app. Open this link in Safari.", "Esta ventana no puede instalar la app. Abre este enlace en Safari.")
      : L("This is the practice version. To install for real, open the link you were sent.", "Esta es la versión de práctica. Para instalar de verdad, abre el enlace que te enviaron.");
    if (inside) notice.append(button(L("Copy the link", "Copiar el enlace"), (e) => navigator.clipboard?.writeText(location.href).then(() => (e.target.textContent = "✓"), () => {})));
    fillHelp();
  }

  function show(enter = "fade") {
    const at = now(), { scenes, id, act } = chapters[chapter];
    keep.set("at", `${id}:${scene}`);
    $("title").innerHTML = at.title;
    $("note").innerHTML = at.note || "";
    const other = $("other-safari");
    if (other) other.onclick = () => { stop(); openChoice(); };

    // The picture: the new one comes in over the old one.
    const screen = $("screen"), layer = document.createElement("div");
    layer.className = `layer ${calm.matches ? "" : enter}`;
    layer.innerHTML = `<svg viewBox="0 0 300 390" role="img">${at.draw}</svg>`;
    layer.firstChild.setAttribute("aria-label", $("title").textContent);
    const old = [...screen.children];
    screen.append(layer);
    setTimeout(() => old.forEach((el) => el.remove()), calm.matches ? 0 : 380);

    const spot = $("spot"), finger = $("finger");
    spot.hidden = finger.hidden = !at.spot;
    if (at.spot) {
      const [x, y, w, h, r] = at.spot;
      // By the edge, so that the words can still be read.
      const [fx, fy] = at.finger || [w > 120 ? 0.9 : 0.84, 0.86];
      Object.assign(spot.style, { left: `${x / 3}%`, top: `${y / 3.9}%`, width: `${w / 3}%`, height: `${h / 3.9}%` });
      spot.style.setProperty("--r", `${((r + 4) / 300) * 100}cqw`);
      spot.setAttribute("aria-label", $("title").textContent);
      Object.assign(finger.style, { left: `${(x + w * fx) / 3}%`, top: `${(y + h * fy) / 3.9}%` });
      finger.classList.remove("in");
      void finger.offsetWidth;
      finger.classList.add("in");
    }

    $("chapters").replaceChildren(...chapters.map((c, i) => {
      const el = button(`<i>${i < chapter ? "✓" : i + 1}</i><span>${c.name}</span>`, () => go(i, 0), i === chapter);
      el.classList.toggle("done", i < chapter);
      el.style.setProperty("--part", i < chapter ? 1 : i > chapter ? 0 : (scene + 1) / scenes.length);
      return el;
    }));
    $("steps").replaceChildren(...scenes.map((s, i) => {
      const li = document.createElement("li");
      li.append(button(s.title, () => go(chapter, i), i === scene));
      return li;
    }));
    $("dots").replaceChildren(...scenes.map((_, i) => Object.assign(document.createElement("i"), { className: i === scene ? "on" : "" })));

    // The button that does it for real.
    const link = $("act"), did = pressed.has(id);
    const href = id === "tailscale" ? STORE : id === "accept" ? invitation : join;
    link.hidden = !href || Boolean(at.end);
    link.textContent = did && id !== "add" ? L("I did it, next", "Ya lo hice, sigue") : act;
    if (href) link.href = href;
    link.target = id === "add" ? "" : "_blank";
    $("state").hidden = !(personal && id === "add") || Boolean(at.end);
    $("state").textContent = L("Waiting for Tailscale. This page goes on by itself.", "Esperando a Tailscale. Esta página sigue sola.");
    $("back").disabled = isFirst();
    $("next").textContent = isLast() ? L("Start again", "Otra vez") : L("Next", "Siguiente");
    $("watch").textContent = watching ? L("❚❚ Stop", "❚❚ Parar") : L("▶ Watch", "▶ Ver");
    if (at.end) party();
  }

  function go(c, s) {
    stop();
    const back = c < chapter || (c === chapter && s < scene);
    [chapter, scene] = [c, s];
    show(back ? "back" : now().enter);
  }
  function forward() {
    if (isLast()) [chapter, scene] = [0, 0];
    else if (scene < chapters[chapter].scenes.length - 1) scene++;
    else [chapter, scene] = [chapter + 1, 0];
    show(now().enter);
  }
  function backward() {
    if (isFirst()) return;
    stop();
    if (scene) scene--;
    else {
      chapter--;
      scene = chapters[chapter].scenes.length - 1;
    }
    show("back");
  }

  /* ---------- Tapping, and watching it done ---------- */

  function press(then) {
    $("phone").classList.add("press");
    setTimeout(() => {
      $("phone").classList.remove("press");
      then();
    }, calm.matches ? 0 : 200);
  }
  let pressing = false;
  $("spot").onclick = () => {
    if (pressing) return;
    pressing = true;
    stop();
    press(() => { pressing = false; forward(); });
  };
  // Anywhere else on the phone: the right place shakes.
  $("screen").onclick = () => {
    const spot = $("spot");
    spot.classList.remove("here");
    void spot.offsetWidth;
    spot.classList.add("here");
  };

  function stop() {
    if (!watching) return;
    clearTimeout(watching);
    watching = 0;
    $("watch").textContent = L("▶ Watch", "▶ Ver");
  }
  function watch() {
    const tick = () => {
      watching = setTimeout(() => press(() => {
        if (!watching) return;
        const ends = scene === chapters[chapter].scenes.length - 1;
        // One chapter at a time: then it is the visitor's turn.
        if (ends) {
          scene = 0;
          stop();
          return show("fade");
        }
        tick();
        forward();
      }), 2300);
    };
    tick();
    show("");
  }

  $("watch").onclick = () => (watching ? stop() : watch());
  $("next").onclick = () => { stop(); forward(); };
  $("back").onclick = backward;
  $("act").onclick = (e) => {
    stop();
    const { id } = chapters[chapter];
    if (id === "add") {
      // Straight to a page that cannot open yet would only show an error. Asked
      // a second time, it is opened all the same.
      if (asked) return;
      e.preventDefault();
      asked = true;
      return void knock().then(() => {
        if (!through) $("state").textContent = L("Not connected yet. Open Tailscale and turn its switch on.", "Aún no hay conexión. Abre Tailscale y enciende su interruptor.");
      });
    }
    if (pressed.has(id)) {
      e.preventDefault();
      return go(chapter + 1, 0);
    }
    pressed.add(id);
    keep.set("pressed", [...pressed].join());
    // After the link has opened.
    setTimeout(() => show(""), 600);
  };
  $("language").onclick = () => {
    stop();
    es = !es;
    keep.set("lang", es ? "es" : "en");
    build();
    words();
    show("");
  };
  addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]")) return;
    if (e.key === "ArrowRight") $("next").click();
    if (e.key === "ArrowLeft") backward();
  });
  let from = null;
  const phone = $("phone");
  phone.addEventListener("touchstart", (e) => { from = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
  phone.addEventListener("touchend", (e) => {
    if (!from) return;
    const dx = e.changedTouches[0].clientX - from.clientX, dy = e.changedTouches[0].clientY - from.clientY;
    from = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx > 0) backward();
    else if (!isLast()) { stop(); forward(); }
  }, { passive: true });

  /* ---------- Help ---------- */

  function sheet(title, content) {
    const box = $("help");
    box.children[0].textContent = title;
    box.children[1].replaceChildren(...content);
    box.children[2].textContent = L("Close", "Cerrar");
    if (!box.open) box.showModal();
  }
  $("help").children[2].onclick = () => $("help").close();
  $("help").onclick = (e) => { if (e.target === $("help")) $("help").close(); };

  let answers = [];
  function fillHelp() {
    answers = [
      [L("The page keeps waiting", "La página se queda esperando"), L("Open Tailscale and check that the switch at the top is on. Another VPN turns Tailscale off: only one can be on at a time.", "Abre Tailscale y revisa que el interruptor de arriba esté encendido. Otra VPN apaga Tailscale: solo puede haber una encendida.")],
      [L("Tailscale is on, but it still waits", "Tailscale está encendido, pero sigue esperando"), L("Accept the invitation with the same account you use in Tailscale. If you used another one, open the invitation again and switch accounts. The computer with the music must be on too.", "Acepta la invitación con la misma cuenta que usas en Tailscale. Si usaste otra, abre de nuevo la invitación y cambia de cuenta. La computadora con la música también debe estar encendida.")],
      [L("I do not see Add to Home Screen", "No veo Agregar a Inicio"), L("Use Safari. In the Share list, scroll down or tap View More.", "Usa Safari. En la lista de Compartir, baja o toca Ver más.")],
      [L("The link no longer works", "El enlace ya no funciona"), L("Invitations run out, and each one is for one phone. Ask for a new one.", "Las invitaciones vencen, y cada una es para un solo teléfono. Pide otra.")],
      [L("The icon opens, but nothing loads", "El ícono abre, pero no carga nada"), L("Tailscale is off. Turn it on and open the icon again. Downloaded songs play without it.", "Tailscale está apagado. Enciéndelo y abre el ícono otra vez. Las canciones descargadas suenan sin él.")],
      [L("Is it private?", "¿Es privado?"), L("Yes. Your phone talks straight to the computer with the music, and only people who were invited can reach it. This page keeps nothing about you.", "Sí. Tu teléfono habla directamente con la computadora de la música, y solo llegan los invitados. Esta página no guarda nada sobre ti.")],
    ];
  }
  $("help-open").onclick = () => {
    stop();
    sheet(L("Something not right?", "¿Algo no va bien?"), answers.map(([ask, answer]) => {
      const one = document.createElement("details");
      one.name = "help";
      one.append(Object.assign(document.createElement("summary"), { textContent: ask }), Object.assign(document.createElement("p"), { textContent: answer }));
      return one;
    }));
  };
  function openChoice() {
    const kinds = [["menu", "≡", L("Three lines, left of the address", "Tres líneas, a la izquierda de la dirección")], ["dots", "⋯", L("Three dots, right of the address", "Tres puntos, a la derecha de la dirección")], ["share", "", L("A square with an arrow, bottom middle", "Un cuadro con una flecha, abajo en el centro")], ["ipad", "", L("A square with an arrow, top right (iPad)", "Un cuadro con una flecha, arriba a la derecha (iPad)")]];
    sheet(L("What does your Safari show?", "¿Qué muestra tu Safari?"), kinds.map(([is, sign, text]) => {
      const el = button(`<b>${sign || '<svg viewBox="-12 -14 24 26"><path d="M-3.5 -3H-7V9H7V-3H3.5M0 3V-10.5M-4 -6.5L0 -10.5L4 -6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'}</b><span>${text}</span>`, () => {
        kind = is;
        $("help").close();
        build();
        scene = 0;
        show("fade");
      }, is === kind);
      el.className = "choice";
      return el;
    }));
  }

  function party() {
    if (calm.matches) return;
    const bits = Array.from({ length: 26 }, (_, i) => {
      const bit = document.createElement("span");
      bit.className = "bit";
      Object.assign(bit.style, { left: `${4 + Math.random() * 92}%`, background: ["#ffb03a", "#ff5a4e", "#8f9bff", "#5fe0a0"][i % 4], animationDelay: `${Math.random() * 0.5}s` });
      return bit;
    });
    phone.append(...bits);
    setTimeout(() => bits.forEach((bit) => bit.remove()), 2600);
  }

  /* ---------- Going on by itself ---------- */

  // Knocks at the computer. It answers only once Tailscale is on and lets this
  // phone in, and then the invitation itself can open.
  let busy = false, through = false;
  async function knock() {
    if (busy || through || document.hidden) return;
    busy = true;
    const cut = new AbortController(), late = setTimeout(() => cut.abort(), 4000);
    try {
      await fetch(`https://${host}/icon-192.png`, { mode: "no-cors", cache: "no-store", credentials: "omit", signal: cut.signal });
      through = true;
      stop();
      const yes = $("yes");
      yes.querySelector("p").textContent = L("Connected! Opening the last step…", "¡Conectado! Abriendo el último paso…");
      yes.hidden = false;
      setTimeout(() => location.replace(join), 1100);
    } catch {
      // Not yet.
    } finally {
      clearTimeout(late);
      busy = false;
    }
  }
  if (personal && !inside) {
    void knock();
    setInterval(knock, 2500);
    document.addEventListener("visibilitychange", knock);
    // Back from there with the Back button: not stuck behind the message.
    addEventListener("pageshow", (e) => { if (e.persisted) { through = false; $("yes").hidden = true; } });
  }
  addEventListener("hashchange", () => location.reload());

  build();
  const [id, at] = (keep.get("at") || "").split(":");
  const was = chapters.findIndex((c) => c.id === id);
  if (was >= 0 && chapters[was].scenes[at]) [chapter, scene] = [was, Number(at)];
  words();
  show("");
}
