# Library

A local app for the icons and fonts my flavours, brands and projects use, on Linux and WSL. It started as a
stand-in for Nucleo (icons) and Fontbase (fonts).

The icons and fonts aren't in this repo. They live in a **library folder** you choose, so put it somewhere
that syncs (OneDrive through rclone, a NAS share, Syncthing) and every computer sees the same library. That
keeps this repo public and small, and the icon sets' and fonts' licences stay with the files.

```sh
npm run library        # from the toolkit's root; opens on the library folder setup the first time
```

## What's in the library folder

| Path | What |
| --- | --- |
| `icons/<set>/…/<name>.svg` | The icons. A set is a folder; folders inside it stay. Add or delete files by hand if you like |
| `fonts/<family>/<weight>-<style>.{ttf,otf,woff2}` | The fonts: a TTF or OTF to install and a WOFF2 for websites |
| `library.json` | Tags, collections, fonts' sources, and brands and projects |

Which folder, and where collections, brands and projects sync to on **this** computer, are in
`~/.config/library/config.json` (the app reads `~/.config/icons/config.json` if that doesn't exist yet).
`LIBRARY_FOLDER` overrides the folder.

Reading every SVG takes minutes on a NAS, so the app keeps a list of icon ids and their styles in
`~/.cache/library/` and only reads the icons on the page you're looking at. Each time it starts, it looks
through the icons folder in the background for icons added since (by hand, or from another computer).
Delete that cache to have every icon's style worked out again.

Icons are cleaned with SVGO when they're imported, using `config/svgo.config.mjs` (its comments say what each
setting does). Icons with one colour are changed to `currentColor`, so they take the **main colour** chosen
above any grid of icons; full colour icons and emoji keep their own. After changing the settings, run
`npm run library -w library -- clean [set]` to clean the icons already in the library again.

Each icon has a **style**: outline, filled, monochrome, duotone, full colour or emoji. The set's folder names
decide it where they say (`outline-24`, `solid`, `duotone`, `twemoji`); otherwise the SVG does (strokes with
no fill are outline, see-through parts duotone, several colours full colour).

## Flavours, brands and projects

Each one has an **icon for each role** (close, menu, search, external-link…, or your own) and a **font for
each role** (main, heading, display, code, or your own), plus **collections** of the other icons it uses.
Its page shows all of them, and every icon it uses in one grid. Change a role and everything using it
changes.

- **Flavours** are the toolkit's. Their icon roles are saved in `packages/tokens/src/flavours.json` as icon
  ids, never the SVGs, and a flavour inherits the roles of the one it's built on. Their fonts are the
  flavour's font stacks: choosing one puts it first and keeps the fallbacks.
- **Brands and projects** are private and saved in `library.json`. Give one a folder in a repo and it's
  written there whenever it changes: `icons/<role>.svg` (or `icons/sprite.svg`) and `fonts/` with each
  family's WOFF2 files and a `fonts.css`. `.library.json` there lists what the app wrote; it only ever
  removes those files.

To choose an icon for a role, use _Choose_ on the role (or open any icon and use _Use it for a role_).

## Icons

- **Search** by name, set or tag. Click an icon to copy it (SVG, JSX, data URI, CSS `url()`), download it,
  change its colour, stroke width and size first, tag it, use it for a role, or put it in collections. Drag
  an icon into another app to drop its SVG; drop it on the desktop or in Files for a file.
- **Collections:** tick icons, then _Add to collection_. A collection can say which flavour, brand or
  project it's for. Give one a folder in a repo (Settings) and it's written there as SVG files or one
  `sprite.svg`, in its own colour, stroke and size. `.icons.json` in that folder lists what the app wrote.
- **Import** SVG files, a folder (such as an export from Nucleo), or a whole
  [SVG Repo](https://www.svgrepo.com) collection from its link, every page of it. The SVG Repo import asks
  for one thing a second, as SVG Repo asks, and saves the collection's licence with the set: check it before
  using the icons. It skips icons the set already has, so if it stops, import the collection again to carry on.
  In a terminal, `svgrepo` takes several links.

Anything linked to a folder re-syncs whenever the library changes, including changes synced from another
computer, while the app is running.

## Fonts

- **Search Google Fonts** (through [Fontsource](https://fontsource.org), which has all of them and more),
  preview them in your own text, and add the weights and styles you want. Each comes in its main subset,
  usually latin.
- **Add font files**: TTF, OTF, WOFF or WOFF2. The weight and style are read from each file, and whichever of
  TTF/OTF and WOFF2 is missing is made.
- **Install on this computer**, one family or several at once. On Linux they go in
  `~/.local/share/fonts/library/` (then `fc-cache`); in WSL they're installed for the Windows user, in
  `%LOCALAPPDATA%\Microsoft\Windows\Fonts` and the registry.
- Each font's page has its files to download, the `@font-face` CSS, and what uses it.

## From a terminal

```sh
npm run library -w library -- sync [collection | owner/<slug>]
npm run library -w library -- import ~/Downloads/pack my-set
npm run library -w library -- svgrepo https://www.svgrepo.com/collection/medical-line-icons-vector-collection/
npm run library -w library -- font inter 400,600,700
npm run library -w library -- install inter quicksand
npm run library -w library -- fonts ~/Downloads/some-fonts      # every font file in a folder, grouped into families
npm run library -w library -- sets ~/Downloads/icon-packs       # each folder in it becomes a set
```

### Moving from Nucleo and FontBase

Both only read the old app's folder, and can run again as more of it syncs: what's new is added and the
rest is updated.

```sh
npm run library -w library -- nucleo "/path/to/Nucleo"                   # sets, names, tags; projects become collections
npm run library -w library -- fontbase "/path/to/FontBase" "Windows"     # its fonts; collections (except those listed) become projects
```

Nucleo icons come in several styles and sizes with one name, so each gets a folder (`outline-24/bouquet`).
From FontBase, only the Google fonts a collection uses are copied: the rest are a search away.

## Running it all the time

```sh
npm run build -w library && npm run install-service -w library   # systemd user service on http://localhost:5274
```

Then install `http://localhost:5274` as an app from Edge. `vicinae/search-library.sh` is a Vicinae script
command that opens an icon search: link it into `~/.local/share/vicinae/scripts` and run
_Reload Script Directories_.

## Not done yet

Icon fonts, editing an icon's paths, syncing changes from a repo folder back into the library, the
toolkit's components using a flavour's icon roles, and adding a font a flavour uses to the toolkit's
`fonts.js`.
