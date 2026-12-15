# Arushi's Blue Garden 💙

A private, glittery-black & royal-gold romantic garden where sculpted 3/4 velvet blue roses and white ice-blue lilies grow live on green stems, subtly woven with **"I love you, Arushi"** across languages from all over the world.

## Customizing Personal Content

- **Names, Dates, Messages, Lily Colour (`white` | `pink`), Artist Links & Password**: Edit [`src/config.js`](src/config.js).
  - To change the secret numeric password, compute its SHA-256 hash:
    ```bash
    node -e "console.log(require('crypto').createHash('sha256').update('NEWDIGITS').digest('hex'))"
    ```
    and paste the hex digest into `CONFIG.passwordHash`.
- **Background Music**: Plays `public/audio/music.mp3` on repeat when toggled on (or set `customAudioPath: ''` in `src/config.js` to use the built-in Web Audio chime & pad).
- **Photos**: Place images in `public/` (`img1.jpg` through `img7.jpg`) or update the `photos` list in `src/config.js`.
- **Languages**: Edit [`src/data/languages.json`](src/data/languages.json) (see [`languages-review.md`](languages-review.md) for optional native-speaker review notes).

## Local Development & Build

```bash
npm install
npm run dev      # local dev server
npm run build    # production bundle in dist/
npm run preview  # preview production build
```
