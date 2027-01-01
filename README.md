**English** · [繁體中文](README.zh-TW.md)

<p align="center"><img src="dist/brand/jamcorner.svg" width="90" height="90" alt="JamCorner"></p>

# JamCorner 1.5

Choose guitar or bass, enter chords and play with a backing band. The four-track mixer controls drums, bass, keys and rhythm guitar. JamCorner runs in your browser on desktop, tablet and phone. No account or installation required.

**[Open JamCorner](https://jamcorner.logicresonance.com/)** · [Example chart](examples/slow-blues.md) · [Changelog](CHANGELOG.md) · [Sample credits](dist/credits.txt)

[User guide](docs/guide.md) · [Bass Pocket example](examples/bass-pocket.md)

## Hear the changes in 1.5

Open the [four-bar Funk Pocket chart](examples/funk-pocket.md) via **Markdown → Open .md**. The band plays Am7, D9, Fmaj7–E7 and Am7 at 96 BPM. Solo the bass to hear its approach to Fmaj7, then listen to the guitar and keys together. The new voicings use standard guitar tuning and leave room for the bass.

Expand **Band settings** below Swing. Choose **Fixed** to repeat a take or **Vary** to cycle through accents and phrase endings. **Push** and **Lay back** change where the bass, keys and guitar sit against the drums. Try **Dry**, **Studio** and **Club** with headphones. Older charts start on Fixed, On beat and Studio.

## Play bass or guitar

Select **Bass** to leave the bass line to you. The kick and snare are more prominent, keys play higher and the rhythm guitarist takes the fourth track. Try Funk → Pocket at 96 BPM. To hear the reference bass, unmute **Bass** in the mixer.

Select **Guitar** for the original trio. Unmute **Guitar** to add rhythm guitar behind your solo. Choose Clean Electric, Crunch Electric, Distortion Electric, Acoustic Guitar or Muted Guitar. **Auto** follows the rhythm. Both modes remember their own mixes and share the chart, tempo, key and loop.

## Play a Slow Blues exercise

1. Open **Markdown** in the header. On a phone, tap the document icon. Select **Try example**, then **Load chart**.
2. Press **Play** at 80 BPM. Strum Am, F, C and G for one bar each. Starting at bar 9, change chords on beats 1 and 3.
3. Choose **A–B loop**, set bars 9 through 12 and select **Set loop**. Lock the tempo before trying another style.
4. Choose **Markdown → Save .md** to keep the editable chart. **Export WAV** renders one pass through your selection with the current mix, without the count-in or metronome.

The initial sample scripts total about 7.2 MB before compression. JamCorner fetches the selected guitar, extra tones and hand percussion as needed. Keep the connection available the first time you use a new sound. If playback is silent, open **Sound check** in the mixer and try **Compatibility** mode. For continuous loops, use **Continuous** mode.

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

Set `play_as: Bass` and `guitar: Auto` to start a bass chart. The arrays `volume` and `mute` use Drums, Bass, Keys, Guitar order. Three-track charts still open in Guitar mode. Markdown stores the active mix. Browser sessions keep both mixes.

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

The optional [browser checks](tests/browser.cjs) use Playwright with Chromium or WebKit. With Playwright and its browsers installed, run `node tests/browser.cjs` or `BROWSER=webkit node tests/browser.cjs`. Set `BROWSER_PATH` for a custom executable. These checks use a temporary loopback server and cover language, touch layouts, deferred samples, playback and WAV download.

| File in `dist/` | Purpose |
|---|---|
| `index.html`, `style.css`, `ui.js` | Interface, saved sessions and file actions |
| `i18n.js`, `guide.js` | Language preference, messages and in-app guide |
| `music.js`, `rhythms.js`, `arrange.js` | Chords, rhythms and arrangements |
| `score.js`, `feel.js` | Beat-level changes, notes, dynamics and feel |
| `guitar.js`, `guitar-*.js` | Strum patterns, voicings, amp processing and samples |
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
