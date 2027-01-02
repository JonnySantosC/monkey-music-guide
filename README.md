# Monkey Music, step by step

Two guides that show, one click at a time, how to install Monkey Music. The screen in
the picture can be tapped, swiped or watched. English and Spanish.

- [On a Windows computer](https://jonnysantosc.github.io/monkey-music-guide/pc), and on
  its owner's iPhone through it
- [On an iPhone](https://jonnysantosc.github.io/monkey-music-guide/), with an invitation

## The files

- `guide.js`, `guide.css`: moving through the steps, and how it looks, for both
- `draw.js`: what both draw with
- `index.html`, `scenes.js`, `iphone.js`: the iPhone guide
- `pc.html`, `pc.js`: the computer guide
- `updates/`: newer versions of the Windows and Android app, where the installed
  ones look for them. They are sealed: only an installed Monkey Music can open them,
  and it takes only what carries its maker's signature

The guides are only a how-to. There is no music here and no way into anybody's
computer. A personal invitation adds its own details after the `#` in the address,
which a browser never sends to the site. The pages store nothing but the step you
are on, until you close the tab.

There is nothing to build: GitHub Pages serves the files as they are. After changing
one of the guides' files, raise the number after `?` in both pages, so nobody gets
half of the old guide.

`.nojekyll` tells GitHub Pages to leave the files alone.
