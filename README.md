**English** · [繁體中文](README.zh-TW.md)

<p align="center"><img src="dist/brand/jamcorner.svg" width="90" height="90" alt="JamCorner"></p>

# JamCorner 1.1

Build a backing track for guitar practice. Enter chords, pick a rhythm and play along with drums, bass and keys. JamCorner runs in your browser on desktop, tablet and phone. No account or installation required.

**[Open JamCorner](https://jamcorner.logicresonance.com/)** · [Example chart](examples/slow-blues.md) · [Changelog](CHANGELOG.md) · [Sample credits](dist/credits.txt)

## Play a Slow Blues exercise

1. Open **Markdown** in the header. On a phone, tap the document icon. Select **Try example**, then **Load chart**.
2. Press **Play** at 80 BPM. Strum Am, F, C and G for one bar each. Starting at bar 9, change chords on beats 1 and 3.
3. Choose **A–B loop**, set bars 9 through 12 and select **Set loop**. Lock the tempo before trying another style.
4. Choose **Markdown → Save .md** to keep the editable chart. **Export WAV** renders one pass through your selection with the current mix, without the count-in or metronome.

The first visit downloads about 14 MB of samples. If playback is silent, open **Sound check** in the mixer and try **Compatibility** mode. For continuous loops, use **Continuous** mode.

## Language and help

JamCorner starts in Traditional Chinese when your browser language is Chinese. Other languages default to English. Select **繁中** or **EN** in the header to switch without stopping playback. The browser remembers your choice when local storage is available. Use **?** to see the guide in the selected language.

## Practice controls

- Choose from 56 rhythms in 10 styles. Supported meters are 2/4, 3/4, 4/4, 5/4, 6/8, 9/8 and 12/8.
- Set 1–64 bars and 40–220 BPM. Edit individual beats, transpose, loop a passage or add a count-in and metronome.
- Adjust density, Humanize, Swing, drum fills, bass movement and each track’s sound and level.

## Markdown charts

Paste this example into **Markdown → Open .md** or save it as a UTF-8 file up to 512 KB.

```markdown
---
title: Weekend Jam
style: Blues
variation: Slow Blues
meter: 4/4
bpm: 80
---

## Chords

| Am | F | C | G |

## Notes

Play a solo on the second pass.
```

Keep the progression in a single `## Chords` section. Bar lines separate measures. In 4/4, `| Am F |` gives each chord two beats. Use `| [Am . . F] |` to move the change to beat 4. Each dot holds the previous chord.

Both languages use the same file format. Saving preserves the original key, transposition setting, notes and custom fields. Loading reapplies the transposition.

## Your practice data

**My practice** and the most recent chart, including imported notes, are stored in this browser for this site. Audio rendering and chart processing happen on your device. Save a Markdown backup before changing browsers, devices or domains or clearing site data. Other users on a shared device may see your saved sessions.

## Development

All static files are in `dist/`. From the repository root, start a local server and open [localhost](http://localhost:8080/).

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Run the tests with Node.js 22 or later. No package installation or build is needed.

```sh
node tests/run.cjs
```

Tests cover localization, Markdown round trips, assets, WAV credits, timing, loops, style changes and transposition. The clock tests use simulated audio. Check sound on your target device too.

| File in `dist/` | Purpose |
|---|---|
| `index.html`, `style.css`, `ui.js` | Interface, saved sessions and file actions |
| `i18n.js`, `guide.js` | Language preference, messages and in-app guide |
| `music.js`, `rhythms.js`, `arrange.js` | Chords, rhythms and arrangements |
| `score.js`, `feel.js` | Beat-level changes, notes, dynamics and feel |
| `palette.js`, `player.js` | Instruments, scheduling, mixing and WAV rendering |
| `markdown.js` | Chart and YAML parsing and serialization |

Serve `dist/` as the web root and keep asset paths intact. Cloudflare Workers uses `wrangler.jsonc` at the repository root. Automatic deployments depend on the branch settings in Workers Builds.

## Credits and licenses

The project has no separate open-source license for its original code or branding. Third-party assets and libraries retain their own terms.

- [Samples, grooves, authors and modifications](dist/credits.txt)
- [JamCorner Studio drum samples, CC BY-SA 3.0 and the author’s music exception](dist/studio-kit.txt)
- [VCSL percussion](dist/percussion.txt) and [FluidR3 GM](dist/Fluid-license.txt)
- [Manrope](dist/OFL.txt) and [js-yaml](dist/js-yaml-LICENSE.txt)

WAV files include credits that may be lost in conversion. Download the credits under **Help → Samples and licenses** and include the relevant attribution when sharing audio.
<!-- Cloudflare deployment check after reconnecting GitHub. -->
