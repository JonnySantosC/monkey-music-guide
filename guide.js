// Moves through the steps of a guide. Which guide it is comes from the page:
//   name         where it keeps its place, apart from the other guide
//   size         of the drawings
//   title, chapters, help, notice   its words, in the visitor's language
//   link(id)     where a chapter's real button leads, if anywhere
//   state(id)    a line under that button
//   press(id)    takes over that button when it answers true
//   shown()      after each step is drawn
"use strict";

const $ = (id) => document.getElementById(id);

function button(html, onclick, on) {
  const el = document.createElement("button");
  el.type = "button";
  el.innerHTML = html;
  el.onclick = onclick;
  if (on) el.setAttribute("aria-current", "step");
  return el;
}

function startGuide(guide) {
  const [WIDE, HIGH] = guide.size;

  const keep = {
    get: (k) => { try { return sessionStorage.getItem(guide.name + k); } catch { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(guide.name + k, v); } catch { /* private mode */ } },
  };
  let es = (keep.get("lang") || guide.lang || navigator.language).startsWith("es");
  const L = (en, spanish) => (es ? spanish : en);

  // A share of the drawing, for what lies on top of it.
  const part = (n, of) => `${(n / of) * 100}%`;

  /* ---------- Where they are ---------- */

  let chapters = [];
  let chapter = 0, scene = 0;
  /** Chapters whose real button has been pressed. */
  const pressed = new Set((keep.get("pressed") || "").split(",").filter(Boolean));
  let watching = 0;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const now = () => chapters[chapter].scenes[scene];
  const isFirst = () => chapter === 0 && scene === 0;
  const isLast = () => chapter === chapters.length - 1 && scene === chapters[chapter].scenes.length - 1;

  function build() {
    chapters = guide.chapters(es);
    chapter = Math.min(chapter, chapters.length - 1);
    scene = Math.min(scene, chapters[chapter].scenes.length - 1);
  }

  function words() {
    document.documentElement.lang = es ? "es" : "en";
    $("brand").textContent = "Monkey Music";
    document.title = guide.title(L);
    $("language").textContent = es ? "English" : "Español";
    $("help-open").textContent = L("Help", "Ayuda");
    $("back").textContent = L("Back", "Atrás");
    const notice = guide.notice(L);
    $("notice").hidden = !notice;
    $("notice").replaceChildren(...(notice ? [notice[0], " ", notice[1]] : []));
  }

  function show(enter = "fade") {
    const at = now(), { scenes, id, act } = chapters[chapter];
    keep.set("at", `${id}:${scene}`);
    $("title").innerHTML = at.title;
    $("note").innerHTML = at.note || "";
    guide.shown?.();

    // The picture: the new one comes in over the old one.
    const screen = $("screen"), layer = document.createElement("div");
    layer.className = `layer ${calm.matches ? "" : enter}`;
    layer.innerHTML = `<svg viewBox="0 0 ${WIDE} ${HIGH}" role="img">${at.draw}</svg>`;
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
      Object.assign(spot.style, { left: part(x, WIDE), top: part(y, HIGH), width: part(w, WIDE), height: part(h, HIGH) });
      spot.style.setProperty("--r", `${((r + 4) / WIDE) * 100}cqw`);
      spot.setAttribute("aria-label", $("title").textContent);
      Object.assign(finger.style, { left: part(x + w * fx, WIDE), top: part(y + h * fy, HIGH) });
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
    const href = guide.link(id);
    const state = at.end ? "" : guide.state?.(id, L);
    link.hidden = !href || Boolean(at.end);
    link.textContent = did ? L("I did it, next", "Ya lo hice, sigue") : act;
    if (href) link.href = href;
    link.target = !href || href.startsWith("https:") ? "_blank" : "";
    $("state").hidden = !state;
    $("state").textContent = state || "";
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
    if (guide.press?.(id)) return e.preventDefault();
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

  $("help-open").onclick = () => {
    stop();
    sheet(L("Something not right?", "¿Algo no va bien?"), guide.help(L).map(([ask, answer]) => {
      const one = document.createElement("details");
      one.name = "help";
      one.append(Object.assign(document.createElement("summary"), { textContent: ask }), Object.assign(document.createElement("p"), { textContent: answer }));
      return one;
    }));
  };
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

  addEventListener("hashchange", () => location.reload());

  build();
  const [id, at] = (keep.get("at") || "").split(":");
  const was = chapters.findIndex((c) => c.id === id);
  if (was >= 0 && chapters[was].scenes[at]) [chapter, scene] = [was, Number(at)];
  words();
  show("");

  return {
    L: (en, spanish) => L(en, spanish),
    stop,
    sheet,
    /** Draws the steps anew after something about the visitor changed. */
    rebuild() {
      build();
      scene = 0;
      show("fade");
    },
    say: (text) => { $("state").textContent = text; },
  };
}
