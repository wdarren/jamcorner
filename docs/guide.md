# JamCorner 1.5 user guide

[繁體中文](guide.zh-TW.md) · [Open JamCorner](https://jamcorner.logicresonance.com/) · [README](../README.md)

## Play bass with a band

1. Tap **Bass** under **I play**. Leave the **Bass** track muted in the mixer. You play that part. The band supplies drums, keys and rhythm guitar.
2. Choose **Funk → Pocket**, set **96 BPM**, then tap **Play**. To use the eight-bar [Bass Pocket chart](../examples/bass-pocket.md), open **Markdown → Open .md**, load the file and choose **Load chart**. Bar 7 changes on beat 3.
3. To hear the suggested bass part, tap **M** on the Bass track to unmute it. Tap **M** again to take over. **S** isolates a track. Tap it again to return to the mix.
4. Switch to **Guitar** to play guitar with bass backing. Rhythm guitar starts muted in this mode. Unmute the Guitar track for a second guitarist behind a solo.

The top buttons select what you play. The mixer controls what you hear. Changing instruments keeps the progression, transposition, style, rhythm, time signature, tempo and A–B selection. In Continuous playback the new arrangement normally starts at the next bar. **Reset** restores just the active instrument’s mix.

## Shape the arrangement

**Auto** follows the style and rhythm. The picker shows the current sound beside Auto. Select a specific sound to keep it across style changes. In Bass mode, Auto starts with organ for Blues and Reggae, Rhodes for R&B and piano for Jazz. Keys play higher and the kick and snare stand out.

| Guitar sound | Try it with | Listen for |
| --- | --- | --- |
| Clean Electric | Jazz → Swing, R&B → Neo Soul | Space between chord accents |
| Crunch Electric | Blues → Shuffle, Rock → Classic | Pick attack and mild breakup |
| Distortion Electric | Metal → Double Kick | Short palm-muted strokes between power chords |
| Acoustic Guitar | Pop → Acoustic, Country → Country Ballad | Broader downstrokes and lighter upstrokes |
| Muted Guitar | Funk → Pocket | Short sixteenth-note accents and dead strokes |

Try **Reggae → One Drop** for offbeat chords or **Latin → Samba** for syncopated strums. **Simple** leaves more space, **Rich** adds pickups. **Tight** keeps the beat on the grid while each stroke still sweeps across the strings. Use **Swing → Auto** to restore the rhythm’s original subdivision.

## Keep a groove steady or let it change

Open [Funk Pocket](../examples/funk-pocket.md) and expand **Band settings** below Swing. Start by isolating Drums. The hi-hat rotates through three existing recordings while keeping its subdivision. Unmute the band and try each setting separately.

| Control | What to listen for | Markdown setting |
| --- | --- | --- |
| Loops | **Fixed** repeats the same performance. **Vary** changes accents, hat openings, note lengths and soft snare answers. Enable a fill every 4, 8 or 12 bars to hear the drummer turn the phrase around. | `jam_variation: false` or `true` |
| Timing | **On beat** adds no offset. **Push** moves bass, guitar and keys slightly ahead. **Lay back** places them behind. Neither moves the drums or click. | `jam_pocket: On beat`, `Push` or `Lay back` |
| Room | **Dry** removes room reflections. **Studio** adds a short tail. **Club** adds more space. The bass stays dry and centred. | `jam_room: Dry`, `Studio` or `Club` |

For a steady exercise use Fixed, On beat and Tight. To hear slides and hammer-ons set Bass movement to follow the style and choose Standard or Rich. Rich can add short muted pickups in syncopated styles. Try a seventh chord in Jazz or R&B for rootless keys, or a sustained Pop chord for a piano roll. Guitar cabinet responses and bass articulations are modelled using the bundled recordings.

Continuous playback cycles through four takes with Vary enabled. Compatibility prepares four takes for selections up to 60 seconds and two for longer ones. **Export WAV** always saves the first pass. The new settings are shared by both playing modes and saved in the chart. The older `variation` field still names the rhythm, such as Pocket.

If loading fails, reconnect and press Play again. The first play or export fetches the guitar for the current mix, including a muted guitar, so you can unmute it immediately. Other tones and percussion load only when the arrangement calls for them.

## Edit, loop and save

- Tap a bar to set individual beats, or use the full progression editor. In 4/4, `| Am F | C G |` gives each chord two beats. In `[Am . . F]`, F starts on beat 4. A slash chord such as C/E specifies the bass note.
- Set **A–B loop** to repeat part of the chart. Lock BPM before switching styles. Tap **Transpose** to change keys and **Original key** to restore the chart.
- **My practice** keeps both mixes in this browser. **Save .md** exports the current instrument and its active mix, including solo. The four entries in `volume` and `mute` follow Drums, Bass, Keys, Guitar. Older three-track charts open in Guitar mode with rhythm guitar muted.
- **Export WAV** renders one pass of the current selection and mix without click or count-in. To export bass backing for your own playing, check that Bass is muted and no track is soloed. Keep the [credits](../dist/credits.txt) when sharing audio.
- If the band is silent, clear solos, check M and the volume sliders, then open **Sound check**. Try **Compatibility** if Continuous playback is unavailable.
