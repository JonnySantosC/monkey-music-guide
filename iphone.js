// The iPhone guide. Who it is for is in the part of the address after "#", which
// a browser never sends anywhere: this page itself knows nobody.
"use strict";
{
  const STORE = "https://apps.apple.com/app/id1470499037";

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
  /** "Continue" was pressed before the computer could be reached. */
  let asked = false;

  const guide = startGuide({
    name: "",
    size: [300, 390],
    lang: q.get("l"),
    title: (L) => L("Monkey Music on your iPhone", "Monkey Music en tu iPhone"),
    chapters: (es) => chaptersFor({ es, kind, mine: Boolean(q.get("m")), shared: Boolean(invitation) || !personal }),
    link: (id) => (id === "tailscale" ? STORE : id === "accept" ? invitation : join),
    state: (id, L) => personal && id === "add" && L("Waiting for Tailscale. This page goes on by itself.", "Esperando a Tailscale. Esta página sigue sola."),
    notice(L) {
      if (inside) {
        const copy = button(L("Copy the link", "Copiar el enlace"), () => navigator.clipboard?.writeText(location.href).then(() => (copy.textContent = "✓"), () => {}));
        return [L("This window cannot install the app. Open this link in Safari.", "Esta ventana no puede instalar la app. Abre este enlace en Safari."), copy];
      }
      if (personal) return null;
      const computer = Object.assign(document.createElement("a"), { href: "pc", textContent: L("Set up your own computer", "Prepara tu propia computadora") });
      return [L("This is only practice. To install for real, open the link you were sent.", "Esto es solo práctica. Para instalar de verdad, abre el enlace que te enviaron."), computer];
    },
    press(id) {
      if (id !== "add" || asked) return false;
      // Straight to a page that cannot open yet would only show an error. Asked
      // a second time, it is opened all the same.
      asked = true;
      void knock().then(() => {
        if (!through) guide.say(guide.L("Not connected yet. Open Tailscale and turn its switch on.", "Aún no hay conexión. Abre Tailscale y enciende su interruptor."));
      });
      return true;
    },
    shown() {
      const other = $("other-safari");
      if (other) other.onclick = () => { guide.stop(); openChoice(); };
    },
    help: (L) => [
      [L("The page keeps waiting", "La página se queda esperando"), L("Open Tailscale and check that the switch at the top is on. Another VPN turns Tailscale off: only one can be on at a time.", "Abre Tailscale y revisa que el interruptor de arriba esté encendido. Otra VPN apaga Tailscale: solo puede haber una encendida.")],
      [L("Tailscale is on, but it still waits", "Tailscale está encendido, pero sigue esperando"), L("Accept the invitation with the same account you use in Tailscale. If you used another one, open the invitation again and switch accounts. The computer with the music must be on too.", "Acepta la invitación con la misma cuenta que usas en Tailscale. Si usaste otra, abre de nuevo la invitación y cambia de cuenta. La computadora con la música también debe estar encendida.")],
      [L("I do not see Add to Home Screen", "No veo Agregar a Inicio"), L("Use Safari. In the Share list, scroll down, or tap View More or Show More. Still not there? At the very bottom tap Edit Actions and add it.", "Usa Safari. En la lista de Compartir, baja, o toca Ver más o Mostrar más. ¿Aún no aparece? Hasta abajo, toca Editar acciones y agrégalo.")],
      [L("The link no longer works", "El enlace ya no funciona"), L("Invitations run out, and each one is for one phone. Ask for a new one.", "Las invitaciones vencen, y cada una es para un solo teléfono. Pide otra.")],
      [L("The icon opens, but nothing loads", "El ícono abre, pero no carga nada"), L("Tailscale is off. Turn it on and open the icon again. Downloaded songs play without it.", "Tailscale está apagado. Enciéndelo y abre el ícono otra vez. Las canciones descargadas suenan sin él.")],
      [L("Is it private?", "¿Es privado?"), L("Yes. Your phone talks straight to the computer with the music, and only people who were invited can reach it. This page keeps nothing about you.", "Sí. Tu teléfono habla directamente con la computadora de la música, y solo llegan los invitados. Esta página no guarda nada sobre ti.")],
    ],
  });

  function openChoice() {
    const { L } = guide;
    const kinds = [["menu", "≡", L("Three lines, left of the address", "Tres líneas, a la izquierda de la dirección")], ["dots", "⋯", L("Three dots, right of the address", "Tres puntos, a la derecha de la dirección")], ["share", "", L("A square with an arrow, bottom middle", "Un cuadro con una flecha, abajo en el centro")], ["ipad", "", L("A square with an arrow, top right (iPad)", "Un cuadro con una flecha, arriba a la derecha (iPad)")]];
    guide.sheet(L("What does your Safari show?", "¿Qué muestra tu Safari?"), kinds.map(([is, sign, text]) => {
      const el = button(`<b>${sign || '<svg viewBox="-12 -14 24 26"><path d="M-3.5 -3H-7V9H7V-3H3.5M0 3V-10.5M-4 -6.5L0 -10.5L4 -6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'}</b><span>${text}</span>`, () => {
        kind = is;
        $("help").close();
        guide.rebuild();
      }, is === kind);
      el.className = "choice";
      return el;
    }));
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
      guide.stop();
      const yes = $("yes");
      yes.querySelector("p").textContent = guide.L("Connected! Opening the last step…", "¡Conectado! Abriendo el último paso…");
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
}
