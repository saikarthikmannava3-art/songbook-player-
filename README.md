# Songbook Player

Guitar play-along app: moving chord cards, strum patterns, metronome with a 3-2-1 count-in, a warm-up plan per song, lyrics with chords that light up, and chord charts timed to your own recording.

**Run it:** open **https://saikarthikmannava3-art.github.io/songbook-player-/** on any phone or computer (GitHub Pages, updates a minute after each push). On iPhone: Safari → Share → **Add to Home Screen** for a full-screen app. Or open `index.html` locally in Chrome.

**Run it with the extras (🎸 Remove guitar, auto-loaded lyrics/PDFs):**
```bash
~/.venvs/demucs/bin/python pipeline/serve.py      # then open http://localhost:8000/index.html
```
`serve.py` works like `python3 -m http.server 8000`, plus a local endpoint that makes no-guitar backing tracks.

## Features
- **Left panel** (🎸 My guitar): 🎚️ Tuner (YIN on a filtered, down-sampled signal ~60 readings/s, 0.1¢ readout; needle or strobe view; 4-second pitch trace; guitar in 10 tunings, bass 4/5-string, ukulele, chromatic; A4 430–450; auto, locked or guided “Tune all”; drone reference; room sensitivity; full-screen Big mode; screen kept awake), 🎓 Guitar course, 🎵 Songs.
- **Right panel** (🎤 Live): current chord with shape and beat countdown, next chord changes, and lyrics that scroll with the song and highlight only the words of the current chord.
- **Song header** with artist photos (tap a photo to use your own), capo/key/tempo, chord version and strumming (chords shown in their lane colours).
- **🎓 Guitar course** side panel: JustinGuitar Grade 1 (Modules 0–7) and Grade 2 (Module 8) from Karthik Songbook pages 4–11, with module/lesson ticks, the Grade 1 checklist, strumming order, a 20-minute session and *My 5 songs*. Progress is kept in the browser (included in ⚙︎ Backup).
- **🎸 Song practice**: Play along on YouTube, 📄 Song sheet (the song's page from your songbook PDF), chord shapes & tips, warm-up plan, chord & strumming drill with a moving strum marker, one-minute chord changes.
- **Song map**, sticky **player** (Practice / YouTube / your file), moving **chord lane** with section headings on the left, **lyrics with chords** that follow the song (collapsible).
- **🎙️ Record yourself**: 🔴 Rec in the player records your mic while the song plays (optionally mixed with the backing — use headphones); takes are saved per song in the browser with play, rename, download and ⤴ Share / upload.
- **📚 Songbook**: upload PDFs (kept in the browser), ★ link a page to a song; books listed in `songbook/songbook.json` load automatically.
- **🎸 Remove guitar** / **Remove guitar on upload** (checkbox next to 🎵 Load, on by default): any song file you upload, drop or add in ＋ New song comes back as a play-along backing (needs `serve.py`; files already named *backing / no guitar / karaoke / instrumental* load as they are).

## ☁️ Cloud backings (Vercel)
Live site: **https://songbook-player.vercel.app** (team marvels4). Your no-guitar backings live in a **private** Vercel Blob store (`songbook-backings`); `api/tracks.js` lists them with short-lived signed links and hands out signed upload links — only with your passphrase (`SONGBOOK_KEY` env var). In the app: **☁️ Connect cloud** once per device, then songs without local audio load their backing from the cloud automatically; **☁️ Save to cloud** uploads one; 🎸 Remove guitar saves new backings there too. Plain file URLs without a signature are refused. Lyrics sheets live in the same private store (`api/lyrics.js`): a linked device loads them when it has none, and edits are saved back a few seconds after you stop typing.

## 📱 iPhone app (Capacitor, for your own phone)
The `ios/` folder is a native Xcode project that runs the app offline from bundled files (cloud backings still stream).
1. Install **Xcode** (App Store), open it once, then `sudo xcode-select -s /Applications/Xcode.app/Contents/Developer`.
2. `npm install` then `npm run ios` — copies the latest app into the project and opens Xcode.
3. Xcode → target **App** → Signing & Capabilities → Team: add your Apple ID (Personal Team). If the bundle ID is taken, change `com.karthik.songbook`.
4. iPhone: plug in, Settings → Privacy & Security → **Developer Mode** on; choose your phone in Xcode and press ▶.
5. First launch: Settings → General → VPN & Device Management → trust your developer profile. A free Apple ID re-signs every 7 days (just press ▶ again); the $99 Developer Program removes that and allows TestFlight.

If `.songbook-key` exists (git- and Vercel-ignored), `npm run build:www` bakes your cloud passphrase into **your** build so the app is always linked. Don't ship that build to anyone else.
On the website, open `…/#cloud=YOUR-PASSPHRASE` once per device to link it; backings that a linked device has but the cloud doesn't are moved to the cloud automatically.

## Make a no-guitar backing track
```bash
brew install ffmpeg python@3.12
python3.12 -m venv ~/.venvs/demucs && ~/.venvs/demucs/bin/pip install demucs soundfile "numpy<2"
~/.venvs/demucs/bin/python pipeline/make_backing.py "Song.mp3" --title "Song" --artist "Artist"
```
Demucs splits the song into 6 stems; the guitar is removed, everything else stays, and a soft guide guitar fills only the parts where the band drops out (intros, breaks). Output goes to `~/Downloads/Songbook Backing Tracks/` named so **📁 Connect my music folder** matches it to the song. `--guide 0` = no guitar at all.

## What's in here
| Path | What it is |
|---|---|
| `index.html` | The whole app (no song audio or lyrics inside) |
| `template.html` | The app source; `/*SONGS*/[]` is replaced with the song list at build time |
| `songs/*.json` | One song per file (open with **⇧ Open song file**) |
| `pipeline/songbook_pipeline.py` | Times a song chart to an MP3/M4A (gates 4–6 of the 7-gate checklist) |
| `pipeline/make_backing.py` | Makes a no-guitar play-along backing from a song file (Demucs) |
| `pipeline/fetch_lyrics.py` | Lyrics sheet from a song's Ultimate Guitar link: UG's words + the song's Easy chords, lined up with the chart (gate 7), saved locally and to your cloud |
| `pipeline/natural_mix.py` | 🌿 Natural video sound (the default): your phone recording rebalanced with its own Demucs stems — song + singing up, guitar a little down, −16 dB, no clipping. Used by the app (via `serve.py` `/api/natural`) and `remix_video.py` |
| `pipeline/remix_video.py` | Gives an existing lyrics video a better sound, keeping its picture: 🌿 natural by default; `--separated --song …` for the older separated-guitar mix (`videoMix`) |
| `pipeline/serve.py` | Local server for the app + the 🎸 Remove guitar button |
| `images/artists/` | Artist photos from Wikimedia Commons — authors and licences in `CREDITS.json` |

## Your own files (not in the repo)
Song MP3s and lyrics `.txt` files are copyrighted, so `.gitignore` keeps them out. The same goes for `audio/` (backing tracks, stems), `songs/<id>-lyrics.txt` (lyrics the app loads automatically when present) and `songbook/` (your songbook PDFs and their page index). Load them in the app with **🎵 Load song file** / **📁 Connect my music folder** and **⇧ Open .txt** — the app remembers them on each device.

## Lyrics from Ultimate Guitar
```bash
python3 pipeline/fetch_lyrics.py SONG_ID "https://tabs.ultimate-guitar.com/tab/…"   # first time: the song's UG link (print links work too)
python3 pipeline/fetch_lyrics.py SONG_ID      # refresh later (the link is saved in the song as lyricsSrc)
python3 pipeline/fetch_lyrics.py --all        # refresh every song that has a link
```
Takes UG's words as written, puts the song's **Easy** chords on them (`--version intermediate|band` for another version; the choice is saved), and checks that every section changes chords in the chart's order, so the lyrics follow live. Writes `songs/<id>-lyrics.txt` (not committed) and saves it to your cloud. After a refresh, each device replaces its saved copy of that sheet once. Push the song file so the app knows.

## Guitar rhythm accents
A short dash directly below a strum arrow marks a stronger stroke. The marker is also shown in the live chord cards, song map and chord/strumming drill. Each pattern stores an `accent` object (`slots`: zero-based indices into `s`, `kind`: `documented` or `suggested`, `label`, optional `url`). Documented marks come from an existing chart, tutorial or recording analysis; suggested marks are practice guidance, not verified studio transcriptions. The original strum directions, rests, chords, tempo and QA gates remain unchanged. Mixed-case legacy charts retain explicitly encoded accents; direction-only uppercase charts are not treated as all accented. Run `node scripts/check-accents.mjs` to validate the song data and rendered accent slots.

## Mandatory song pipeline
1. Sources (≥2) · 2. Key/capo/tempo verified · 3. Chords & strumming from sources: Easy / Medium / Hard chords and every strumming pattern come only from the song's tutorials / chord sites, you, or a measurement of the recording, each with its source (no generic defaults); Easy = open chords only — checked by the app (badge) and `check_rules()` in the pipeline · 4. Beats from the recording · 5. Sections aligned · 6. Measured accuracy ≥ 80% · 7. Lyrics match the chart · 8. **Play-along backing**: guitar removed from the song's MP3, soft guide guitar only where the accompaniment drops out (`pipeline/make_backing.py`, or 🎸 Remove guitar / the MP3 field in ＋ New song).
Songs that miss a gate show as **Draft** in the app.

**Confidence filter** (every chord version and strumming pattern): each independent, verified source that states it = 50% (2 agreeing sources = 100%). Verified = on-screen tutorial text, a chord site, a measurement of the recording, or you confirming by ear; an AI summary counts as half a source, and a beat placement chosen by the assistant caps it at 50%. Easy chords and Pattern 1 must be 100%; Medium/Hard and Patterns 2–3 need at least 50%; anything lower stays in the notes, never in the chart or Auto. The score goes in the label.

```bash
pip install librosa numpy        # plus ffmpeg for mp3/m4a
python3 pipeline/songbook_pipeline.py songs/7-years.json "7 Years.m4a" --out songs/7-years.json
```
