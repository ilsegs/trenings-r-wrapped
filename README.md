# Treningsår Wrapped – for Sporty-medlemmer

🇳🇴 [Norsk](#norsk) · 🇬🇧 [English](#english)

---

## Norsk

En oppsummering av treningsåret ditt i Spotify Wrapped-stil, laget av dine egne Sporty-data. Uoffisielt hobbyprosjekt – **ikke laget av eller tilknyttet Sporty Norge eller BRP Systems.**

**Nettside:** https://wrapped.ilse.io

### Slik funker det

1. Et bokmerke kjører på sporty.no mens du er logget inn og **leser** treningshistorikken din for i år, pluss den offentlige timeplanen for sentrene du trener på (brukes til å foreslå instruktører og hvor lange timene er).
2. Det åpner Wrapped-siden med dataene i delen av adressen etter `#`, som nettlesere aldri sender til serveren. Siden leser dem og fjerner dem fra adressefeltet med en gang. (Du kan også kopiere og lime inn.)
   - **PC:** bokmerke i bokmerkelinjen
   - **Mobil:** bokmerke i Chrome (testet på iPhone) eller Firefox. Safari på iPhone stopper bokmerker med kode.
   - Videoguider for PC og mobil ligger på siden (`video/`).
3. Wrapped-siden regner ut statistikken, tegner slidene på et `<canvas>`, lager musikken med Web Audio og tar opp videoen med `MediaRecorder` – alt i nettleseren din.

Det finnes ingen server, database, innlogging, informasjonskapsler eller analyseverktøy. Bokmerket bare leser – det booker, avbestiller eller endrer aldri noe.

### Personvern

- Treningsdataene dine forlater aldri enheten din.
- Dette repoet inneholder **ingen** medlemsdata, instruktørnavn eller treningshistorikk – bare kode, design, ikoner og bilder. Alt personlig hentes direkte fra din egen konto når du kjører bokmerket.
- Vertstjenesten (Netlify) ser IP-adressen din når siden lastes, som for alle nettsider.

### Struktur

| Sti | Hva det er |
|---|---|
| `index.html` | Den ferdigbygde siden som publiseres |
| `src/template.html` | Siden, statistikken og tegningen av slidene |
| `src/music.js` | Original beat (136 BPM), laget i nettleseren og synkronisert med slidene |
| `src/bookmarklet.js` | Bokmerket som leser dataene dine på sporty.no |
| `src/build.py` | Bygger alt inn i `index.html` |
| `src/assets/` | Font og klassebilder (ett per kategori, se `CATS` i `src/template.html`) |

Bygg på nytt etter endringer i `src/`:

```bash
python3 src/build.py
```

### Kreditering

- Font: [Archivo](https://fonts.google.com/specimen/Archivo) – SIL Open Font License 1.1
- Klassebilder: AI-generert med Google Gemini
- Musikk: original, generert med kode

### Lisens

Kode: MIT (se `LICENSE`). Font og bilder har egne lisenser, se over.

---

## English

A Spotify-Wrapped-style recap of your training year, made from your own Sporty data. Unofficial hobby project – **not made by or affiliated with Sporty Norge or BRP Systems.**

**Live:** https://wrapped.ilse.io (when the domain is connected)

### How it works

1. A bookmarklet runs on sporty.no while you are logged in and **reads** your own training history for this year, plus the public timetable for the centres you train at (used to suggest instructors and class lengths).
2. It opens the Wrapped page with the data in the part of the address after `#`, which browsers never send to the server. The page reads it and removes it from the address bar straight away. (Copy and paste also works.) On PC it is a bookmark in the bookmarks bar; on phones it is a bookmark in Chrome (tested on iPhone) or Firefox, because Safari on iPhone blocks bookmarklets. Video guides for PC and phone are in `video/`.
3. The Wrapped page computes the stats, draws the slides on a `<canvas>`, generates the music with Web Audio and records the video with `MediaRecorder` – all in your browser.

There is no server, database, login, cookies or analytics. The bookmarklet only reads; it never books, cancels or changes anything.

### Privacy

- Your training data never leaves your device.
- This repository contains **no** member data, instructor names or training history – only code, design, icons and images. Everything personal is fetched live from your own account when you run the bookmarklet.
- The host (Netlify) sees your IP address when the page loads, as with any website.

### Build

```bash
python3 src/build.py
```

### Credits and licence

Font: Archivo (SIL OFL 1.1). Class images: AI-generated with Google Gemini. Music: original, generated in code. Code: MIT (see `LICENSE`).
